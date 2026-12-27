import { getToolbar } from "@gridra-ui/headless";
import { getMinimap } from "@gridra-ui/core";
import { getAvatar } from "@gridra-ui/headless";
import { getProgress } from "@gridra-ui/headless";
import { usePropertiesPanel } from "@gridra-ui/headless";
import { useInspectorPanel } from "@gridra-ui/headless";
import { useBreadcrumb } from "@gridra-ui/headless";
import { getIconButtonProps } from "@gridra-ui/headless";
import { getButtonProps } from "@gridra-ui/headless";
import { useSlider } from "@gridra-ui/headless";
import { getSwitchProps } from "@gridra-ui/headless";
import { useRadio } from "@gridra-ui/headless";
import { useCheckbox } from "@gridra-ui/headless";
import { useField } from "@gridra-ui/headless";
import { useToastQueue } from "@gridra-ui/headless";
import { useDialogQueue, type QueuedDialog } from "@gridra-ui/headless";
import { useCommandPalette } from "@gridra-ui/headless";
import { useContextMenu } from "@gridra-ui/headless";
import { useDropdownMenu } from "@gridra-ui/headless";
import { useDialog } from "@gridra-ui/headless";
import { useHoverCard } from "@gridra-ui/headless";
import { useTooltip } from "@gridra-ui/headless";
import { usePopover } from "@gridra-ui/headless";
import { useSplitPane } from "@gridra-ui/headless";
import { useSidebar } from "@gridra-ui/headless";
import { useTreeView } from "@gridra-ui/headless";
import { isCommand, useNavMenu } from "@gridra-ui/headless";
import { useStepper } from "@gridra-ui/headless";
import { usePagination } from "@gridra-ui/headless";
import { useSelectableGrid } from "@gridra-ui/headless";
// Live examples use the same props as the snippets in data/components.
import { createContext, useContext, useId, useState } from "react";
import type { ReactNode } from "react";
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Box,
  Breadcrumb,
  Button,
  CanvasOverlay,
  Card,
  Checkbox,
  CommandPalette,
  ConnectionHandle,
  ContextMenu,
  DescriptionList,
  Dialog,
  Divider,
  DragHandle,
  DropdownMenu,
  EmptyState,
  ErrorMessage,
  Field,
  GridLayout,
  HoverCard,
  IconButton,
  Input,
  InspectorPanel,
  Kbd,
  Label,
  LabelsProvider,
  List,
  NavMenu,
  Minimap,
  CanvasNode,
  Pagination,
  Panel,
  Popover,
  Progress,
  PropertiesPanel,
  Radio,
  ResizeHandle,
  Select,
  SelectableGrid,
  SelectionBox,
  Sidebar,
  Skeleton,
  Slider,
  SnapGuides,
  Spinner,
  SplitPane,
  Stack,
  StackItem,
  Stat,
  StatusIndicator,
  Switch,
  Tabs,
  Textarea,
  CueProvider,
  Toolbar,
  Tooltip,
  TreeView,
  useToast,
  useDialogs,
} from "@gridra-ui/react";
import {
  useCanvas,
  useTabs,
  useAccordion,
} from "@gridra-ui/headless";
import type {
  BuiltInThemeName,
  CanvasData,
  CanvasNodeData,
  InspectorNode,
  PropertiesValue,
  PropertiesSchema,
  PropertiesNode,
  LabelsProviderProps,
} from "@gridra-ui/react";

export const ExampleThemeContext =
  createContext<BuiltInThemeName>("dark");

const avatarImageUrl = "https://i.pravatar.cc/96?img=12";

const accordionItems = [
  { id: "general", label: "General", content: "General settings content." },
  { id: "account", label: "Account", content: "Account settings content." },
  { id: "security", label: "Security", content: "Security settings content." },
];

const menuItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "nodes", label: "Nodes" },
  { id: "connections", label: "Connections" },
];

const commandItems = [
  { id: "new", label: "New File", description: "Create", group: "File" },
  { id: "open", label: "Open", description: "Browse", group: "File" },
  { id: "save", label: "Save", group: "File" },
  { type: "separator" as const },
  { id: "undo", label: "Undo", group: "Edit" },
  { id: "redo", label: "Redo", group: "Edit" },
];

const tabItems = [
  {
    id: "general",
    label: "General",
    content: <Box padding="md">General settings</Box>,
  },
  {
    id: "account",
    label: "Account",
    content: <Box padding="md">Account settings</Box>,
  },
  {
    id: "security",
    label: "Security",
    content: <Box padding="md">Security settings</Box>,
  },
];

const treeItems = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "components",
        label: "components",
        children: [{ id: "button", label: "Button.tsx" }],
      },
      { id: "index", label: "index.ts" },
    ],
  },
  {
    id: "public",
    label: "public",
    children: [{ id: "favicon", label: "favicon.ico" }],
  },
];

type ToastVariant =
  | "basic"
  | "duration"
  | "queue"
  | "top"
  | "tones"
  | "immediate"
  | "infinity";

const TOAST_ACTION_LABELS: Record<ToastVariant, string> = {
  basic: "Show toast",
  duration: "Show 10-second toast",
  queue: "Show queued toasts",
  top: "Show top toast",
  tones: "Show toast tones",
  immediate: "Show immediate toast",
  infinity: "Show lasting toast",
};

function ExampleToastAction({
  variant,
}: {
  variant: ToastVariant;
}) {
  const { show } = useToast();

  return (
    <Button
      onClick={() => {
        if (variant === "queue") {
          show("First");
          show("Second");
          show("Third");
        } else if (variant === "tones") {
          show("Saved", { tone: "success" });
          show("Storage is almost full", { tone: "warning" });
          show("Upload failed", { tone: "danger" });
        } else if (variant === "immediate") {
          show("Syncing files");
          show("Connection lost", { tone: "danger", immediate: true });
        } else if (variant === "infinity")
          show("A new version is available", { duration: Infinity });
        else if (variant === "duration")
          show("This stays longer", { duration: 10000 });
        else show("File saved successfully");
      }}
    >
      {TOAST_ACTION_LABELS[variant]}
    </Button>
  );
}

function ExampleAccordion1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-accordion">
      <Accordion
        items={[
          {
            id: "general",
            label: "General",
            content: "General settings content.",
          },
          {
            id: "account",
            label: "Account",
            content: "Account settings content.",
          },
          {
            id: "security",
            label: "Security",
            content: "Security settings content.",
          },
        ]}
      />
    </div>
  );
}

function ExampleAccordion2() {
  const items = accordionItems;
  const [value, setValue] = useState<string[]>(["general"]);

  return (
    <div className="docs-example-content docs-example-content--gridra-accordion">
      <Accordion
        multiple
        value={value}
        onValueChange={setValue}
        items={items}
      />
    </div>
  );
}

function ExampleAccordion3() {
  const items = accordionItems;

  return (
    <div className="docs-example-content docs-example-content--gridra-accordion">
      <Accordion collapsible={true} items={items} />
    </div>
  );
}

function ExampleAlert1() {
  const [toast, setToast] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-alert">
      <>
        <Button onClick={() => setToast(true)}>
          Show alert toast
        </Button>
        <div className="toast-viewport">
          {toast && (
            <Alert
              actions={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setToast(false)}
                >
                  Dismiss
                </Button>
              }
              title="Update available"
              tone="info"
            >
              A new version v2.1.0 is ready to install.
            </Alert>
          )}
        </div>
      </>
    </div>
  );
}

function ExampleAlert2() {
  const [error, setError] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-alert">
      <>
        <Button onClick={() => setError(true)}>
          Simulate error
        </Button>
        <div className="toast-viewport">
          {error && (
            <Alert
              actions={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setError(false)}
                >
                  Dismiss
                </Button>
              }
              title="Connection lost"
              tone="danger"
            >
              Unable to reach the server. Check your network connection.
            </Alert>
          )}
        </div>
      </>
    </div>
  );
}

function ExampleAlert3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-alert">
      {(
        [
          "neutral",
          "accent",
          "info",
          "success",
          "warning",
          "danger",
        ] as const
      ).map((tone) => (
        <Alert key={tone} tone={tone}>
          {tone} message content
        </Alert>
      ))}
    </div>
  );
}

function ExampleAvatar1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-avatar">
      <Avatar alt="User" shape="square" size="sm" src={avatarImageUrl} />
      <Avatar alt="User" shape="rounded" size="md" src={avatarImageUrl} />
      <Avatar alt="User" shape="circle" size="lg" src={avatarImageUrl} />
    </div>
  );
}

function ExampleAvatar2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-avatar">
      <Avatar fallback="UI" shape="circle" size={34} />
      <Avatar
        alt="User"
        monochrome
        shape="circle"
        size="lg"
        src={avatarImageUrl}
      />
    </div>
  );
}

function ExampleBadge1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-badge">
      <Badge variant="outline">Production</Badge>
      <Badge variant="outline" tone="success" size="sm">
        Healthy
      </Badge>
    </div>
  );
}

function ExampleBadge2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-badge">
      <Badge>Neutral</Badge>
      <Badge tone="accent">Accent</Badge>
      <Badge tone="info">Info</Badge>
      <Badge tone="success">Success</Badge>
      <Badge tone="warning">Warning</Badge>
      <Badge tone="danger">Danger</Badge>
    </div>
  );
}

function ExampleBadge3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-badge">
      <Badge shape="pill" size="sm" tone="success">
        Success
      </Badge>
      <Badge shape="rounded" tone="warning">
        Warning
      </Badge>
      <Badge tone="danger">Danger</Badge>
    </div>
  );
}

function ExampleBreadcrumb1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-breadcrumb">
      <Breadcrumb
        items={[
          { id: "home", label: "Home", href: "/" },
          { id: "projects", label: "Projects", href: "/projects" },
          { id: "detail", label: "My Project", current: true },
        ]}
      />
    </div>
  );
}

