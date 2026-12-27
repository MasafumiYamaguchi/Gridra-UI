import { act, cleanup, render, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useToastQueue } from "./useToastQueue";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("queues notifications FIFO with caller-defined exit duration", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() =>
    useToastQueue({ exitDuration: 20 }),
  );
  act(() => {
    result.current.show("First", { duration: 100 });
    result.current.show("Second", { duration: 100 });
  });

  expect(result.current.currentToast?.message).toBe("First");

  act(() => vi.advanceTimersByTime(100));

  expect(result.current.exiting).toBe(true);

  act(() => vi.advanceTimersByTime(20));

  expect(result.current.currentToast?.message).toBe("Second");

  act(() => vi.advanceTimersByTime(100));
  act(() => vi.advanceTimersByTime(20));

  expect(result.current.currentToast).toBeNull();
});

it("dismisses early and clears timers on unmount", () => {
  vi.useFakeTimers();
  const { result, unmount } = renderHook(() => useToastQueue());
  act(() => result.current.show("Message"));
  act(() => result.current.dismiss());
  act(() => vi.advanceTimersByTime(0));

  expect(result.current.currentToast).toBeNull();

  act(() => result.current.show("Another"));

  unmount();

  expect(vi.getTimerCount()).toBe(0);
});

it("ignores dismiss when no notification is visible", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() =>
    useToastQueue({ exitDuration: 20 }),
  );
  act(() => result.current.dismiss());

  expect(result.current.exiting).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
});

it("fills in the defaults and gives each notification its own id", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useToastQueue({ exitDuration: 20 }));
  act(() => result.current.show("First"));
  const first = result.current.currentToast!;

  expect(first.options).toEqual({ duration: 5000, tone: "neutral", className: "" });

  act(() => result.current.dismiss());
  act(() => vi.advanceTimersByTime(20));
  act(() => result.current.show("Second", { immediate: true }));

  expect(result.current.currentToast!.id).not.toBe(first.id);
  expect(result.current.currentToast!.options).not.toHaveProperty("immediate");
});

it("composes the getters with the caller's props", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const { result } = renderHook(() => useToastQueue({ exitDuration: 20 }), {
    wrapper: StrictMode,
  });
  act(() => result.current.show("Message", { tone: "danger", duration: 100 }));
  const onPointerEnter = vi.fn();
  const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());

  expect(result.current.getMessageProps().role).toBe("alert");
  expect(result.current.getMessageProps({ role: "log" }).role).toBe("log");

  act(() =>
    result.current.getToastProps({ onPointerEnter }).onPointerEnter({} as never),
  );
  act(() => vi.advanceTimersByTime(1000));

  expect(onPointerEnter).toHaveBeenCalledOnce();
  expect(result.current.exiting).toBe(false);

  const close = result.current.getCloseProps({ onClick });
  let prevented = false;
  act(() =>
    close.onClick({
      preventDefault: () => {
        prevented = true;
      },
      get defaultPrevented() {
        return prevented;
      },
    } as never),
  );

  expect(close.type).toBe("button");
  expect(onClick).toHaveBeenCalledOnce();
  expect(result.current.exiting).toBe(false);
});

it("leaves announcing to the caller when aria-live or role is given", () => {
  vi.useFakeTimers();
  let queue!: ReturnType<typeof useToastQueue>;
  function Custom({ props }: { props?: Parameters<typeof queue.getMessageProps>[0] }) {
    queue = useToastQueue();
    return queue.currentToast ? (
      <div key={queue.currentToast.id} {...queue.getToastProps()}>
        <output {...queue.getMessageProps(props)}>{queue.currentToast.message}</output>
      </div>
    ) : null;
  }
  const announced = (props?: Parameters<typeof queue.getMessageProps>[0]) => {
    const { unmount } = render(<Custom props={props} />);
    act(() => queue.show("Saved"));
    act(() => vi.advanceTimersByTime(100));
    const text = document.querySelector('body > [aria-live="polite"]')!.textContent;
    const live = document.querySelector("output")!.getAttribute("aria-live");
    unmount();
    return [text, live];
  };

  expect(announced()).toEqual(["Saved", "off"]);
  expect(announced({ "aria-live": "off" })).toEqual(["", "off"]);
  expect(announced({ "aria-live": "assertive" })).toEqual(["", "assertive"]);
  expect(announced({ role: "log" })).toEqual(["", null]);
});
