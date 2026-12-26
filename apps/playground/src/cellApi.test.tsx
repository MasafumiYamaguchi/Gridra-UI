import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";
import {
  InspectorPanel,
  PropertiesPanel,
  SnapGuide,
  type CanvasNodeData,
  type Cell,
} from "@gridra-ui/react";

afterEach(cleanup);

interface NodeProperties {
  opacity: number;
  title: string;
}

interface EditorNode extends CanvasNodeData {
  type: string;
  label: string;
  properties: NodeProperties;
  data: string;
}

// このファイルは型検査の対象なので、Canvasのノードを詰め替えずに渡せることも確認できる。
function SharedNode({ onNode }: { onNode: (node: EditorNode) => void }) {
  const [node, setNode] = useState<EditorNode>({
    id: "a",
    type: "box",
    label: "Box",
    cell: { column: 1, row: 2 },
    properties: { opacity: 50, title: "A" },
    data: "retained",
  });
  onNode(node);

  return (
    <>
      <InspectorPanel
        node={node}
        onPatch={(patch) =>
          setNode((previous) => ({
            ...previous,
            ...patch,
            cell: { ...previous.cell, ...patch.cell },
          }))
        }
      />
      <PropertiesPanel
        node={node}
        schema={{ box: [{ id: "opacity", label: "Opacity", kind: "number" }] }}
        onPatch={(patch) =>
          setNode((previous) => ({
            ...previous,
            properties: { ...previous.properties, ...patch.properties },
          }))
        }
      />
    </>
  );
}

it("edits one Canvas node through both panels", () => {
  let latest: EditorNode | undefined;
  render(<SharedNode onNode={(node) => { latest = node; }} />);

  fireEvent.change(screen.getByRole("textbox", { name: "Label" }), { target: { value: "Renamed" } });
  fireEvent.change(screen.getByRole("spinbutton", { name: "X" }), { target: { value: "3" } });
  fireEvent.change(screen.getByRole("spinbutton", { name: "Opacity" }), { target: { value: "80" } });

  expect(latest).toEqual({
    id: "a",
    type: "box",
    label: "Renamed",
    cell: { column: 3, row: 2 },
    properties: { opacity: 80, title: "A" },
    data: "retained",
  });
});

it("rejects the old onChange prop at compile time", () => {
  // @ts-expect-error onPatchに変えないと、patchではなくイベントが届く。
  const inspector = <InspectorPanel onChange={(patch) => void patch} />;
  // @ts-expect-error 同上。
  const properties = <PropertiesPanel onChange={(patch) => void patch} />;

  expect([inspector, properties]).toHaveLength(2);
});

it("accepts a partial cell for a snap guide", () => {
  const cell: Partial<Cell> = { column: 3 };
  const { container } = render(<SnapGuide cell={cell} />);

  expect(container.querySelector(".gridra-snap-guide--placement")).toBeTruthy();
});
