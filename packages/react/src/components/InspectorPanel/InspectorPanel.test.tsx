import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { InspectorPanel } from "./InspectorPanel";

afterEach(() => {
  cleanup();
});

describe("InspectorPanel", () => {
  const baseNode = {
    id: "node-1",
    label: "Node A",
    cell: { column: 2, row: 3, columnSpan: 4, rowSpan: 5 },
  };

  it("associates every field label with its input and keeps ids unique across panels", () => {
    const { container } = render(
      <>
        <InspectorPanel node={baseNode} />
        <InspectorPanel node={baseNode} />
      </>,
    );
    for (const label of ["Label", "X", "Y", "W", "H"]) {
      expect(screen.getAllByLabelText(label)).toHaveLength(2);
    }
    expect(screen.getAllByRole("textbox", { name: "Label" })).toHaveLength(2);
    expect(screen.getAllByRole("spinbutton", { name: "X" })).toHaveLength(2);
    const ids = Array.from(container.querySelectorAll("input"), (input) => input.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every(Boolean)).toBe(true);
  });

  it("renders empty state when no node is selected", () => {
    render(<InspectorPanel />);
    expect(screen.getByText("No node selected")).toBeTruthy();
    expect(screen.queryByTestId("inspector-label")).toBeNull();
  });

  it("renders empty state when node is null", () => {
    render(<InspectorPanel node={null} />);
    expect(screen.getByText("No node selected")).toBeTruthy();
  });

  it("renders field values when a node is selected", () => {
    render(<InspectorPanel node={baseNode} />);

    expect(screen.queryByText("No node selected")).toBeNull();
    expect((screen.getByTestId("inspector-label") as HTMLInputElement).value).toBe("Node A");
    expect((screen.getByTestId("inspector-x") as HTMLInputElement).value).toBe("2");
    expect((screen.getByTestId("inspector-y") as HTMLInputElement).value).toBe("3");
    expect((screen.getByTestId("inspector-w") as HTMLInputElement).value).toBe("4");
    expect((screen.getByTestId("inspector-h") as HTMLInputElement).value).toBe("5");
  });

  it("shows 1 for omitted spans", () => {
    render(<InspectorPanel node={{ id: "a", cell: { column: 2, row: 3 } }} />);

    expect((screen.getByTestId("inspector-w") as HTMLInputElement).value).toBe("1");
    expect((screen.getByTestId("inspector-h") as HTMLInputElement).value).toBe("1");
  });

  it("emits onPatch with label patch when label input changes", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-label"), {
      target: { value: "Renamed" },
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith({ label: "Renamed" });
  });

  it("emits onPatch with cell patch when x changes", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-x"), {
      target: { value: "10" },
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith({ cell: { column: 10 } });
  });

  it("emits onPatch with cell patch when y changes", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-y"), {
      target: { value: "20" },
    });

    expect(handleChange).toHaveBeenCalledWith({ cell: { row: 20 } });
  });

  it("emits onPatch with cell patch when w changes", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-w"), {
      target: { value: "30" },
    });

    expect(handleChange).toHaveBeenCalledWith({ cell: { columnSpan: 30 } });
  });

  it("emits onPatch with cell patch when h changes", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-h"), {
      target: { value: "40" },
    });

    expect(handleChange).toHaveBeenCalledWith({ cell: { rowSpan: 40 } });
  });

  it("does not emit onPatch when disabled", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel
        disabled
        node={baseNode}
        onPatch={handleChange}
      />,
    );

    fireEvent.change(screen.getByTestId("inspector-label"), {
      target: { value: "Renamed" },
    });

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("disables inputs when disabled is true", () => {
    render(<InspectorPanel disabled node={baseNode} />);

    expect(
      (screen.getByTestId("inspector-label") as HTMLInputElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByTestId("inspector-x") as HTMLInputElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByTestId("inspector-y") as HTMLInputElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByTestId("inspector-w") as HTMLInputElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByTestId("inspector-h") as HTMLInputElement).disabled,
    ).toBe(true);
  });

  it("does not emit onPatch for empty or non-numeric cell values", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-x"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByTestId("inspector-x"), {
      target: { value: "abc" },
    });

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("does not emit onPatch for Infinity cell value", () => {
    const handleChange = vi.fn();
    render(
      <InspectorPanel node={baseNode} onPatch={handleChange} />,
    );

    fireEvent.change(screen.getByTestId("inspector-x"), {
      target: { value: "Infinity" },
    });

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("calls onCommit when Enter is pressed in label input", () => {
    const handleCommit = vi.fn();
    render(
      <InspectorPanel
        node={baseNode}
        onCommit={handleCommit}
      />,
    );

    fireEvent.keyDown(screen.getByTestId("inspector-label"), {
      key: "Enter",
    });

    expect(handleCommit).toHaveBeenCalledTimes(1);
  });
});
