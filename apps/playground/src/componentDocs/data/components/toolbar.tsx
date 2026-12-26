import { Toolbar } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const toolbarDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getToolbar from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Toolbar",
  summary: "Toolbar with item metadata and optional custom item rendering.",
  description:
    "Toolbar renders a role=toolbar container with a set of items. Each item is rendered as a Button by default, but a custom renderItem callback can be provided. Put the handler for an item in its onSelect.",
  importExample: 'import { Toolbar } from "@gridra-ui/react";',
  props: [
    {
      name: "items",
      type: "ToolbarItem[]",
      default: "[]",
      description: "Array of { id, label, pressed?, disabled?, onSelect? }.",
    },
    {
      name: "renderItem",
      type: "(item, context) => ReactNode",
      description: "Custom item renderer. context.key is the item id. Call item.onSelect yourself, because only the default buttons do it for you.",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "Additional toolbar content.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "items",
    "item.onSelect",
    "renderItem",
    "children",
    "HTML div attributes",
  ],
  features: ["Sets role toolbar.", "Uses Button for default items."],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getToolbar } from "@gridra-ui/headless";\nimport { useState } from "react";\n\nexport default function Example() {\n  const [last,setLast]=useState("None");\n  const toolbar=getToolbar({items:[{id:"save",label:"Save",onSelect:()=>setLast("save")}]});\n  return <section><div {...toolbar.rootProps}><button {...toolbar.getItemProps("save")}>Custom save</button></div><output>{last}</output></section>;\n}',
    },
    ...([
      {
        title: "Action toolbar",
        code: `<Toolbar
  items={[
    { id: "select", label: "Select", pressed: true },
    { id: "pan", label: "Pan" }
  ]}
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Toolbar
      items={[
        { id: "select", label: "Select", pressed: true },
        { id: "pan", label: "Pan" },
      ]}
    />
  ),
};