function ExampleBreadcrumb2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-breadcrumb">
      <Breadcrumb
        maxItems={4}
        items={[
          { id: "home", label: "Home", href: "/" },
          { id: "a", label: "Category", href: "/category" },
          { id: "b", label: "Subcategory", href: "/category/sub" },
          { id: "c", label: "Item", href: "/category/sub/item" },
          { id: "d", label: "Details", href: "/category/sub/item/details" },
          { id: "detail", label: "Edit", current: true },
        ]}
      />
    </div>
  );
}

function ExampleBreadcrumb3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-breadcrumb">
      <Breadcrumb
        items={[
          { id: "home", label: "Home", href: "/" },
          {
            id: "projects",
            label: "Projects",
            href: "/projects",
          },
          {
            id: "detail",
            label: "Detail",
            href: "/projects/1",
            current: true,
          },
        ]}
      />
    </div>
  );
}

function ExampleButton1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-button">
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}

function ExampleButton2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-button">
      <Button variant="primary">Primary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button loading>Loading</Button>
      <Button pressed>Pressed</Button>
    </div>
  );
}

function ExampleCanvasOverlay1() {
  const [state, setState] = useState<
    CanvasData<CanvasNodeData & { label: string }>
  >({
    nodes: [
      {
        id: "source",
        label: "Source",
        cell: { column: 1, row: 1, columnSpan: 2 },
      },
      {
        id: "target",
        label: "Target",
        cell: { column: 4, row: 2, columnSpan: 2 },
      },
    ],
    connections: [],
    selectedIds: ["source"],
    selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });

  return (
    <div className="docs-example-content docs-example-content--gridra-canvas-overlay">
      <section
        {...canvas.getContainerProps({
          "aria-label": "Node editor",
          style: { height: 220, width: "100%", gap: 10, padding: 10 },
        })}
      >
        {canvas.nodes.map((node) => (
          <CanvasNode key={node.id} {...canvas.getNodeProps(node.id)}>
            {node.label}
          </CanvasNode>
        ))}
        <CanvasOverlay {...canvas.overlayProps} />
      </section>
    </div>
  );
}

function ExampleCard1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-card">
      <Card
        title="Pipeline"
        headingLevel={3}
        description="Last run completed"
        footer="Updated 2m ago"
      >
        <Badge variant="outline" tone="success">
          Healthy
        </Badge>
      </Card>
    </div>
  );
}

function ExampleCheckbox1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-checkbox">
      <Checkbox
        defaultChecked
        description="Aligns nodes to the grid"
        label="Snap"
        size="lg"
      />
    </div>
  );
}

function ExampleCommandPalette1() {
  const theme = useContext(ExampleThemeContext);
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState("");

  return (
    <div className="docs-example-content docs-example-content--gridra-command-palette">
      <Button onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <CommandPalette
        theme={theme}
        open={open}
        onOpenChange={setOpen}
        items={[
          {
            id: "new",
            label: "New File",
            description: "Create",
            group: "File",
            onSelect: () => setAction("new"),
          },
          {
            id: "open",
            label: "Open",
            description: "Browse",
            group: "File",
            onSelect: () => setAction("open"),
          },
          {
            id: "save",
            label: "Save",
            group: "File",
            onSelect: () => setAction("save"),
          },
          { type: "separator" },
          {
            id: "undo",
            label: "Undo",
            group: "Edit",
            onSelect: () => setAction("undo"),
          },
          {
            id: "redo",
            label: "Redo",
            group: "Edit",
            onSelect: () => setAction("redo"),
          },
        ]}
      />
      <output aria-live="polite">{action ? "Selected: " + action : ""}</output>
    </div>
  );
}

function ExampleCommandPalette2() {
  const items = commandItems;
  const theme = useContext(ExampleThemeContext);
  const [action, handle] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-command-palette">
      <>
        <Button onClick={() => setOpen(true)}>Cmd Palette</Button>
        <CommandPalette
          theme={theme}
          items={items.map((item) =>
            "type" in item ? item : { ...item, onSelect: () => handle(item.id) },
          )}
          open={open}
          onOpenChange={(next) => setOpen(next)}
        />
      </>
      <output aria-live="polite">{action ? "Selected: " + action : ""}</output>
    </div>
  );
}

function ExampleCommandPalette3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-command-palette">
      <CommandPalette
        trigger={<Button>Open commands</Button>}
        items={[
          { id: "new", label: "New File" },
          { id: "save", label: "Save" },
        ]}
      />
    </div>
  );
}

function ExampleConnectionHandle1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-connection-handle">
      <div className="docs-inline-preview">
        <ConnectionHandle kind="input" position="inline" />
        <ConnectionHandle kind="output" position="inline" active />
      </div>
    </div>
  );
}

function ExampleContextMenu1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-context-menu">
      <ContextMenu
        items={[
          { id: "new", label: "New", onSelect: () => console.log("new") },
          { id: "open", label: "Open", onSelect: () => console.log("open") },
          { type: "separator" as const },
          {
            id: "delete",
            label: "Delete",
            destructive: true,
            onSelect: () => console.log("delete"),
          },
        ]}
      >
        <Box border="default" padding="md" surface="input">
          <Label>Right-click here</Label>
        </Box>
      </ContextMenu>
    </div>
  );
}

function ExampleContextMenu2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-context-menu">
      <ContextMenu
        items={[
          { id: "save", label: "Save" },
          { id: "rename", label: "Rename", disabled: true },
          { type: "separator" as const },
          { id: "close", label: "Close" },
        ]}
      >
        <Box border="default" padding="md" surface="input">
          <Label>Right-click or ContextMenu key</Label>
        </Box>
      </ContextMenu>
    </div>
  );
}

function ExampleDescriptionList1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-description-list">
      <DescriptionList
        items={[
          { term: "Owner", description: "Design systems" },
          { term: "Status", description: "Ready" },
        ]}
      />
    </div>
  );
}

function ExampleDialog1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-dialog">
      <Dialog
        title="Confirm"
        description="Are you sure you want to proceed?"
        trigger={<Button>Open Dialog</Button>}
      >
        <Stack gap="sm">
          <Button variant="primary">Proceed</Button>
          <Button variant="ghost">Cancel</Button>
        </Stack>
      </Dialog>
    </div>
  );
}

function ExampleDialog2() {
  const [open, setOpen] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-dialog">
      <Dialog
        onOpenChange={(next) => setOpen(next)}
        open={open}
        title="Settings"
        trigger={<Button>Configure</Button>}
      >
        <Label>Settings content</Label>
      </Dialog>
    </div>
  );
}

function ExampleDialog3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-dialog">
      <Dialog
        size="fullscreen"
        title="Editor"
        trigger={<Button>Expand</Button>}
      >
        <Box padding="md" surface="input">
          Full-width content
        </Box>
      </Dialog>
    </div>
  );
}

function ExampleDialog4() {
  return (
    <div className="docs-example-content docs-example-content--gridra-dialog">
      <Dialog
        trigger={<Button>Delete project</Button>}
        title="Delete project?"
        actions={({ close }) => (
          <>
            <Button variant="ghost" onClick={close}>
              Keep project
            </Button>
            <Button variant="primary" onClick={close}>
              Delete
            </Button>
          </>
        )}
      >
        <Label>This cannot be undone.</Label>
      </Dialog>
    </div>
  );
}

function ExampleDivider1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-divider">
      <Divider spacing="none" emphasis="muted" />
      <Divider inset spacing="md" emphasis="strong" />
    </div>
  );
}

function ExampleDivider2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-divider">
      <Divider orientation="vertical" spacing="lg" />
    </div>
  );
}

function ExampleDragHandle1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-drag-handle">
      <DragHandle position="inline" />
    </div>
  );
}

function ExampleDropdownMenu1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-dropdown-menu">
      <DropdownMenu
        items={[
          { id: "new", label: "New", onSelect: () => console.log("new") },
          { id: "open", label: "Open", onSelect: () => console.log("open") },
          { type: "separator" as const },
          {
            id: "delete",
            label: "Delete",
            destructive: true,
            onSelect: () => console.log("delete"),
          },
        ]}
        trigger={<Button>Actions</Button>}
      />
    </div>
  );
}

function ExampleDropdownMenu2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-dropdown-menu">
      <DropdownMenu
        items={[
          { id: "save", label: "Save" },
          { id: "rename", label: "Rename", disabled: true },
          { type: "separator" as const },
          { id: "close", label: "Close" },
        ]}
        trigger={<Button>File</Button>}
      />
    </div>
  );
}

function ExampleErrorMessage1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-error-message">
      <ErrorMessage>This field is required</ErrorMessage>
    </div>
  );
}

function ExampleErrorMessage2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-error-message">
      <ErrorMessage tone="warning">
        Password strength is moderate
      </ErrorMessage>
    </div>
  );
}

function ExampleErrorMessage3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-error-message">
      <ErrorMessage role="alert">Connection failed</ErrorMessage>
    </div>
  );
}

function ExampleErrorMessage4() {
  return (
    <div className="docs-example-content docs-example-content--gridra-error-message">
      {(
        [
          "neutral",
          "accent",
          "info",
          "success",
          "warning",
          "danger",
        ] as const
      ).map((tone) => (
        <ErrorMessage key={tone} tone={tone}>
          {tone} message
        </ErrorMessage>
      ))}
    </div>
  );
}

function ExampleStatusIndicator1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-status-indicator">
      <StatusIndicator label="Online" tone="success" />
      <StatusIndicator label="Disconnected" tone="danger" />
      <StatusIndicator label="Pending" tone="warning" />
    </div>
  );
}

function ExampleStatusIndicator2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-status-indicator">
      <StatusIndicator label="Syncing" pulse size="sm" />
    </div>
  );
}

function ExampleStatusIndicator3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-status-indicator">
      <StatusIndicator tone="success" />
    </div>
  );
}

