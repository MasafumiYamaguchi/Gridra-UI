import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Breadcrumb } from "../Breadcrumb";
import { CommandPalette } from "../CommandPalette";
import { Dialog } from "../Dialog";
import { InspectorPanel } from "../InspectorPanel";
import { NavMenu } from "../NavMenu";
import { Pagination } from "../Pagination";
import { PropertiesPanel } from "../PropertiesPanel";
import { SelectableGrid } from "../SelectableGrid";
import { SidebarToggle } from "../Sidebar";
import { Spinner } from "../Spinner";
import { Stepper } from "../Stepper";
import { LabelsProvider, type LabelsProviderProps } from "./LabelsProvider";

afterEach(cleanup);

const node = { id: "n", label: "Node", cell: { column: 1, row: 2 } };
const japanese: LabelsProviderProps["labels"] = {
  breadcrumb: { navigation: "現在地" },
  commandPalette: { title: "コマンド", placeholder: "検索", empty: "該当なし", close: "閉じる" },
  dialog: { close: "ダイアログを閉じる" },
  inspectorPanel: { title: "詳細", label: "名前", column: "列", row: "行", columnSpan: "幅", rowSpan: "高さ", empty: "未選択" },
  navMenu: { navigation: "メニュー" },
  pagination: {
    navigation: "ページ送り",
    firstPage: "最初",
    previousPage: "前",
    nextPage: "次",
    lastPage: "最後",
    page: (page) => `${page}ページ`,
    pageSize: "件数",
    pageSizeOption: (size) => `${size}件`,
    summary: (start, end, total) => `${total}件中${start}から${end}`,
    empty: "0件",
  },
  propertiesPanel: { title: "設定", empty: "項目なし" },
  selectableGrid: { empty: "空です" },
  sidebarToggle: { open: "開く", close: "たたむ" },
  spinner: { loading: "読み込み中" },
  stepper: { navigation: "進み具合" },
};

const has = (role: string, name: string) => expect(screen.getByRole(role, { name })).toBeTruthy();

