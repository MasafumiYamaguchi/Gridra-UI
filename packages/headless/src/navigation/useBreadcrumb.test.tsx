import { renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useBreadcrumb } from "./useBreadcrumb";

it("retains context when collapsing and exposes navigation states", () => {
  const { result } = renderHook(() =>
    useBreadcrumb({
      items: [
        { id: "a", label: "A", href: "#a" },
        { id: "b", label: "B" },
        { id: "c", label: "C" },
        { id: "d", label: "D", current: true },
      ],
      maxItems: 3,
    }),
  );

  expect(result.current.visibleItems.map((e) => e.index)).toEqual([0, -1, 3]);
  expect(
    result.current.getItemState({
      id: "x",
      label: "X",
      href: "#",
      disabled: true,
    }).canNavigate,
  ).toBe(false);
});

it("accepts nonfinite limits", () => {
  const { result } = renderHook(() =>
    useBreadcrumb({
      items: [{ id: "a", label: "A" }],
      maxItems: NaN,
    }),
  );

  expect(result.current.visibleItems).toHaveLength(1);
});