function ExampleField1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-field">
      <Field label="Name" required error="Required">
        <Input />
      </Field>
      <Field label="Columns" description="1 to 24">
        <Input type="number" defaultValue="12" />
      </Field>
    </div>
  );
}

function ExampleField2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-field">
      <Field description="1 to 24" label="Columns" required>
        <Input defaultValue="12" size="sm" />
      </Field>
    </div>
  );
}

function ExampleField3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-field">
      <Field orientation="horizontal" error="Required" label="Name">
        <Input invalid />
      </Field>
    </div>
  );
}

function ExampleField4() {
  const emailId = useId();
  const densityName = useId();

  return (
    <div className="docs-example-content docs-example-content--gridra-field">
      <Field label="Email" htmlFor={emailId} description="Linked by htmlFor">
        <Stack gap="xs">
          <Input id={emailId} type="email" />
          <Checkbox label="Send me updates" />
        </Stack>
      </Field>
      <Stack role="radiogroup" aria-label="Density" gap="xs">
        <Radio name={densityName} label="Compact" defaultChecked />
        <Radio name={densityName} label="Comfort" />
      </Stack>
    </div>
  );
}

const japaneseLabels: LabelsProviderProps["labels"] = {
  dialog: { close: "ダイアログを閉じる" },
  pagination: {
    navigation: "ページ送り",
    firstPage: "最初のページ",
    previousPage: "前のページ",
    nextPage: "次のページ",
    lastPage: "最後のページ",
    page: (page) => `${page}ページ`,
    pageSize: "1ページの件数",
    pageSizeOption: (size) => `${size}件ずつ`,
    summary: (start, end, total) => `${total}件中 ${start}〜${end}件`,
    empty: "項目がありません",
  },
  spinner: { loading: "読み込み中" },
};

function ExampleLabelsProvider() {
  return (
    <div className="docs-example-content docs-example-content--gridra-labels-provider">
      <LabelsProvider labels={japaneseLabels}>
        <Stack gap="sm">
          <Dialog title="設定" trigger={<Button>設定を開く</Button>}>
            <Label>表示の設定を変更します。</Label>
          </Dialog>
          <Pagination totalItems={42} defaultPageSize={10} size="sm" />
          <Spinner size="sm" />
        </Stack>
      </LabelsProvider>
    </div>
  );
}

function ExampleGridLayout1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-grid-layout">
      <GridLayout columns="auto" minColumnWidth={200} gap="sm">
        <Badge size="sm">Card A</Badge>
        <Badge size="sm">Card B</Badge>
        <Badge size="sm">Card C</Badge>
      </GridLayout>
    </div>
  );
}

function ExampleGridLayout2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-grid-layout">
      <GridLayout columns={2} gap="md">
        <Badge size="sm">Field 1</Badge>
        <Badge size="sm">Field 2</Badge>
      </GridLayout>
    </div>
  );
}

function ExampleGridLayout3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-grid-layout">
      <GridLayout columns={3} gap="sm" rowGap="lg" columnGap="xs">
        <Badge size="sm">One</Badge>
        <Badge size="sm">Two</Badge>
        <Badge size="sm">Three</Badge>
      </GridLayout>
    </div>
  );
}

function ExampleHoverCard1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-hover-card">
      <HoverCard trigger={<Avatar fallback="UN" size="md" />}>
        <Stack gap="sm" style={{ minWidth: 200 }}>
          <Label>User Profile</Label>
          <Stack gap="xs">
            <Badge>Premium</Badge>
            <Badge>Member since 2024</Badge>
          </Stack>
        </Stack>
      </HoverCard>
    </div>
  );
}

function ExampleHoverCard2() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-hover-card">
      <HoverCard
        open={isOpen}
        onOpenChange={(next) => setIsOpen(next)}
        trigger={<Button>Info</Button>}
      >
        <Label>Controlled content</Label>
      </HoverCard>
    </div>
  );
}

function ExampleHoverCard3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-hover-card">
      <HoverCard
        style={{ width: "320px", minWidth: "240px", maxHeight: "40vh" }}
        trigger={<Button>Preview</Button>}
      >
        <Label>Fixed-width preview content</Label>
      </HoverCard>
    </div>
  );
}

function ExampleIconButton1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-icon-button">
      <IconButton label="Preview" pressed size="sm">
        P
      </IconButton>
      <IconButton label="Add" variant="ghost">
        +
      </IconButton>
      <IconButton label="Refresh" loading size="lg" />
    </div>
  );
}

function ExampleInput1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-input">
      <Input aria-label="Small" defaultValue="Small" size="sm" />
      <Input aria-label="Default" defaultValue="Default" />
      <Input aria-label="Large" defaultValue="Large" size="lg" />
    </div>
  );
}

function ExampleInput2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-input">
      <Input
        aria-label="Invalid"
        defaultValue="Invalid"
        invalid
        size="lg"
      />
    </div>
  );
}

function ExampleInput3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-input">
      <Field label="Project name">
        <Input placeholder="Untitled" />
      </Field>
    </div>
  );
}

function ExampleInspectorPanel1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-inspector-panel">
      <InspectorPanel />
    </div>
  );
}

function ExampleInspectorPanel2() {
  const [node, setNode] = useState<InspectorNode>({
    id: "a",
    label: "Node A",
    cell: { column: 1, row: 2, columnSpan: 3, rowSpan: 4 },
  });

  return (
    <div className="docs-example-content docs-example-content--gridra-inspector-panel">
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
    </div>
  );
}

function ExampleKbd1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-kbd">
      <Stack direction="horizontal" inline align="center" gap="xs">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </Stack>
    </div>
  );
}

function ExampleLabel1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-label">
      <Label>Properties</Label>
    </div>
  );
}

function ExampleList1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-list">
      <List
        items={["Import nodes", "Validate edges", "Publish layout"]}
      />
    </div>
  );
}

function ExampleMenu1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-menu">
      <Box
        border="default"
        padding="md"
        surface="input"
        style={{ width: 200 }}
      >
        <NavMenu
          defaultValue="nodes"
          items={[
            { id: "nodes", label: "Nodes" },
            { id: "connections", label: "Connections" },
            { type: "separator" as const },
            { id: "preferences", label: "Preferences" },
          ]}
        />
      </Box>
    </div>
  );
}

function ExampleMenu2() {
  const items = menuItems;

  return (
    <div className="docs-example-content docs-example-content--gridra-menu">
      <NavMenu
        items={items}
        renderItem={(item, state) => (
          <Stack
            direction="horizontal"
            inline
            align="center"
            gap="sm"
            fullWidth
            justify="between"
          >
            <span>{item.label}</span>
            {state.active ? (
              <Badge size="sm" tone="accent">
                Active
              </Badge>
            ) : null}
          </Stack>
        )}
      />
    </div>
  );
}

function ExampleMenu3() {
  const items = menuItems;
  const [active, setActive] = useState<string | undefined>("dashboard");

  return (
    <div className="docs-example-content docs-example-content--gridra-menu">
      <NavMenu
        items={items}
        value={active}
        onValueChange={(next) => setActive(next)}
      />
    </div>
  );
}

function ExampleMinimap1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-minimap">
      <Minimap
        columns={12}
        rows={6}
        nodes={[
          {
            id: "a",
            cell: { column: 2, row: 2, columnSpan: 4, rowSpan: 2 },
          },
          {
            id: "b",
            cell: { column: 8, row: 1, columnSpan: 3, rowSpan: 2 },
          },
        ]}
        selectedIds={["a"]}
        viewport={{ x: 1, y: 1, width: 6, height: 3 }}
      />
    </div>
  );
}

function ExampleNode1() {
  const [selected, setSelected] = useState(false);

  const toggle = () => setSelected((current) => !current);

  return (
    <div className="docs-example-content docs-example-content--gridra-node">
      <CanvasNode aria-pressed={selected} onClick={toggle}>
        Input
      </CanvasNode>
    </div>
  );
}

function ExampleNode2() {
  const [state, setState] = useState<
    CanvasData<CanvasNodeData & { label: string }>
  >({
    nodes: [
      {
        id: "source",
        label: "Source",
        cell: { column: 1, row: 1, columnSpan: 2 },
      },
      {
        id: "target",
        label: "Target",
        cell: { column: 4, row: 2, columnSpan: 2 },
      },
    ],
    connections: [],
    selectedIds: ["source"],
    selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });
  const node = canvas.nodes[0];

  return (
    <div className="docs-example-content docs-example-content--gridra-node">
      <section
        {...canvas.getContainerProps({
          "aria-label": "Node editor",
          style: { height: 200, width: "100%", gap: 10, padding: 10 },
        })}
      >
        <CanvasNode
          {...canvas.getNodeProps(node.id)}
          dragHandle={
            <DragHandle {...canvas.getDragHandleProps(node.id)} />
          }
          resizeHandle={
            <ResizeHandle {...canvas.getResizeHandleProps(node.id)} />
          }
        >
          {node.label}
        </CanvasNode>
        <CanvasOverlay {...canvas.overlayProps} />
      </section>
    </div>
  );
}

function ExamplePagination1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-pagination">
      <Pagination
        totalItems={150}
        defaultPage={1}
        defaultPageSize={25}
        onPageChange={(page, prev) => console.log("Page:", page)}
        onPageSizeChange={(size, prev) => console.log("PageSize:", size)}
      />
    </div>
  );
}

function ExamplePagination2() {
  const items = Array.from({ length: 150 }, (_, id) => ({ id }));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  return (
    <div className="docs-example-content docs-example-content--gridra-pagination">
      <Pagination
        totalItems={items.length}
        page={page}
        pageSize={pageSize}
        onPageChange={(next) => setPage(next)}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
      />
    </div>
  );
}

function ExamplePagination3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-pagination">
      <Pagination
        totalItems={1000}
        pageSizeOptions={[5, 15, 30]}
        showFirstLast={false}
        showSummary={false}
        siblingCount={2}
        boundaryCount={2}
      />
    </div>
  );
}

