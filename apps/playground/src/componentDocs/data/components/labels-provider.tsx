import { LabelsProvider, Spinner } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const labelsProviderDoc: ComponentDoc = {
  category: "Controls",
  name: "LabelsProvider",
  summary: "Translate built-in text once for a whole app.",
  description:
    "LabelsProvider supplies the visible and screen reader text that components would otherwise render in English. Set only the keys you want to change. Nested providers merge over the outer one key by key, and undefined values are ignored. A component's own prop (such as aria-label, closeLabel, title, empty, placeholder, or label) wins over its labels prop, which wins over the nearest provider, then outer providers, then English. It renders no element, and content shown in a portal receives it too. Define the labels object outside the component, or memoize it.",
  importExample: 'import { LabelsProvider } from "@gridra-ui/react";',
  props: [
    {
      name: "labels",
      type: "{ [component]?: Partial<Labels[component]> }",
      required: true,
      description:
        "Keys: breadcrumb, canvas, commandPalette, cue, dialog, inspectorPanel, navMenu, pagination, propertiesPanel, selectableGrid, sidebarToggle, spinner, stepper.",
    },
    { name: "children", type: "ReactNode", description: "Content that uses these labels." },
  ],
  options: ["labels", "children"],
  features: [
    "One place to translate dialogs, pagination, spinners, and more.",
    "Per-key merge across nested providers.",
    "Without a provider, components keep their English text.",
    "For toasts and confirm dialogs (cue), wrap CueProvider with LabelsProvider.",
    "canvas is read by useCanvas from @gridra-ui/react, not by the headless hook.",
  ],
  examples: [
    {
      title: "Japanese labels",
      code: `import {
  Button,
  Dialog,
  Label,
  LabelsProvider,
  Pagination,
  Spinner,
  Stack,
  type LabelsProviderProps,
} from "@gridra-ui/react";

const labels: LabelsProviderProps["labels"] = {
  dialog: { close: "ダイアログを閉じる" },
  pagination: {
    navigation: "ページ送り",
    firstPage: "最初のページ",
    previousPage: "前のページ",
    nextPage: "次のページ",
    lastPage: "最後のページ",
    page: (page) => \`\${page}ページ\`,
    pageSize: "1ページの件数",
    pageSizeOption: (size) => \`\${size}件ずつ\`,
    summary: (start, end, total) => \`\${total}件中 \${start}〜\${end}件\`,
    empty: "項目がありません",
  },
  spinner: { loading: "読み込み中" },
};

export default function Example() {
  return (
    <LabelsProvider labels={labels}>
      <Stack gap="sm">
        <Dialog title="設定" trigger={<Button>設定を開く</Button>}>
          <Label>表示の設定を変更します。</Label>
        </Dialog>
        <Pagination totalItems={42} defaultPageSize={10} size="sm" />
        <Spinner size="sm" />
      </Stack>
    </LabelsProvider>
  );
}`,
    },
  ],
  preview: (
    <LabelsProvider labels={{ spinner: { loading: "読み込み中" } }}>
      <Spinner />
    </LabelsProvider>
  ),
};
