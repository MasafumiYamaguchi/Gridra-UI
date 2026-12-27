import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useInspectorPanel } from "./useInspectorPanel";

const node = { id: "one", cell: { column: 1, row: 1, columnSpan: 2, rowSpan: 2 } };

it("emits finite patches and commits without mutating the source", () => {
  const change = vi.fn();
  const commit = vi.fn();
  const { result } = renderHook(() =>
    useInspectorPanel({
      node,
      onPatch: change,
      onCommit: commit,
    }),
  );

  result.current.changeCell("column", "3");
  result.current.changeLabel("New");
  result.current.commit();

  expect(change.mock.calls).toEqual([
    [{ cell: { column: 3 } }],
    [{ label: "New" }],
  ]);
  expect(node.cell.column).toBe(1);
  expect(commit).toHaveBeenCalledOnce();
});

it("ignores invalid numbers, disabled state and missing selection", () => {
  const change = vi.fn();
  const commit = vi.fn();
  const { result, rerender } = renderHook(
    ({ disabled, selected }) =>
      useInspectorPanel({
        node: selected,
        disabled,
        onPatch: change,
        onCommit: commit,
      }),
    {
      initialProps: {
        disabled: false,
        selected: node as typeof node | null,
      },
    },
  );
  for (const value of ["", "Infinity", "no"])
    result.current.changeCell("column", value);

  rerender({ disabled: true, selected: node });
  result.current.changeLabel("No");
  result.current.commit();
  rerender({ disabled: false, selected: null });
  result.current.changeCell("column", "3");

  expect(change).not.toHaveBeenCalled();
  expect(commit).not.toHaveBeenCalled();
});