function ExamplePanel1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-panel">
      <Panel title="Tools" actions={<Badge>PRO</Badge>}>
        <Label>Body content</Label>
      </Panel>
    </div>
  );
}

function ExamplePopover1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-popover">
      <Popover trigger={<Button>Settings</Button>}>
        <Stack gap="sm" style={{ minWidth: 160 }}>
          <Label>Options</Label>
          <Stack gap="xs">
            <Checkbox label="Snap to grid" defaultChecked />
            <Checkbox label="Show labels" />
          </Stack>
        </Stack>
      </Popover>
    </div>
  );
}

function ExamplePopover2() {
  const [open, setOpen] = useState(false);

  return (
    <div className="docs-example-content docs-example-content--gridra-popover">
      <Popover
        open={open}
        onOpenChange={(next) => setOpen(next)}
        trigger={<Button>Toggle</Button>}
      >
        <Label>Controlled content</Label>
      </Popover>
    </div>
  );
}

function ExamplePopover3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-popover">
      <Popover disabled trigger={<Button>Disabled trigger</Button>}>
        Unreachable
      </Popover>
    </div>
  );
}

function ExampleProgress1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-progress">
      <Progress label="Upload progress" value={65} />
    </div>
  );
}

function ExampleProgress2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-progress">
      <Progress label="Loading data" />
    </div>
  );
}

function ExampleProgress3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-progress">
      <Stack fullWidth gap="sm">
        <Progress
          label="Disk usage"
          max={1024}
          size="lg"
          tone="warning"
          value={873}
        />
        {(
          [
            "neutral",
            "accent",
            "info",
            "success",
            "danger",
          ] as const
        ).map((tone) => (
          <Progress
            key={tone}
            label={`${tone} progress`}
            size="lg"
            tone={tone}
            value={65}
          />
        ))}
      </Stack>
    </div>
  );
}

function ExamplePropertiesPanel1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-properties-panel">
      <PropertiesPanel />
    </div>
  );
}

function ExamplePropertiesPanel2() {
  const [node, setNode] = useState<PropertiesNode>({
    id: "node-1",
    type: "transform",
    properties: { mode: "merge", intensity: 50 },
  });

  const schema: PropertiesSchema = {
    transform: [
      {
        id: "mode",
        label: "Mode",
        kind: "select",
        options: [
          { value: "merge", label: "Merge" },
          { value: "replace", label: "Replace" },
        ],
      },
      { id: "intensity", label: "Intensity", kind: "number", min: 0, max: 100 },
    ],
  };

  return (
    <div className="docs-example-content docs-example-content--gridra-properties-panel">
      <PropertiesPanel
        node={node}
        schema={schema}
        onPatch={(patch) =>
          setNode((previous) => ({
            ...previous,
            properties: { ...previous.properties, ...patch.properties },
          }))
        }
      />
    </div>
  );
}

function ExampleRadio1() {
  const densityName = useId();

  return (
    <div className="docs-example-content docs-example-content--gridra-radio">
      <Radio
        defaultChecked
        description="Dense controls"
        label="Compact"
        name={densityName}
        size="sm"
      />
      <Radio
        description="More breathing room"
        label="Comfort"
        name={densityName}
        size="lg"
      />
    </div>
  );
}

function ExampleResizeHandle1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-resize-handle">
      <ResizeHandle position="inline" />
    </div>
  );
}

function ExampleSelect1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-select">
      <Select aria-label="Mode" defaultValue="select" size="sm">
        <option value="select">Select</option>
        <option value="pan">Pan</option>
      </Select>
    </div>
  );
}

function ExampleSelectableGrid1() {
  const [value, setValue] = useState<string | null>("a");

  return (
    <div className="docs-example-content docs-example-content--gridra-selectable-grid">
      <SelectableGrid
        aria-label="Ports"
        columns={2}
        items={[
          { id: "a", label: "Input" },
          { id: "b", label: "Output" },
        ]}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}

function ExampleSelectionBox1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-selection-box">
      <SelectionBox rect={{ x: 8, y: 8, width: 120, height: 48 }} />
    </div>
  );
}

function ExampleSelectionBox2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-selection-box">
      <SelectionBox
        cell={{ column: 1, row: 1, columnSpan: 2, rowSpan: 1 }}
      />
    </div>
  );
}

function ExampleSidebar1() {
  const [open, setOpen] = useState(true);

  return (
    <div className="docs-example-content docs-example-content--gridra-sidebar">
      <Sidebar
        side="left"
        open={open}
        onOpenChange={setOpen}
        width={260}
        collapsedWidth={0}
      >
        <Box padding="sm" surface="input">
          Sidebar content
        </Box>
      </Sidebar>
    </div>
  );
}

function ExampleSidebar2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-sidebar">
      <Sidebar side="right" resizable minWidth={180} maxWidth={360}>
        <Box padding="sm" surface="input">
          Inspector
        </Box>
      </Sidebar>
    </div>
  );
}

function ExampleSkeleton1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-skeleton">
      <Skeleton height={120} width="100%" />
    </div>
  );
}

function ExampleSkeleton2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-skeleton">
      <Skeleton rows={4} variant="text" />
    </div>
  );
}

function ExampleSkeleton3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-skeleton">
      <Skeleton height={40} variant="circle" width={40} />
    </div>
  );
}

function ExampleEmptyState1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-empty-state">
      <EmptyState
        description="Create your first canvas to get started."
        title="No canvases yet"
        icon={
          <svg
            viewBox="0 0 24 24"
            width="32"
            height="32"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M8 12h8m-4-4v8" />
          </svg>
        }
        actions={
          <>
            <Button>Create canvas</Button>
            <Button variant="ghost">Import</Button>
          </>
        }
      />
    </div>
  );
}

function ExampleEmptyState2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-empty-state">
      <EmptyState
        description="This folder is empty."
        title="No files"
      />
    </div>
  );
}

function ExampleSlider1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-slider">
      <Slider
        aria-label="Opacity"
        defaultValue="72"
        max={100}
        min={0}
        showValue
        size="lg"
        formatValue={(value) => `${value}%`}
      />
    </div>
  );
}

function ExampleSnapGuide1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-snap-guide">
      <SnapGuides
        guides={[
          { end: 72, orientation: "vertical", position: 48 },
          { end: 120, orientation: "horizontal", position: 36 },
        ]}
      />
    </div>
  );
}

function ExampleSpinner1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-spinner">
      <Spinner label="Loading small" size="sm" />
      <Spinner label="Loading" />
      <Spinner label="Loading large" size="lg" speed="slow" tone="accent" />
      <Spinner label="Syncing" tone="info" />
      <Spinner label="Saving" tone="success" />
      <Spinner label="Retrying" tone="warning" />
      <Spinner label="Removing" tone="danger" />
    </div>
  );
}

function ExampleSplitPane1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-split-pane">
      <SplitPane defaultSizes={[60, 40]} minSize={20} maxSize={80}>
        <Box padding="sm" surface="input">
          Pane A
        </Box>
        <Box padding="sm" surface="input">
          Pane B
        </Box>
      </SplitPane>
    </div>
  );
}

function ExampleSplitPane2() {
  const [sizes, setSizes] = useState([50, 50]);

  return (
    <div className="docs-example-content docs-example-content--gridra-split-pane">
      <SplitPane
        orientation="vertical"
        sizes={sizes}
        onSizesChange={setSizes}
      >
        <Box padding="sm" surface="input">
          Top
        </Box>
        <Box padding="sm" surface="input">
          Bottom
        </Box>
      </SplitPane>
    </div>
  );
}

function ExampleSplitPane3() {
  const [sizes, setSizes] = useState([30, 40, 30]);

  return (
    <div className="docs-example-content docs-example-content--gridra-split-pane">
      <SplitPane sizes={sizes} onSizesChange={setSizes}>
        <Box padding="sm" surface="input">
          Pane A
        </Box>
        <Box padding="sm" surface="input">
          Pane B
        </Box>
        <Box padding="sm" surface="input">
          Pane C
        </Box>
      </SplitPane>
    </div>
  );
}

function ExampleStack1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack
        direction="horizontal"
        wrap
        align="center"
        gap="sm"
        rowGap="md"
      >
        <Badge>One</Badge>
        <Badge>Two</Badge>
      </Stack>
    </div>
  );
}

function ExampleStack2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack
        direction="horizontal"
        inline
        align="center"
        gap="sm"
        separator="/"
      >
        <span>First</span>
        <span>Second</span>
      </Stack>
    </div>
  );
}

function ExampleStack3() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack
        direction="horizontal"
        inline
        align="center"
        gap="sm"
        fullWidth
      >
        <span>Label</span>
        <StackItem grow />
        <Badge>Action</Badge>
      </Stack>
    </div>
  );
}

function ExampleStack4() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack gap="sm" padding="sm" surface="raised" border="default">
        <Badge size="sm">One</Badge>
        <Badge size="sm">Two</Badge>
      </Stack>
    </div>
  );
}

function ExampleStack5() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack
        direction="horizontal"
        gap="md"
        justify="between"
        padding="sm"
        surface="input"
      >
        <Badge size="sm">Left</Badge>
        <Badge size="sm">Right</Badge>
      </Stack>
    </div>
  );
}

function ExampleStack6() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stack">
      <Stack align="center" justify="center" fullHeight>
        <Badge>Centered</Badge>
      </Stack>
    </div>
  );
}

function ExampleStat1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-stat">
      <Stack direction="horizontal" wrap gap="lg">
        <Stat label="Nodes" value="128" description="+12 since last run" />
        <Stat label="Selected" value="4" tone="accent" />
        <Stat label="Queued" value="7" tone="info" />
        <Stat label="Passed" value="121" tone="success" />
        <Stat label="Stale" value="3" tone="warning" />
        <Stat label="Failed" value="1" tone="danger" />
      </Stack>
    </div>
  );
}

