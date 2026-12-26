import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { usePropertiesPanel } from "./usePropertiesPanel";

const options = {
  node: { id: "one", type: "node", properties: { count: 1 } },
  schema: { node: [{ id: "count", label: "Count", kind: "number" as const }] },
};

it("emits finite numeric patches without mutating controlled values", () => {
  const change = vi.fn();
  const { result } = renderHook(() =>
    usePropertiesPanel({ ...options, onPatch: change }),
  );

  result.current.changeNumber("count", "3");

  expect(change).toHaveBeenCalledWith({ properties: { count: 3 } });
  expect(options.node.properties.count).toBe(1);
  expect(result.current.getFieldValue(options.schema.node[0])).toBe(1);
});

it("ignores invalid input, disabled and incomplete selections", () => {
  const change = vi.fn();
  const { result, rerender } = renderHook(
    ({ disabled, node }) =>
      usePropertiesPanel({
        ...options,
        disabled,
        node,
        onPatch: change,
      }),
    {
      initialProps: { disabled: false, node: options.node as typeof options.node | null },
    },
  );
  for (const raw of ["", "NaN", "Infinity"])
    result.current.changeNumber("count", raw);

  rerender({ disabled: true, node: options.node });
  result.current.changeValue("count", 5);
  rerender({ disabled: false, node: null });
  result.current.changeValue("count", 6);

  expect(change).not.toHaveBeenCalled();
  expect(result.current.hasSelection).toBe(false);
});
