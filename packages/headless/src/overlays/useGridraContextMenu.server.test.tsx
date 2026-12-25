// @vitest-environment node
import * as React from "react";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { useGridraContextMenu } from "./useGridraContextMenu";

// React 18は、サーバー描画中にuseLayoutEffectが呼ばれると警告を出す。
// React 19は警告しないため、どちらでも検出できるよう呼び出しの有無を直接確かめる。
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useLayoutEffect: vi.fn(actual.useLayoutEffect) };
});

function Target() {
  const { getTargetProps } = useGridraContextMenu({
    items: [{ id: "a", label: "A" }],
    defaultOpen: true,
  });
  return <button {...getTargetProps()}>Target</button>;
}

it("does not call useLayoutEffect during server rendering", () => {
  expect(typeof document).toBe("undefined");
  expect(renderToString(<Target />)).toContain("Target");
  expect(React.useLayoutEffect).not.toHaveBeenCalled();
});
