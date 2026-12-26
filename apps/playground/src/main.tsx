import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BUILT_IN_THEME_NAMES,
  Avatar,
  Badge,
  Box,
  Button,
  CanvasOverlay,
  ConnectionHandle,
  DragHandle,
  ResizeHandle,
  useCanvas,
  type CanvasData,
  type Cell,
  Checkbox,
  Stack,
  Divider,
  Field,
  GridLayout,
  IconButton,
  StackItem,
  SelectableGrid,
  Input,
  InspectorPanel,
  Label,
  Minimap,
  CanvasNode,
  type PropertiesSchema,
  type PropertiesValue,
  PropertiesPanel,
  Radio,
  Select,
  Slider,
  Sidebar,
  SplitPane,
  Spinner,
  Switch,
  Textarea,
  Tooltip,
  Toolbar,
} from "@gridra-ui/react";
import type { BuiltInThemeName } from "@gridra-ui/react";
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";
import { ComponentDocsPage } from "./componentDocs";
import "./styles.css";
import "./componentDocs/styles.css";

const isDocsRoute = window.location.pathname.replace(/\/$/, "") === "/docs";

type PlaygroundNodeType = "input" | "transform" | "output";

const propertiesSchema: PropertiesSchema = {
  input: [
    { id: "sourceName", label: "Source Name", kind: "text" },
    { id: "enabled", label: "Enabled", kind: "toggle" }
  ],
  transform: [
    {
      id: "mode",
      label: "Mode",
      kind: "select",
      options: [
        { value: "merge", label: "Merge" },
        { value: "replace", label: "Replace" }
      ]
    },
    { id: "intensity", label: "Intensity", kind: "number", min: 0, max: 100, step: 1 }
  ],
  output: [
    { id: "targetName", label: "Target Name", kind: "text" },
    { id: "compress", label: "Compress", kind: "toggle" }
  ]
};

const baseNodes = [
  {
    id: "node-input",
    type: "input" as PlaygroundNodeType,
    label: "Input",
    cell: { column: 2, row: 2, columnSpan: 4, rowSpan: 2 },
    properties: { sourceName: "Source A", enabled: true }
  },
  {
    id: "node-transform",
    type: "transform" as PlaygroundNodeType,
    label: "Transform",
    cell: { column: 8, row: 5, columnSpan: 5, rowSpan: 2 },
    properties: { mode: "merge", intensity: 50 }
  },
  {
    id: "node-output",
    type: "output" as PlaygroundNodeType,
    label: "Output",
    cell: { column: 8, row: 1, columnSpan: 4, rowSpan: 2 },
    properties: { targetName: "Target A", compress: false }
  }
] as const;