function ExampleSwitch1() {
  const [checked, setChecked] = useState(true);

  return (
    <div className="docs-example-content docs-example-content--gridra-switch">
      <Switch
        checked={checked}
        onCheckedChange={setChecked}
        description="Shows live editor state"
        label="Preview"
        size="lg"
      />
    </div>
  );
}

function ExampleTabs1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-tabs">
      <Tabs
        items={[
          {
            id: "general",
            label: "General",
            content: <Box padding="md">General settings</Box>,
          },
          {
            id: "account",
            label: "Account",
            content: <Box padding="md">Account settings</Box>,
          },
          {
            id: "security",
            label: "Security",
            content: <Box padding="md">Security settings</Box>,
          },
        ]}
      />
    </div>
  );
}

function ExampleTabs2() {
  const items = tabItems;
  const [tab, setTab] = useState("general");

  return (
    <div className="docs-example-content docs-example-content--gridra-tabs">
      <Tabs
        items={items}
        value={tab}
        onValueChange={(next) => setTab(next)}
      />
    </div>
  );
}

function ExampleTabs3() {
  const items = tabItems;

  return (
    <div className="docs-example-content docs-example-content--gridra-tabs">
      <Tabs items={items} activationMode="manual" variant="boxed" />
    </div>
  );
}

function ExampleTextarea1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-textarea">
      <Textarea aria-label="Notes" defaultValue="Small note" size="sm" />
      <Textarea aria-label="Notes" defaultValue="Default note" />
      <Textarea aria-label="Notes" defaultValue="Large note" size="lg" />
    </div>
  );
}

function ExampleToast1() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="basic" />
      </CueProvider>
    </div>
  );
}

function ExampleToast2() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="duration" />
      </CueProvider>
    </div>
  );
}

function ExampleToast3() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="queue" />
      </CueProvider>
    </div>
  );
}

function ExampleToast4() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme} toastPosition="top">
        <ExampleToastAction variant="top" />
      </CueProvider>
    </div>
  );
}

function ExampleToast5() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="tones" />
      </CueProvider>
    </div>
  );
}

function ExampleToast6() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="immediate" />
      </CueProvider>
    </div>
  );
}

function ExampleToast7() {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-toast">
      <CueProvider theme={theme}>
        <ExampleToastAction variant="infinity" />
      </CueProvider>
    </div>
  );
}

function ExampleCueFrame({ children }: { children: ReactNode }) {
  const theme = useContext(ExampleThemeContext);

  return (
    <div className="docs-example-content docs-example-content--gridra-use-dialogs">
      <CueProvider theme={theme}>{children}</CueProvider>
    </div>
  );
}

function ExampleConfirmBasic() {
  const dialogs = useDialogs();
  const [answer, setAnswer] = useState("");

  const publish = async () => {
    const ok = await dialogs.confirm({
      title: "Publish the page?",
      description: "Anyone with the link can read it.",
    });
    setAnswer(ok ? "Published" : "Canceled");
  };

  return (
    <>
      <Button onClick={publish}>Publish page</Button>
      <output>{answer}</output>
    </>
  );
}

function ExampleConfirmDestructive() {
  const dialogs = useDialogs();
  const toast = useToast();

  const remove = async () => {
    const ok = await dialogs.confirm({
      title: "Delete project?",
      description: "This cannot be undone.",
      confirmLabel: "Delete",
      cancelLabel: "Keep project",
      destructive: true,
    });
    if (ok) toast.show("Project deleted", { tone: "success" });
  };

  return <Button onClick={remove}>Delete project</Button>;
}

function ExampleConfirmQueue() {
  const dialogs = useDialogs();
  const [saved, setSaved] = useState("");

  const closeAll = async () => {
    const files = ["notes.md", "todo.md"];
    const answers = await Promise.all(
      files.map((file) => dialogs.confirm({ title: `Save ${file}?` })),
    );
    setSaved(`Saved: ${answers.filter(Boolean).length}`);
  };

  return (
    <>
      <Button onClick={closeAll}>Close all files</Button>
      <output>{saved}</output>
    </>
  );
}

const japaneseCueLabels: LabelsProviderProps["labels"] = {
  cue: { closeToast: "通知を閉じる", confirm: "はい", cancel: "キャンセル" },
};

function ExampleConfirmDeleteFile() {
  const dialogs = useDialogs();

  return (
    <Button onClick={() => void dialogs.confirm({ title: "削除しますか？" })}>
      ファイルを削除
    </Button>
  );
}

function ExampleConfirmJapanese() {
  return (
    <LabelsProvider labels={japaneseCueLabels}>
      <ExampleCueFrame>
        <ExampleConfirmDeleteFile />
      </ExampleCueFrame>
    </LabelsProvider>
  );
}

function ExampleHeadlessConfirm({
  dialog,
  onSettle,
}: {
  dialog: QueuedDialog;
  onSettle: (id: string, confirmed: boolean) => void;
}) {
  const layer = useDialog({
    id: dialog.id,
    open: true,
    onOpenChange: () => onSettle(dialog.id, false),
    closeOnOutsidePress: false,
  });

  return (
    <div {...layer.getContentProps({ role: "alertdialog" })}>
      <h2 id={layer.titleId}>{dialog.options.title}</h2>
      <button {...layer.getCloseProps()}>No</button>
      <button type="button" onClick={() => onSettle(dialog.id, true)}>
        Yes
      </button>
    </div>
  );
}

function ExampleHeadlessDialogQueue() {
  const queue = useDialogQueue();
  const [answer, setAnswer] = useState("");

  const ask = async () => {
    const ok = await queue.confirm({ title: "Archive this item?" });
    setAnswer(ok ? "Archived" : "Kept");
  };

  return (
    <section>
      <button type="button" onClick={ask}>Ask to archive</button>
      <output>{answer}</output>
      {queue.currentDialogs.map((dialog) => (
        <ExampleHeadlessConfirm key={dialog.id} dialog={dialog} onSettle={queue.settle} />
      ))}
    </section>
  );
}

function ExampleToolbar1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-toolbar">
      <Toolbar
        items={[
          { id: "select", label: "Select", pressed: true },
          { id: "pan", label: "Pan" },
        ]}
      />
    </div>
  );
}

function ExampleTooltip1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-tooltip">
      <Tooltip content="Helpful hint" side="top">
        <Button size="sm">Hover me</Button>
      </Tooltip>
    </div>
  );
}

function ExampleTooltip2() {
  return (
    <div className="docs-example-content docs-example-content--gridra-tooltip">
      <Tooltip
        content="Longer text with width control."
        side="right"
        size="lg"
        style={{ maxWidth: 280 }}
      >
        <IconButton label="Info">i</IconButton>
      </Tooltip>
    </div>
  );
}

function ExampleTreeView1() {
  return (
    <div className="docs-example-content docs-example-content--gridra-tree-view">
      <TreeView
        items={[
          {
            id: "src",
            label: "src",
            children: [
              {
                id: "components",
                label: "components",
                children: [{ id: "button", label: "Button.tsx" }],
              },
              { id: "index", label: "index.ts" },
            ],
          },
          {
            id: "public",
            label: "public",
            children: [{ id: "favicon", label: "favicon.ico" }],
          },
        ]}
      />
    </div>
  );
}

function ExampleTreeView2() {
  const items = treeItems;
  const [expanded, setExpanded] = useState<string[]>([]);

  return (
    <div className="docs-example-content docs-example-content--gridra-tree-view">
      <TreeView
        items={items}
        expandedIds={expanded}
        onExpandedIdsChange={setExpanded}
      />
    </div>
  );
}

function ExampleTreeView3() {
  const items = treeItems;

  return (
    <div className="docs-example-content docs-example-content--gridra-tree-view">
      <TreeView
        items={items}
        renderItem={(item, state) => (
          <Stack direction="horizontal" inline gap="sm" align="center">
            <span>{item.label}</span>
            {state.hasChildren ? (
              <Badge size="sm">Group</Badge>
            ) : null}
          </Stack>
        )}
      />
    </div>
  );
}

function ExampleTreeView4() {
  const items = treeItems;

  return (
    <div className="docs-example-content docs-example-content--gridra-tree-view">
      <TreeView
        items={items}
        renderItem={(item, state) => (
          <Stack direction="horizontal" inline align="center" gap="xs">
            {!state.hasChildren ? <span>-</span> : null}
            <span>{item.label}</span>
          </Stack>
        )}
      />
    </div>
  );
}

function ExampleUseCanvas1() {
  const [state, setState] = useState<
    CanvasData<CanvasNodeData & { label: string }>
  >({
    nodes: [
      {
        id: "source",
        label: "Source",
        cell: { column: 1, row: 1, columnSpan: 2 },
      },
      {
        id: "target",
        label: "Target",
        cell: { column: 4, row: 2, columnSpan: 2 },
      },
    ],
    connections: [],
    selectedIds: ["source"],
    selectedConnections: [],
  });
  const canvas = useCanvas({ state, onStateChange: setState });

  return (
    <div className="docs-example-content docs-example-content--use-gridra-canvas">
      <section
        {...canvas.getContainerProps({ style: { height: 300, gap: 10 } })}
      >
        {canvas.nodes.map((node) => (
          <button key={node.id} {...canvas.getNodeProps(node.id)}>
            {node.label}
          </button>
        ))}
        <CanvasOverlay {...canvas.overlayProps} />
      </section>
    </div>
  );
}

