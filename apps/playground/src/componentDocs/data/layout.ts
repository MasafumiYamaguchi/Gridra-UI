import type { ComponentDoc } from "../types";
import { boxDoc } from "./components/box";
import { gridLayoutDoc } from "./components/grid-layout";
import { sidebarDoc } from "./components/sidebar";
import { splitPaneDoc } from "./components/split-pane";
import { stackDoc } from "./components/stack";

export const layoutDocs: ComponentDoc[] = [
  boxDoc,
  stackDoc,
  sidebarDoc,
  splitPaneDoc,
  gridLayoutDoc,
];
