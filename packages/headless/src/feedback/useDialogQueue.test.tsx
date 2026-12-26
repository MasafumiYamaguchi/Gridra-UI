import { act, cleanup, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it } from "vitest";
import { useDialogQueue } from "./useDialogQueue";

afterEach(cleanup);

it("hands out one dialog at a time and returns the answers", async () => {
  const { result } = renderHook(() => useDialogQueue(), { wrapper: StrictMode });
  let first!: Promise<boolean>;
  let second!: Promise<boolean>;
  act(() => {
    first = result.current.confirm({ title: "A" });
    second = result.current.confirm({ title: "B", immediate: false });
  });

  const [a] = result.current.currentDialogs;
  expect(result.current.currentDialogs).toHaveLength(1);
  expect(a.options).toEqual({ title: "A" });

  act(() => result.current.settle(a.id, true));
  const [b] = result.current.currentDialogs;
  expect(b.id).not.toBe(a.id);

  // 答えた確認のidをもう一度渡しても、次の確認には答えない。
  act(() => result.current.settle(a.id, false));
  expect(result.current.currentDialogs).toEqual([b]);
  act(() => result.current.settle(b.id, false));

  await expect(first).resolves.toBe(true);
  await expect(second).resolves.toBe(false);
  expect(result.current.currentDialogs).toEqual([]);
});

it("resolves shown and waiting dialogs with false on unmount", async () => {
  const { result, unmount } = renderHook(() => useDialogQueue());
  let pending!: Promise<boolean[]>;
  act(() => {
    pending = Promise.all([
      result.current.confirm({ title: "A" }),
      result.current.confirm({ title: "B" }),
    ]);
  });
  const { confirm } = result.current;

  act(() => unmount());

  await expect(pending).resolves.toEqual([false, false]);
  await expect(confirm({ title: "Late" })).resolves.toBe(false);
});
