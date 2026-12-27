import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DescriptionList } from "./DescriptionList";

afterEach(() => {
  cleanup();
});

describe("DescriptionList", () => {
  it("renders terms and descriptions from items", () => {
    render(
      <DescriptionList
        items={[
          { term: "Owner", description: "Design systems" },
          { term: "Status", description: "Ready" },
        ]}
      />
    );
    const list = screen.getByText("Owner").closest("dl");

    expect(list?.className).toContain("gridra-description-list");
    expect(list?.className).toContain("gridra-description-list--normal");
    expect(screen.getByText("Owner").tagName).toBe("DT");
    expect(screen.getByText("Design systems").tagName).toBe("DD");
  });

  it("supports custom children, density, className, and attributes", () => {
    render(
      <DescriptionList
        aria-label="Metadata"
        className="custom-description-list"
        data-testid="description-list"
        density="compact"
        style={{ width: 240 }}
      >
        <dt>Region</dt>
        <dd>US</dd>
      </DescriptionList>
    );
    const list = screen.getByTestId("description-list");

    expect(list.getAttribute("aria-label")).toBe("Metadata");
    expect(list.className).toContain("custom-description-list");
    expect(list.className).toContain("gridra-description-list--compact");
    expect((list as HTMLElement).style.width).toBe("240px");
  });

  it("does not add button or status semantics by default", () => {
    render(<DescriptionList items={[{ term: "Mode", description: "Passive" }]} />);

    expect(screen.getByText("Mode").closest("dl")?.getAttribute("role")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("DescriptionList items", () => {
  it("accepts relaxed density and item ids", () => {
    const { container } = render(
      <DescriptionList
        density="relaxed"
        items={[{ id: "owner", term: "Owner", description: "Design" }]}
      />,
    );

    expect(container.firstElementChild!.className).toContain("gridra-description-list--relaxed");
    expect(screen.getByText("Owner")).toBeTruthy();
  });
});
