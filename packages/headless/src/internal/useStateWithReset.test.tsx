import { act, renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { expect, it } from "vitest";
import { useStateWithReset } from "./useStateWithReset";

it("resets before the changed key is committed, including when the key returns", () => {
  const committed: string[] = [];
  const { result, rerender } = renderHook(
    ({ resetKey }) => {
      const state = useStateWithReset(0, resetKey);
      useEffect(() => {
        committed.push(`${resetKey}:${state[0]}`);
      });

      return state;
    },
    { initialProps: { resetKey: "a" } },
  );
  act(() => result.current[1](5));
  act(() => result.current[1]((value) => value + 1));
  rerender({ resetKey: "b" });
  rerender({ resetKey: "a" });

  // effectで戻すと「b:6」のように、新しいkeyと古い値の組が一度描画される。
  expect(committed).toEqual(["a:0", "a:5", "a:6", "b:0", "a:0"]);
});
