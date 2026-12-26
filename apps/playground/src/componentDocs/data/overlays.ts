import type { ComponentDoc } from "../types";
import { commandPaletteDoc } from "./components/command-palette";
import { contextMenuDoc } from "./components/context-menu";
import { dialogDoc } from "./components/dialog";
import { dropdownMenuDoc } from "./components/dropdown-menu";
import { hoverCardDoc } from "./components/hover-card";
import { popoverDoc } from "./components/popover";
import { tooltipDoc } from "./components/tooltip";

export const overlaysDocs: ComponentDoc[] = [
  tooltipDoc,
  popoverDoc,
  dialogDoc,
  dropdownMenuDoc,
  contextMenuDoc,
  commandPaletteDoc,
  hoverCardDoc,
];