function ExampleUseCanvasKeyboard() {
  const [state, setState] = useState<CanvasData<CanvasNodeData & { label: string }>>({
    nodes: [
      { id: "source", label: "Source", cell: { column: 1, row: 1, columnSpan: 2 } },
      { id: "target", label: "Target", cell: { column: 4, row: 2, columnSpan: 2 } },
    ], connections: [], selectedIds: ["source"], selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });
  return (
    <div className="docs-example-content docs-example-content--use-gridra-canvas">
      <section {...canvas.getContainerProps({ "aria-label": "Node editor", style: { height: 240, gap: 10, padding: 10 } })}>
          {canvas.nodes.map(node => (
            <CanvasNode
              key={node.id}
              {...canvas.getNodeProps(node.id)}
              dragHandle={<DragHandle {...canvas.getDragHandleProps(node.id)} position="top-right" />}
              resizeHandle={<ResizeHandle {...canvas.getResizeHandleProps(node.id)} />}
              connectionHandles={<>
                <ConnectionHandle position="left" kind="input" {...canvas.getConnectionHandleProps(node.id, "input")} />
                <ConnectionHandle kind="output" {...canvas.getConnectionHandleProps(node.id, "output")} />
              </>}
            >
              {node.label}
            </CanvasNode>
          ))}
          <CanvasOverlay {...canvas.overlayProps} />
        </section>
    </div>
  );
}

function ExampleUseCanvasCustomMarkup() {
  const [state, setState] = useState<CanvasData<CanvasNodeData & { label: string }>>({
    nodes: [
      { id: "source", label: "Source", cell: { column: 1, row: 1, columnSpan: 2 } },
      { id: "target", label: "Target", cell: { column: 4, row: 2, columnSpan: 2 } },
    ], connections: [], selectedIds: ["source"], selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true },
  });
  return (
    <div className="docs-example-content docs-example-content--use-gridra-canvas">
      <section {...canvas.getContainerProps({ "aria-label": "Node editor", style: { height: 200, gap: 10 } })}>
          {canvas.nodes.map(node => {
            // The wrapper is placed on the grid. The button and the handle are siblings.
            const { style, ...buttonProps } = canvas.getNodeProps(node.id);
            return (
              <div key={node.id} style={{ ...style, display: "flex", gap: 4 }}>
                <button {...buttonProps} style={{ flex: 1 }}>{node.label}</button>
                <span {...canvas.getDragHandleProps(node.id, { style: { alignSelf: "start", cursor: "grab" } })}>
                  Move
                </span>
              </div>
            );
          })}
        </section>
    </div>
  );
}

