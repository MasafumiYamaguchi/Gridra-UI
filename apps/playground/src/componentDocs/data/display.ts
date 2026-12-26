import type { ComponentDoc } from "../types";
import { avatarDoc } from "./components/avatar";
import { cardDoc } from "./components/card";
import { descriptionListDoc } from "./components/description-list";
import { dividerDoc } from "./components/divider";
import { kbdDoc } from "./components/kbd";
import { listDoc } from "./components/list";
import { spinnerDoc } from "./components/spinner";
import { statDoc } from "./components/stat";
import { timelineDoc } from "./components/timeline";

export const displayDocs: ComponentDoc[] = [
  cardDoc,
  listDoc,
  descriptionListDoc,
  statDoc,
  timelineDoc,
  kbdDoc,
  avatarDoc,
  spinnerDoc,
  dividerDoc,
];