describe("LabelsProvider", () => {
  it("translates navigation, panels, and status text", () => {
    render(
      <LabelsProvider labels={japanese}>
        <Breadcrumb items={[]} />
        <NavMenu items={[]} />
        <Pagination totalItems={30} defaultPageSize={10} />
        <Pagination totalItems={0} showPageSize={false} />
        <SelectableGrid items={[]} />
        <SidebarToggle />
        <SidebarToggle defaultOpen />
        <Spinner />
        <Stepper items={[]} />
        <InspectorPanel node={node} />
        <InspectorPanel />
        <PropertiesPanel />
      </LabelsProvider>,
    );

    has("navigation", "現在地");
    has("navigation", "メニュー");
    expect(screen.getAllByRole("navigation", { name: "ページ送り" })).toHaveLength(2);
    for (const name of ["最初", "前", "1ページ"]) expect(screen.getAllByRole("button", { name }).length).toBeGreaterThan(0);
    for (const name of ["次", "最後"]) expect(screen.getAllByRole("button", { name }).length).toBeGreaterThan(0);
    has("combobox", "件数");
    has("option", "10件");
    has("button", "開く");
    has("button", "たたむ");
    has("status", "読み込み中");
    has("navigation", "進み具合");
    for (const name of ["名前", "列", "行", "幅", "高さ"]) has(name === "名前" ? "textbox" : "spinbutton", name);
    for (const text of ["30件中1から10", "0件", "空です", "詳細", "未選択", "設定", "項目なし"]) {
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
  });

  it("reaches portal content", () => {
    render(
      <LabelsProvider labels={japanese}>
        <Dialog defaultOpen title="T">Body</Dialog>
        <CommandPalette defaultOpen items={[]} />
      </LabelsProvider>,
    );

    has("button", "ダイアログを閉じる");
    has("button", "閉じる");
    has("heading", "コマンド");
    expect(screen.getByPlaceholderText("検索")).toBeTruthy();
    expect(screen.getByText("該当なし")).toBeTruthy();
  });

  it("keeps the English text without a provider", () => {
    render(
      <>
        <Breadcrumb items={[]} />
        <NavMenu items={[]} />
        <Pagination totalItems={30} defaultPageSize={10} />
        <Pagination totalItems={0} showPageSize={false} />
        <SelectableGrid items={[]} />
        <SidebarToggle />
        <Spinner />
        <InspectorPanel />
        <PropertiesPanel />
        <Dialog defaultOpen title="T">Body</Dialog>
        <CommandPalette defaultOpen items={[]} />
      </>,
    );

    // Dialogの外側は読み上げ対象から外れるため、hiddenも含めて探す。
    for (const [role, name] of [
      ["navigation", "Breadcrumb"],
      ["navigation", "Menu"],
      ["button", "Open sidebar"],
      ["status", "Loading"],
      ["button", "Close dialog"],
      ["button", "Close"],
      ["combobox", "Items per page"],
      ["option", "10 / page"],
    ]) {
      expect(screen.getByRole(role, { name, hidden: true })).toBeTruthy();
    }
    for (const name of ["First page", "Previous page", "Page 1", "Next page", "Last page"]) {
      expect(screen.getAllByRole("button", { name, hidden: true }).length).toBeGreaterThan(0);
    }
    for (const text of ["1\u201310 of 30", "Inspector", "No node selected", "Properties", "No properties available", "Command Palette", "No commands found."]) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(screen.getAllByText("No items")).toHaveLength(2);
    expect(screen.getByPlaceholderText("Search commands...")).toBeTruthy();
  });

  it("prefers own props, then the labels prop, then the nearest provider", () => {
    render(
      <LabelsProvider labels={{ pagination: { firstPage: "outer first", lastPage: "outer last", nextPage: "outer next" }, spinner: { loading: "outer" } }}>
        <LabelsProvider labels={{ pagination: { firstPage: "inner first", lastPage: undefined }, spinner: { loading: undefined } }}>
          <Pagination
            aria-label="own"
            totalItems={30}
            defaultPageSize={10}
            labels={{ navigation: "from labels", previousPage: "from labels previous", nextPage: undefined }}
          />
          <Spinner />
          <Spinner label="own label" />
          <Spinner aria-label="own aria" label="ignored" />
        </LabelsProvider>
      </LabelsProvider>,
    );

    has("navigation", "own");
    has("button", "inner first");
    has("button", "outer last");
    has("button", "outer next");
    has("button", "from labels previous");
    has("status", "outer");
    has("status", "own label");
    has("status", "own aria");
  });

  it("lets component props win over the provider", () => {
    render(
      <LabelsProvider labels={japanese}>
        <Breadcrumb aria-label="a" items={[]} />
        <NavMenu aria-label="b" items={[]} />
        <SelectableGrid items={[]} empty="c" />
        <SidebarToggle aria-label="d" />
        <SidebarToggle labels={{ open: "e" }} />
        <InspectorPanel labels={{ empty: "f" }} />
        <PropertiesPanel labels={{ title: "g" }} />
        <Stepper items={[]} labels={{ navigation: "h" }} />
        <Dialog defaultOpen title="T" closeLabel="i">Body</Dialog>
        <CommandPalette defaultOpen items={[]} title="j" placeholder="k" empty="l" labels={{ close: "m" }} />
      </LabelsProvider>,
    );

    for (const [role, name] of [["navigation", "a"], ["navigation", "b"], ["button", "d"], ["button", "e"], ["navigation", "h"], ["button", "i"], ["button", "m"], ["heading", "j"]]) {
      expect(screen.getByRole(role, { name, hidden: true })).toBeTruthy();
    }
    for (const text of ["c", "f", "g", "l"]) expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByPlaceholderText("k")).toBeTruthy();
  });
});