function ExampleHeadlessTabs() {
  const tabs = useTabs({
    items: [
      { id: "overview", label: "Overview", content: "Custom overview" },
      { id: "details", label: "Details", content: "Custom details" },
    ],
  });

  return (
    <article>
      <div {...tabs.getTabListProps({ "aria-label": "Custom tabs" })}>
        {tabs.items.map((item) => (
          <button key={item.id} {...tabs.getTabProps(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {tabs.selectedItem ? (
        <section {...tabs.getPanelProps(tabs.selectedItem.id)}>
          {tabs.selectedItem.content}
        </section>
      ) : null}
    </article>
  );
}

function ExampleHeadlessAccordion() {
  const accordion = useAccordion({
    collapsible: true,
    items: [
      { id: "general", label: "General", content: "Custom general content" },
      { id: "account", label: "Account", content: "Custom account content" },
    ],
  });

  return (
    <article>
      {accordion.items.map((item) => (
        <section key={item.id}>
          <h3>
            <button {...accordion.getTriggerProps(item.id)}>
              {item.label}
            </button>
          </h3>
          <div {...accordion.getPanelProps(item.id)}>{item.content}</div>
        </section>
      ))}
    </article>
  );
}

function ExampleHeadlessSelectableGrid() {
  const grid = useSelectableGrid({ items: [{ id: "A" }, { id: "B" }] });

  return (
    <div {...grid.getRootProps({ "aria-label": "Ports" })}>
      {grid.items.map((item) => (
        <button key={item.id} {...grid.getItemProps(item.id)}>
          {item.id}
        </button>
      ))}
      {grid.rows.map((row) => (
        <div key={row.key} {...grid.getRowProps(row)} />
      ))}
    </div>
  );
}

function ExampleHeadlessPagination() {
  const pagination = usePagination({
    totalItems: 100,
    defaultPageSize: 10,
  });

  return (
    <nav aria-label="Custom pages">
      <output>Page {pagination.page}</output>
      <button
        disabled={pagination.isLastPage}
        onClick={() => pagination.setPage(pagination.page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

function ExampleHeadlessStepper() {
  const stepper = useStepper({
    items: [
      { id: "first", label: "First" },
      { id: "last", label: "Last" },
    ],
    defaultValue: "last",
  });

  return (
    <nav aria-label="Custom steps">
      {stepper.steps.map((step) => (
        <button key={step.item.id} {...stepper.getStepProps(step.item.id)}>
          {step.item.label}
        </button>
      ))}
    </nav>
  );
}

function ExampleHeadlessMenu() {
  const menu = useNavMenu({
    items: [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
  });

  return (
    <nav {...menu.getRootProps()} aria-label="Custom navigation">
      {menu.items.filter(isCommand).map((item) => (
        <button key={item.id} {...menu.getItemProps(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}

function ExampleHeadlessTreeView() {
  const tree = useTreeView({
    items: [
      {
        id: "parent",
        label: "Parent",
        children: [{ id: "child", label: "Child" }],
      },
    ],
  });

  return (
    <div {...tree.getRootProps({ "aria-label": "Files" })}>
      {tree.flatItems.map((row) => (
        <div key={row.key} {...tree.getRowProps(row.item)}>
          {row.item.label}
        </div>
      ))}
    </div>
  );
}

function ExampleHeadlessSidebar() {
  const sidebar = useSidebar({ defaultOpen: true, resizable: true });

  return (
    <aside>
      <button aria-expanded={sidebar.open} onClick={sidebar.toggleOpen}>
        Toggle
      </button>
      <div hidden={!sidebar.open}>Custom sidebar content</div>
      <div
        {...sidebar.getSeparatorProps()}
        aria-label="Resize custom sidebar"
      />
    </aside>
  );
}

function ExampleHeadlessSplitPane() {
  const split = useSplitPane({ defaultSizes: [50, 50] });

  return (
    <section {...split.getContainerProps()}>
      <output>First pane {split.sizes[0]}%</output>
      <div {...split.getSeparatorProps(0)} aria-label="Custom separator" />
    </section>
  );
}

function ExampleHeadlessPopover() {
  const popover = usePopover();

  return (
    <section>
      <button {...popover.getTriggerProps()}>Open custom popover</button>
      {popover.open ? (
        <div {...popover.getContentProps()}>Custom popover content</div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessTooltip() {
  const tooltip = useTooltip({ openDelay: 0 });

  return (
    <section>
      <button {...tooltip.getTriggerProps()}>Custom help</button>
      {tooltip.open ? (
        <div {...tooltip.getContentProps()}>Custom tooltip content</div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessHoverCard() {
  const card = useHoverCard({ openDelay: 0, closeDelay: 0 });

  return (
    <section>
      <button {...card.getTriggerProps()}>Custom hover card</button>
      {card.open ? (
        <div {...card.getContentProps()} aria-label="Custom card">
          Custom card content
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessDialog() {
  const dialog = useDialog();

  return (
    <section>
      <button {...dialog.getTriggerProps()}>Open custom dialog</button>
      {dialog.open ? (
        <div {...dialog.getBackdropProps()}>
          <div {...dialog.getContentProps()}>
            <h2 id={dialog.titleId}>Custom dialog</h2>
            <button {...dialog.getCloseProps()}>Close custom dialog</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessDropdownMenu() {
  const menu = useDropdownMenu({ items: [{ id: "a", label: "Action" }] });

  return (
    <section>
      <button {...menu.getTriggerProps()}>Open custom menu</button>
      {menu.open ? (
        <div {...menu.getContentProps()}>
          <button {...menu.getItemProps("a")}>Action</button>
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessContextMenu() {
  const menu = useContextMenu({ items: [{ id: "a", label: "Action" }] });

  return (
    <section>
      <button {...menu.getTriggerProps()}>Custom context target</button>
      {menu.open ? (
        <div {...menu.getContentProps()}>
          <button {...menu.getItemProps("a")}>Action</button>
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessCommandPalette() {
  const palette = useCommandPalette({
    items: [
      { id: "one", label: "First command" },
      { id: "two", label: "Second command" },
    ],
  });

  return (
    <section>
      <button onClick={() => palette.setOpen(true)}>Open custom palette</button>
      {palette.open ? (
        <div {...palette.getContentProps()}>
          <h2 id={palette.titleId}>Custom commands</h2>
          <input
            {...palette.getInputProps({ "aria-label": "Search commands" })}
          />
          {palette.filteredCommands.map((item) => (
            <button key={item.id} {...palette.getItemProps(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessToast() {
  const toast = useToastQueue();

  return (
    <section>
      <button onClick={() => toast.show("Custom notification")}>
        Show custom toast
      </button>
      {toast.currentToast ? (
        <div key={toast.currentToast.id} {...toast.getToastProps()}>
          <output {...toast.getMessageProps()}>{toast.currentToast.message}</output>
          <button {...toast.getCloseProps()}>Dismiss</button>
        </div>
      ) : null}
    </section>
  );
}

function ExampleHeadlessField() {
  const field = useField({ hasDescription: true, required: true });

  return (
    <section>
      <label {...field.labelProps}>Custom field</label>
      <input {...field.controlBindings} />
      <p {...field.descriptionProps}>A helpful description</p>
    </section>
  );
}

function ExampleHeadlessCheckbox() {
  const control = useCheckbox({ hasDescription: true });

  return (
    <section>
      <label>
        <input {...control.inputProps} />
        Custom checkbox
      </label>
      <p {...control.descriptionProps}>Custom description</p>
    </section>
  );
}

function ExampleHeadlessRadio() {
  const control = useRadio({ hasDescription: true });

  return (
    <section>
      <label>
        <input {...control.inputProps} />
        Custom radio
      </label>
      <p {...control.descriptionProps}>Custom description</p>
    </section>
  );
}

function ExampleHeadlessSwitch() {
  const [checked, setChecked] = useState(false);

  return (
    <button {...getSwitchProps({ checked, onCheckedChange: setChecked })}>
      Custom switch
    </button>
  );
}

function ExampleHeadlessSlider() {
  const slider = useSlider({
    defaultValue: 25,
    "aria-label": "Custom slider",
  });

  return (
    <section>
      <input {...slider.inputProps} />
      <output>{slider.displayNumericValue}</output>
    </section>
  );
}

function ExampleHeadlessButton() {
  return (
    <button {...getButtonProps({ loading: true, pressed: true })}>
      Custom busy button
    </button>
  );
}

function ExampleHeadlessIconButton() {
  return (
    <button {...getIconButtonProps({ label: "Custom save" })}>
      <span aria-hidden="true">✓</span>
    </button>
  );
}

function ExampleHeadlessBreadcrumb() {
  const path = useBreadcrumb({
    items: [
      { id: "home", label: "Home", href: "#home" },
      { id: "page", label: "Current page", current: true },
    ],
  });

  return (
    <nav aria-label="Custom path">
      <ol>
        {path.visibleItems.map((entry) =>
          entry.type === "item" ? (
            <li key={entry.item.id}>
              {path.getItemState(entry.item).canNavigate ? (
                <a {...path.getItemState(entry.item).linkProps}>
                  {entry.item.label}
                </a>
              ) : (
                <span {...path.getItemState(entry.item).currentProps}>
                  {entry.item.label}
                </span>
              )}
            </li>
          ) : (
            <li key="ellipsis">…</li>
          ),
        )}
      </ol>
    </nav>
  );
}

function ExampleHeadlessInspectorPanel() {
  const [node, setNode] = useState({
    id: "one",
    label: "Node",
    cell: { column: 1, row: 1, columnSpan: 2, rowSpan: 2 },
  });
  const inspector = useInspectorPanel({
    node,
    onPatch: (patch) =>
      setNode((previous) => ({
        ...previous,
        ...patch,
        label: String(patch.label ?? previous.label),
        cell: { ...previous.cell, ...patch.cell },
      })),
  });

  return (
    <label>
      Custom node label
      <input
        value={node.label}
        onChange={(event) => inspector.changeLabel(event.target.value)}
      />
    </label>
  );
}

function ExampleHeadlessPropertiesPanel() {
  const [node, setNode] = useState({
    id: "one",
    type: "custom",
    properties: { count: 1 },
  });
  const properties = usePropertiesPanel({
    node,
    schema: { custom: [{ id: "count", label: "Count", kind: "number" }] },
    onPatch: (patch) =>
      setNode((previous) => ({
        ...previous,
        properties: {
          count:
            typeof patch.properties.count === "number"
              ? patch.properties.count
              : previous.properties.count,
        },
      })),
  });

  return (
    <label>
      Custom count
      <input
        type="number"
        value={node.properties.count}
        onChange={(event) =>
          properties.changeNumber("count", event.target.value)
        }
      />
    </label>
  );
}

function ExampleHeadlessProgress() {
  const progress = getProgress({
    value: 40,
    max: 80,
    label: "Custom progress",
  });

  return <div {...progress.rootProps}>{progress.percent}% complete</div>;
}

function ExampleHeadlessAvatar() {
  const avatar = getAvatar({ alt: "Ada Lovelace", fallback: "AL" });

  return (
    <span {...avatar.rootProps}>
      <span {...avatar.fallbackProps}>{avatar.fallbackText}</span>
    </span>
  );
}

function ExampleHeadlessMinimap() {
  const map = getMinimap({
    columns: 4,
    rows: 4,
    nodes: [{ id: "one", cell: { column: 2, row: 2, columnSpan: 2 } }],
    selectedIds: ["one"],
  });

  return (
    <svg aria-label="Custom minimap" role="img" viewBox="0 0 100 100">
      {map.nodes.map((node) => (
        <rect
          key={node.id}
          x={node.rect.left}
          y={node.rect.top}
          width={node.rect.width}
          height={node.rect.height}
          fill={node.selected ? "currentColor" : "none"}
        />
      ))}
    </svg>
  );
}

function ExampleHeadlessInput() {
  const field = useField();

  return (
    <section>
      <label {...field.labelProps}>Custom input</label>
      <input {...field.controlBindings} />
    </section>
  );
}

function ExampleHeadlessToolbar() {
  const [last, setLast] = useState("None");
  const toolbar = getToolbar({
    items: [{ id: "save", label: "Save", onSelect: () => setLast("save") }],
  });

  return (
    <section>
      <div {...toolbar.rootProps}>
        <button {...toolbar.getItemProps("save")}>Custom save</button>
      </div>
      <output>{last}</output>
    </section>
  );
}

export const examplePreviews: Record<string, Record<string, ReactNode>> = {
  "Accordion": {
    "Custom markup with headless hook": <ExampleHeadlessAccordion />,
    "Default single accordion": <ExampleAccordion1 />,
    "Multiple mode with controlled value": <ExampleAccordion2 />,
    "Collapsible single mode": <ExampleAccordion3 />,
  },
  "LabelsProvider": {
    "Japanese labels": <ExampleLabelsProvider />,
  },
  "Alert": {
    "Toast-style alert": <ExampleAlert1 />,
    "Danger toast with action": <ExampleAlert2 />,
    "All tones": <ExampleAlert3 />,
  },
  "Avatar": {
    "Image avatars": <ExampleAvatar1 />,
    "Fallback and custom size": <ExampleAvatar2 />,
  },
  "Badge": {
    "Metadata labels (formerly GridraTag)": <ExampleBadge1 />,
    "Tones": <ExampleBadge2 />,
    "Shapes": <ExampleBadge3 />,
  },
  "Breadcrumb": {
    "Basic breadcrumb": <ExampleBreadcrumb1 />,
    "With maxItems collapse": <ExampleBreadcrumb2 />,
    "Three-level trail": <ExampleBreadcrumb3 />,
  },
  "Button": {
    "Sizes": <ExampleButton1 />,
    "Variants and states": <ExampleButton2 />,
  },
  "CanvasOverlay": {
    "Explicit overlay placement": <ExampleCanvasOverlay1 />,
  },
  "Card": {
    "Summary card": <ExampleCard1 />,
  },
  "Checkbox": {
    "With label and description": <ExampleCheckbox1 />,
  },
  "CommandPalette": {
    "Basic command palette": <ExampleCommandPalette1 />,
    "Controlled with trigger": <ExampleCommandPalette2 />,
    "With trigger": <ExampleCommandPalette3 />,
  },
  "ConnectionHandle": {
    "Input and output": <ExampleConnectionHandle1 />,
  },
  "ContextMenu": {
    "Basic context menu": <ExampleContextMenu1 />,
    "With disabled item": <ExampleContextMenu2 />,
  },
  "DescriptionList": {
    "Metadata pairs": <ExampleDescriptionList1 />,
  },
  "useDialogs": {
    "Basic confirm": (
      <ExampleCueFrame>
        <ExampleConfirmBasic />
      </ExampleCueFrame>
    ),
    "Destructive confirm": (
      <ExampleCueFrame>
        <ExampleConfirmDestructive />
      </ExampleCueFrame>
    ),
    "Several confirms in a row": (
      <ExampleCueFrame>
        <ExampleConfirmQueue />
      </ExampleCueFrame>
    ),
    "Japanese labels": <ExampleConfirmJapanese />,
    "Custom markup with headless hook": <ExampleHeadlessDialogQueue />,
  },
  "Dialog": {
    "Basic trigger dialog": <ExampleDialog1 />,
    "Controlled dialog": <ExampleDialog2 />,
    "Fullscreen dialog": <ExampleDialog3 />,
    "Dialog with actions": <ExampleDialog4 />,
  },
  "Divider": {
    "Horizontal dividers": <ExampleDivider1 />,
    "Vertical divider": <ExampleDivider2 />,
  },
  "DragHandle": {
    "Default grip": <ExampleDragHandle1 />,
  },
  "DropdownMenu": {
    "Basic command menu": <ExampleDropdownMenu1 />,
    "With disabled item": <ExampleDropdownMenu2 />,
  },
  "ErrorMessage": {
    "Basic danger error": <ExampleErrorMessage1 />,
    "Warning validation": <ExampleErrorMessage2 />,
    "With alert role": <ExampleErrorMessage3 />,
    "All tones": <ExampleErrorMessage4 />,
  },
  "StatusIndicator": {
    "Basic statuses": <ExampleStatusIndicator1 />,
    "Expanding ring for syncing": <ExampleStatusIndicator2 />,
    "Dot-only": <ExampleStatusIndicator3 />,
  },
  "Field": {
    "Automatic label and state wiring": <ExampleField1 />,
    "Vertical field with description": <ExampleField2 />,
    "Horizontal field with error": <ExampleField3 />,
    "Several controls": <ExampleField4 />,
  },
  "GridLayout": {
    "Auto-fit card grid": <ExampleGridLayout1 />,
    "Fixed 2-column form": <ExampleGridLayout2 />,
    "Independent row and column gaps": <ExampleGridLayout3 />,
  },
  "HoverCard": {
    "Basic hover card": <ExampleHoverCard1 />,
    "Controlled hover card": <ExampleHoverCard2 />,
    "Sized hover card": <ExampleHoverCard3 />,
  },
  "IconButton": {
    "Icon buttons": <ExampleIconButton1 />,
  },
  "Input": {
    "Sizes": <ExampleInput1 />,
    "Invalid state": <ExampleInput2 />,
    "Labeled input": <ExampleInput3 />,
  },
  "InspectorPanel": {
    "Empty state": <ExampleInspectorPanel1 />,
    "Editing a selected node": <ExampleInspectorPanel2 />,
  },
  "Kbd": {
    "Shortcut hint": <ExampleKbd1 />,
  },
  "Label": {
    "Basic label": <ExampleLabel1 />,
  },
  "List": {
    "Simple items": <ExampleList1 />,
  },
  "NavMenu": {
    "Sidebar menu pattern": <ExampleMenu1 />,
    "Custom row content": <ExampleMenu2 />,
    "Controlled active state": <ExampleMenu3 />,
  },
  "Minimap": {
    "Minimap overview": <ExampleMinimap1 />,
  },
  "CanvasNode": {
    "Standalone": <ExampleNode1 />,
    "Hook bindings": <ExampleNode2 />,
  },
  "Pagination": {
    "Custom markup with headless hook": <ExampleHeadlessPagination />,
    "Basic uncontrolled pagination": <ExamplePagination1 />,
    "Controlled pagination": <ExamplePagination2 />,
    "Custom page size options and hidden controls": (
      <ExamplePagination3 />
    ),
  },
  "Panel": {
    "Panel with header": <ExamplePanel1 />,
  },
  "Popover": {
    "Basic popover": <ExamplePopover1 />,
    "Controlled popover": <ExamplePopover2 />,
    "Disabled popover": <ExamplePopover3 />,
  },
  "Progress": {
    "Determinate": <ExampleProgress1 />,
    "Indeterminate": <ExampleProgress2 />,
    "With tone and size": <ExampleProgress3 />,
  },
  "PropertiesPanel": {
    "Empty state": <ExamplePropertiesPanel1 />,
    "Editing properties for a transform node": (
      <ExamplePropertiesPanel2 />
    ),
  },
  "Radio": {
    "Radio group": <ExampleRadio1 />,
  },
  "ResizeHandle": {
    "Corner handle": <ExampleResizeHandle1 />,
  },
  "Select": {
    "Basic select": <ExampleSelect1 />,
  },
  "SelectableGrid": {
    "Custom markup with headless hook": <ExampleHeadlessSelectableGrid />,
    "Selectable grid": <ExampleSelectableGrid1 />,
  },
  "SelectionBox": {
    "Pixel rect": <ExampleSelectionBox1 />,
    "Grid cell": <ExampleSelectionBox2 />,
  },
  "Sidebar": {
    "Controlled left sidebar": <ExampleSidebar1 />,
    "Right resizable sidebar": <ExampleSidebar2 />,
  },
  "Skeleton": {
    "Block": <ExampleSkeleton1 />,
    "Text rows": <ExampleSkeleton2 />,
    "Circle": <ExampleSkeleton3 />,
  },
  "EmptyState": {
    "With icon and action": <ExampleEmptyState1 />,
    "Minimal": <ExampleEmptyState2 />,
  },
  "Slider": {
    "Slider with value": <ExampleSlider1 />,
  },
  "SnapGuide": {
    "Multiple guides": <ExampleSnapGuide1 />,
  },
  "Spinner": {
    "Sizes and tones": <ExampleSpinner1 />,
  },
  "SplitPane": {
    "Horizontal split": <ExampleSplitPane1 />,
    "Vertical controlled split": <ExampleSplitPane2 />,
    "Three-pane controlled split": <ExampleSplitPane3 />,
  },
  "Stack": {
    "Wrapping group (formerly Cluster)": <ExampleStack1 />,
    "Inline separators (formerly Inline)": <ExampleStack2 />,
    "Trailing action": <ExampleStack3 />,
    "Vertical stack": <ExampleStack4 />,
    "Horizontal with justify between": <ExampleStack5 />,
    "Centered alignment": <ExampleStack6 />,
  },
  "Stat": {
    "Metric row": <ExampleStat1 />,
  },
  "Switch": {
    "Switch with label": <ExampleSwitch1 />,
  },
  "Tabs": {
    "Custom markup with headless hook": <ExampleHeadlessTabs />,
    "Basic horizontal tabs": <ExampleTabs1 />,
    "Controlled tabs": <ExampleTabs2 />,
    "Boxed variant with manual activation": <ExampleTabs3 />,
  },
  "Textarea": {
    "Textarea sizes": <ExampleTextarea1 />,
  },
  "Toast": {
    "Basic toast": <ExampleToast1 />,
    "With custom duration": <ExampleToast2 />,
    "Quick burst (queued)": <ExampleToast3 />,
    "Position at top": <ExampleToast4 />,
    "Tones": <ExampleToast5 />,
    "Immediate toast": <ExampleToast6 />,
    "Stays until closed": <ExampleToast7 />,
  },
  "Toolbar": {
    "Action toolbar": <ExampleToolbar1 />,
  },
  "Tooltip": {
    "Basic tooltip": <ExampleTooltip1 />,
    "Custom width": <ExampleTooltip2 />,
  },
  "TreeView": {
    "Basic nested tree": <ExampleTreeView1 />,
    "With controlled expand": <ExampleTreeView2 />,
    "Custom row content": <ExampleTreeView3 />,
    "Leaf marker prefix": <ExampleTreeView4 />,
  },
  "useCanvas": {
    "Your own container and buttons": <ExampleUseCanvas1 />,
    "Keyboard and click-to-move": <ExampleUseCanvasKeyboard />,
    "Custom markup with headless hook": <ExampleUseCanvasCustomMarkup />,
  },
};

examplePreviews["Stepper"] = {
  ...examplePreviews["Stepper"],
  "Custom markup with headless hook": <ExampleHeadlessStepper />,
};

examplePreviews["NavMenu"] = {
  ...examplePreviews["NavMenu"],
  "Custom markup with headless hook": <ExampleHeadlessMenu />,
};

examplePreviews["TreeView"] = {
  ...examplePreviews["TreeView"],
  "Custom markup with headless hook": <ExampleHeadlessTreeView />,
};

examplePreviews["Sidebar"] = {
  ...examplePreviews["Sidebar"],
  "Custom markup with headless hook": <ExampleHeadlessSidebar />,
};

examplePreviews["SplitPane"] = {
  ...examplePreviews["SplitPane"],
  "Custom markup with headless hook": <ExampleHeadlessSplitPane />,
};

examplePreviews["Popover"] = {
  ...examplePreviews["Popover"],
  "Custom markup with headless hook": <ExampleHeadlessPopover />,
};

examplePreviews["Tooltip"] = {
  ...examplePreviews["Tooltip"],
  "Custom markup with headless hook": <ExampleHeadlessTooltip />,
};

examplePreviews["HoverCard"] = {
  ...examplePreviews["HoverCard"],
  "Custom markup with headless hook": <ExampleHeadlessHoverCard />,
};

examplePreviews["Dialog"] = {
  ...examplePreviews["Dialog"],
  "Custom markup with headless hook": <ExampleHeadlessDialog />,
};

examplePreviews["DropdownMenu"] = {
  ...examplePreviews["DropdownMenu"],
  "Custom markup with headless hook": <ExampleHeadlessDropdownMenu />,
};

examplePreviews["ContextMenu"] = {
  ...examplePreviews["ContextMenu"],
  "Custom markup with headless hook": <ExampleHeadlessContextMenu />,
};

examplePreviews["CommandPalette"] = {
  ...examplePreviews["CommandPalette"],
  "Custom markup with headless hook": <ExampleHeadlessCommandPalette />,
};

examplePreviews["Toast"] = {
  ...examplePreviews["Toast"],
  "Custom markup with headless hook": <ExampleHeadlessToast />,
};

examplePreviews["Field"] = {
  ...examplePreviews["Field"],
  "Custom markup with headless hook": <ExampleHeadlessField />,
};

examplePreviews["Checkbox"] = {
  ...examplePreviews["Checkbox"],
  "Custom markup with headless hook": <ExampleHeadlessCheckbox />,
};

examplePreviews["Radio"] = {
  ...examplePreviews["Radio"],
  "Custom markup with headless hook": <ExampleHeadlessRadio />,
};

examplePreviews["Switch"] = {
  ...examplePreviews["Switch"],
  "Custom markup with headless hook": <ExampleHeadlessSwitch />,
};

examplePreviews["Slider"] = {
  ...examplePreviews["Slider"],
  "Custom markup with headless hook": <ExampleHeadlessSlider />,
};

examplePreviews["Button"] = {
  ...examplePreviews["Button"],
  "Custom markup with headless hook": <ExampleHeadlessButton />,
};

examplePreviews["IconButton"] = {
  ...examplePreviews["IconButton"],
  "Custom markup with headless hook": <ExampleHeadlessIconButton />,
};

examplePreviews["Breadcrumb"] = {
  ...examplePreviews["Breadcrumb"],
  "Custom markup with headless hook": <ExampleHeadlessBreadcrumb />,
};

examplePreviews["InspectorPanel"] = {
  ...examplePreviews["InspectorPanel"],
  "Custom markup with headless hook": <ExampleHeadlessInspectorPanel />,
};

examplePreviews["PropertiesPanel"] = {
  ...examplePreviews["PropertiesPanel"],
  "Custom markup with headless hook": <ExampleHeadlessPropertiesPanel />,
};

examplePreviews["Progress"] = {
  ...examplePreviews["Progress"],
  "Custom markup with headless hook": <ExampleHeadlessProgress />,
};

examplePreviews["Avatar"] = {
  ...examplePreviews["Avatar"],
  "Custom markup with headless hook": <ExampleHeadlessAvatar />,
};

examplePreviews["Minimap"] = {
  ...examplePreviews["Minimap"],
  "Custom markup with headless hook": <ExampleHeadlessMinimap />,
};

examplePreviews["Input"] = {
  ...examplePreviews["Input"],
  "Custom markup with headless hook": <ExampleHeadlessInput />,
};

examplePreviews["Toolbar"] = {
  ...examplePreviews["Toolbar"],
  "Custom markup with headless hook": <ExampleHeadlessToolbar />,
};