function Playground({
  onThemeChange,
  theme,
}: {
  onThemeChange: (theme: BuiltInThemeName) => void;
  theme: BuiltInThemeName;
}) {
  const avatarImageUrl = "https://i.pravatar.cc/96?img=12";
  const [viewMode, setViewMode] = useState<"canvas" | "components">("canvas");
  const [canvasState, setCanvasState] = useState<CanvasData<{
    id: string; type: PlaygroundNodeType; label: string;
    cell: Cell; properties: PropertiesValue;
  }>>({
    nodes: baseNodes.map((node) => ({ ...node, cell: { ...node.cell }, properties: { ...node.properties } })),
    connections: [
      { sourceId: "node-input", targetId: "node-transform" },
      { sourceId: "node-transform", targetId: "node-output" },
    ],
    selectedIds: ["node-input"], selectedConnections: [],
  });
  const selectedIds = canvasState.selectedIds;
  const selectedId = selectedIds[0] ?? null;
  const setSelectedId = (id: string | null) => setCanvasState((current) => ({
    ...current, selectedIds: id ? [id] : [], selectedConnections: [],
  }));
  const [selectionPreviewVisible, setSelectionPreviewVisible] = useState(true);
  const [nodeConnectingEnabled, setNodeConnectingEnabled] = useState(true);
  const [nodeDraggingEnabled, setNodeDraggingEnabled] = useState(true);
  const [nodeResizingEnabled, setNodeResizingEnabled] = useState(true);
  const [controlDensity, setControlDensity] = useState<"compact" | "comfortable">("compact");
  const [controlNotes, setControlNotes] = useState("Dense controls for node editing.");
  const [controlOpacity, setControlOpacity] = useState(72);
  const [splitPaneOrientation, setSplitPaneOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [splitPaneSizes, setSplitPaneSizes] = useState([30, 40, 30]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarSide, setSidebarSide] = useState<"left" | "right">("left");
  const [sidebarResizable, setSidebarResizable] = useState(true);
  const [controlPreviewEnabled, setControlPreviewEnabled] = useState(true);
  const [controlSnapEnabled, setControlSnapEnabled] = useState(true);
  const [iconPreviewPressed, setIconPreviewPressed] = useState(false);
  const [gridColumns, setGridColumns] = useState(12);
  const [gridRows, setGridRows] = useState(6);
  const canvas = useCanvas({
    state: canvasState, onStateChange: setCanvasState,
    grid: { columns: gridColumns, rows: gridRows },
    interactions: { connecting: nodeConnectingEnabled, dragging: nodeDraggingEnabled,
      resizing: nodeResizingEnabled, rangeSelection: selectionPreviewVisible },
  });
  const nodes = canvas.nodes;
  const items = nodes.map((node) => ({ id: node.id, label: node.label }));
  // InspectorPanelとPropertiesPanelは、Canvasのノードをそのまま受け取る。
  const selectedNode = nodes.find((candidate) => candidate.id === selectedId) ?? null;

  const clampCell = (nextCell: Cell) => {
    const clampedColumnSpan = Math.min(Math.max(1, nextCell.columnSpan ?? 1), gridColumns);
    const clampedRowSpan = Math.min(Math.max(1, nextCell.rowSpan ?? 1), gridRows);
    return {
      column: Math.min(Math.max(1, nextCell.column), gridColumns - clampedColumnSpan + 1),
      row: Math.min(Math.max(1, nextCell.row), gridRows - clampedRowSpan + 1),
      columnSpan: clampedColumnSpan,
      rowSpan: clampedRowSpan
    };
  };

  return (
    <div className={`playground-shell gridra-theme-${theme}`}>
        <Sidebar defaultOpen side="left" toggleSize={28}>
          <Box fullHeight minHeightZero minWidthZero padding="md">
            <Stack gap="sm">
              <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
                <h2 className="gridra-panel__title">GRIDRA</h2>
                <Select
                  aria-label="Theme"
                  onChange={(event) =>
                    onThemeChange(event.target.value as BuiltInThemeName)
                  }
                  value={theme}
                >
                  {BUILT_IN_THEME_NAMES.map((themeName) => (
                    <option key={themeName} value={themeName}>
                      {themeName[0].toUpperCase() + themeName.slice(1)}
                    </option>
                  ))}
                </Select>
              </Stack>
              <Stack gap="sm">
                <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
                  <Label>Canvas</Label>
                  <Badge tone="muted">{gridColumns} x {gridRows}</Badge>
                </Stack>
                <Field htmlFor="playground-selected-node" label="Selected Node">
                  <Select
                    id="playground-selected-node"
                    onChange={(event) => {
                      setSelectedId(event.target.value);
                    }}
                    value={selectedId ?? ""}
                  >
                    {nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field htmlFor="playground-grid-columns" label="Columns">
                  <Input
                    id="playground-grid-columns"
                    min={1}
                    onChange={(event) => setGridColumns(Number(event.target.value))}
                    type="number"
                    value={gridColumns}
                  />
                </Field>
                <Field htmlFor="playground-grid-rows" label="Rows">
                  <Input
                    id="playground-grid-rows"
                    min={1}
                    onChange={(event) => setGridRows(Number(event.target.value))}
                    type="number"
                    value={gridRows}
                  />
                </Field>
                <Field label="Minimap">
                  <Minimap
                    columns={gridColumns}
                    rows={gridRows}
                    nodes={nodes}
                    selectedIds={selectedIds}
                    viewport={{
                      x: 0,
                      y: 0,
                      width: Math.max(1, Math.floor(gridColumns * 0.6)),
                      height: Math.max(1, Math.floor(gridRows * 0.6))
                    }}
                  />
                </Field>
              </Stack>
              <Divider />
              <SelectableGrid
                columns={1}
                items={items}
                onSelectionChange={(nextSelectedId) => {
                  setSelectedId(nextSelectedId);
                }}
                selectedId={selectedId}
              />
              <Divider />
              <InspectorPanel
                node={selectedNode}
                onPatch={(patch) => {
                  if (!selectedId) {
                    return;
                  }
                  const nextLabel = patch.label;
                  if (typeof nextLabel === "string") {
                    setCanvasState((current) => ({ ...current, nodes: current.nodes.map((node) => node.id === selectedId ? { ...node, label: nextLabel } : node) }));
                  }
                  if (patch.cell) {
                    const currentCell =
                      canvasState.nodes.find((node) => node.id === selectedId)?.cell;
                    if (!currentCell) {
                      return;
                    }
                    const nextCell = clampCell({ ...currentCell, ...patch.cell });
                    setCanvasState((current) => ({ ...current, nodes: current.nodes.map((node) => node.id === selectedId ? { ...node, cell: nextCell } : node) }));
                  }
                }}
              />
              <Divider />
              <PropertiesPanel
                node={selectedNode}
                onPatch={(patch) => {
                  setCanvasState((current) => ({ ...current, nodes: current.nodes.map((node) => node.id === selectedId ? { ...node, properties: { ...node.properties, ...patch.properties } } : node) }));
                }}
                schema={propertiesSchema}
              />
            </Stack>
          </Box>
        </Sidebar>
      <main className="playground-main">
      <Toolbar
        actions={[
          { id: "select", label: "Select", pressed: true },
          { id: "selection-box", label: "Box", pressed: selectionPreviewVisible },
          { id: "connect", label: "Connect", pressed: nodeConnectingEnabled },
          { id: "drag", label: "Drag", pressed: nodeDraggingEnabled },
          { id: "resize", label: "Resize", pressed: nodeResizingEnabled },
          { id: "components", label: "Components", pressed: viewMode === "components" },
          { id: "docs", label: "Docs" },
          { id: "pan", label: "Pan" },
          { id: "inspect", label: "Inspect" }
        ]}
        onAction={(id) => {
          if (id === "select") {
            setViewMode("canvas");
          }
          if (id === "selection-box") {
            setSelectionPreviewVisible((current) => !current);
          }
          if (id === "connect") {
            setNodeConnectingEnabled((current) => !current);
          }
          if (id === "drag") {
            setNodeDraggingEnabled((current) => !current);
          }
          if (id === "resize") {
            setNodeResizingEnabled((current) => !current);
          }
          if (id === "components") {
            setViewMode((current) => (current === "components" ? "canvas" : "components"));
          }
          if (id === "docs") {
            window.location.href = "/docs";
          }
        }}
      />
      {viewMode === "components" ? (
        <Box
          as="section"
          border="default"
          className="playground-component-stage"
          fullHeight
          padding="lg"
          scroll="auto"
        >
          <Stack direction="horizontal" inline gap="sm" align="start" className="playground-component-header" justify="between">
            <div>
              <Label>Basic Controls</Label>
              <h1 className="playground-component-title">Component Check Surface</h1>
            </div>
            <Stack direction="horizontal" inline align="center" gap="sm">
              <Avatar alt="Demo avatar" fallback="UI" shape="circle" size="md" src={avatarImageUrl} />
              <Badge tone="accent">{controlOpacity}%</Badge>
              {controlPreviewEnabled ? <Spinner label="Preview running" /> : null}
            </Stack>
          </Stack>
          <GridLayout className="playground-component-grid" columns="auto" gap="md" minColumnWidth={220}>
            <Stack
              as="section"
              border="default"
              className="playground-component-group"
              gap="md"
              padding="md"
              surface="surface"
            >
              <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
                <Label>Actions</Label>
                <Badge tone="muted">Button family</Badge>
              </Stack>
              <Stack direction="horizontal" wrap align="center" gap="sm">
                <Button variant="primary">Primary</Button>
                <Button>Default</Button>
                <Button variant="ghost">Ghost</Button>
                <IconButton
                  label="Toggle preview"
                  onClick={() => setIconPreviewPressed((current) => !current)}
                  pressed={iconPreviewPressed}
                >
                  P
                </IconButton>
                <IconButton label="Add item" variant="ghost">
                  +
              </IconButton>
            </Stack>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Boolean</Label>
              <Badge>{controlPreviewEnabled ? "active" : "idle"}</Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm">
                <Checkbox
                  checked={controlSnapEnabled}
                  label="Snap"
                  onChange={(event) => setControlSnapEnabled(event.target.checked)}
                />
                <Switch
                  checked={controlPreviewEnabled}
                  label="Preview"
                  onClick={() => setControlPreviewEnabled((current) => !current)}
              />
            </Stack>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Tooltip</Label>
              <Badge tone="muted">top/right/bottom/left</Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm">
              <Tooltip content="Top hint" placement="top">
                <Button size="sm">Top</Button>
              </Tooltip>
              <Tooltip content="Right hint with max width override for numeric sizing." maxWidth={220} placement="right" size="lg">
                <Button size="sm">Right</Button>
              </Tooltip>
              <Tooltip content="Bottom hint" placement="bottom">
                <Button size="sm">Bottom</Button>
              </Tooltip>
              <Tooltip content="Left hint" placement="left" size="sm">
                <Button size="sm">Left</Button>
              </Tooltip>
            </Stack>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Choice</Label>
              <Badge>{controlDensity}</Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm" role="radiogroup" aria-label="Density">
                <Radio
                  checked={controlDensity === "compact"}
                  label="Compact"
                  name="playground-density"
                  onChange={() => setControlDensity("compact")}
                  value="compact"
                />
                <Radio
                  checked={controlDensity === "comfortable"}
                  label="Comfort"
                  name="playground-density"
                  onChange={() => setControlDensity("comfortable")}
                  value="comfortable"
                />
              </Stack>
              <Field htmlFor="playground-demo-select" label="Selected Node">
                <Select id="playground-demo-select" defaultValue="input">
                  <option value="input">Input</option>
                  <option value="transform">Transform</option>
                  <option value="output">Output</option>
              </Select>
            </Field>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group playground-component-group--wide"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Input</Label>
              <Badge tone="accent">{controlOpacity}%</Badge>
            </Stack>
            <Field htmlFor="playground-opacity" label="Opacity">
              <Stack direction="horizontal" inline align="center" gap="sm" fullWidth>
                <StackItem grow>
                  <Slider
                  id="playground-opacity"
                  max={100}
                  min={0}
                  onChange={(event) => setControlOpacity(Number(event.target.value))}
                  value={controlOpacity}
                />
                </StackItem>
                <Badge tone="accent">{controlOpacity}%</Badge>
              </Stack>
            </Field>
              <Field htmlFor="playground-notes" label="Notes">
              <Textarea
                id="playground-notes"
                onChange={(event) => setControlNotes(event.target.value)}
                value={controlNotes}
              />
            </Field>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group playground-component-group--wide"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Split Pane</Label>
              <Badge tone="accent">
                {splitPaneSizes.map((value) => Math.round(value)).join(" / ")}%
              </Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm">
              <Button
                onClick={() => setSplitPaneOrientation("horizontal")}
                pressed={splitPaneOrientation === "horizontal"}
                size="sm"
              >
                Horizontal
              </Button>
              <Button
                onClick={() => setSplitPaneOrientation("vertical")}
                pressed={splitPaneOrientation === "vertical"}
                size="sm"
              >
                Vertical
              </Button>
            </Stack>
            <Box border="default" style={{ height: 180 }} surface="raised">
              <SplitPane
                maxSize={85}
                minSize={15}
                onSizesChange={setSplitPaneSizes}
                orientation={splitPaneOrientation}
                sizes={splitPaneSizes}
              >
                <Box padding="sm" surface="input">
                  <Label>Pane A</Label>
                  <Badge tone="muted">primary</Badge>
                </Box>
                <Box padding="sm" surface="input">
                  <Label>Pane B</Label>
                  <Badge tone="muted">secondary</Badge>
                </Box>
                <Box padding="sm" surface="input">
                  <Label>Pane C</Label>
                  <Badge tone="muted">tertiary</Badge>
                </Box>
              </SplitPane>
            </Box>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group playground-component-group--wide"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Sidebar</Label>
              <Badge tone="muted">{sidebarOpen ? "open" : "closed"}</Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm">
              <Button onClick={() => setSidebarOpen((current) => !current)} size="sm">
                Toggle
              </Button>
              <Button
                onClick={() => setSidebarSide("left")}
                pressed={sidebarSide === "left"}
                size="sm"
              >
                Left
              </Button>
              <Button
                onClick={() => setSidebarSide("right")}
                pressed={sidebarSide === "right"}
                size="sm"
              >
                Right
              </Button>
              <Checkbox
                checked={sidebarResizable}
                label="Resizable"
                onChange={(event) => setSidebarResizable(event.target.checked)}
              />
            </Stack>
            <Box border="default" style={{ height: 180 }} surface="raised">
              <Stack direction="horizontal" inline align="center" gap="sm" fullWidth style={{ height: "100%" }}>
                {sidebarSide === "left" ? (
                  <>
                    <Sidebar
                      collapsedWidth={0}
                      maxWidth={340}
                      minWidth={180}
                      onOpenChange={(nextOpen) => setSidebarOpen(nextOpen)}
                      open={sidebarOpen}
                      resizable={sidebarResizable}
                      side={sidebarSide}
                      width={260}
                    >
                      <Box fullHeight padding="sm" surface="input">
                        <Label>Navigation</Label>
                        <Badge size="sm">left shell</Badge>
                      </Box>
                    </Sidebar>
                    <Box fullWidth padding="sm" surface="input">
                      <Label>Main Area</Label>
                      <Badge tone="muted">content</Badge>
                    </Box>
                  </>
                ) : (
                  <>
                    <Box fullWidth padding="sm" surface="input">
                      <Label>Main Area</Label>
                      <Badge tone="muted">content</Badge>
                    </Box>
                    <Sidebar
                      collapsedWidth={0}
                      maxWidth={340}
                      minWidth={180}
                      onOpenChange={(nextOpen) => setSidebarOpen(nextOpen)}
                      open={sidebarOpen}
                      resizable={sidebarResizable}
                      side={sidebarSide}
                      width={260}
                    >
                      <Box fullHeight padding="sm" surface="input">
                        <Label>Inspector</Label>
                        <Badge size="sm">right shell</Badge>
                      </Box>
                    </Sidebar>
                  </>
                )}
              </Stack>
            </Box>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group playground-component-group--wide"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Constrained Box</Label>
              <Badge tone="muted">maxWidth + marginInline</Badge>
            </Stack>
            <Box border="default" padding="sm" surface="raised">
              <Box
                border="default"
                padding="sm"
                style={{ marginInline: "auto", maxWidth: 480 }}
                surface="input"
              >
                <Badge size="sm">size=sm center</Badge>
              </Box>
            </Box>
            <Box border="default" padding="sm" surface="raised">
              <Box
                border="default"
                padding="sm"
                style={{ marginInline: "auto 0", maxWidth: 220 }}
                surface="input"
              >
                <Badge size="sm" tone="accent">align=end + maxWidth</Badge>
              </Box>
            </Box>
          </Stack>
          <Stack
            as="section"
            border="default"
            className="playground-component-group"
            gap="md"
            padding="md"
            surface="surface"
          >
            <Stack direction="horizontal" inline gap="sm" align="center" justify="between">
              <Label>Display</Label>
              <Badge tone="muted">Static</Badge>
            </Stack>
            <Stack direction="horizontal" wrap align="center" gap="sm">
                <Avatar alt="Demo avatar" fallback="UI" shape="square" size="sm" src={avatarImageUrl} />
                <Avatar alt="Demo avatar" fallback="UI" shape="rounded" size="md" src={avatarImageUrl} />
                <Avatar alt="Demo avatar" fallback="UI" monochrome shape="circle" size="lg" src={avatarImageUrl} />
                <Avatar fallback="UI" shape="circle" size={34} />
                <Badge>Default</Badge>
                <Badge tone="accent">Accent</Badge>
                <Badge tone="muted">Muted</Badge>
              </Stack>
              <Divider />
              <Stack direction="horizontal" inline align="center" gap="sm">
                <Spinner label="Preview running" />
                <Label>Preview running</Label>
              </Stack>
            </Stack>
          </GridLayout>
        </Box>
      ) : (
        <section {...canvas.getContainerProps({ className: "playground-canvas" })}>
          {nodes.map((node) => {
            // 詳細欄に出すプロパティ名はノード種別ごとに決まる。
            let detailKey = "targetName";
            if (node.type === "transform") detailKey = "mode";
            else if (node.type === "input") detailKey = "sourceName";
            const detail = String(node.properties[detailKey] ?? "");
            const selected = selectedIds.includes(node.id);
            return (
              <CanvasNode key={node.id} {...canvas.getNodeProps(node.id)}
                dragHandle={nodeDraggingEnabled && selected ? <DragHandle position="top-right" {...canvas.getDragHandleProps(node.id)} /> : null}
                resizeHandle={nodeResizingEnabled && selected ? <ResizeHandle position="bottom-right" {...canvas.getResizeHandleProps(node.id)} /> : null}
                connectionHandles={nodeConnectingEnabled ? <>
                  <ConnectionHandle kind="input" position="left" {...canvas.getConnectionHandleProps(node.id, "input")} />
                  <ConnectionHandle kind="output" position="right" {...canvas.getConnectionHandleProps(node.id, "output")} />
                </> : null}>
                {detail ? `${node.label} · ${detail}` : node.label}
              </CanvasNode>
            );
          })}
          <CanvasOverlay {...canvas.overlayProps} />
        </section>
      )}
      </main>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState<BuiltInThemeName>("dark");

  return isDocsRoute ? (
    <ComponentDocsPage onThemeChange={setTheme} theme={theme} />
  ) : (
    <Playground onThemeChange={setTheme} theme={theme} />
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
