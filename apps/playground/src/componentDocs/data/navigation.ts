import type { ComponentDoc } from "../types";
import { accordionDoc } from "./components/accordion";
import { breadcrumbDoc } from "./components/breadcrumb";
import { menuDoc } from "./components/nav-menu";
import { paginationDoc } from "./components/pagination";
import { stepperDoc } from "./components/stepper";
import { tabsDoc } from "./components/tabs";
import { treeViewDoc } from "./components/tree-view";

export const navigationDocs: ComponentDoc[] = [
  menuDoc,
  accordionDoc,
  breadcrumbDoc,
  treeViewDoc,
  tabsDoc,
  paginationDoc,
  stepperDoc,
];
