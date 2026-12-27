import type { ComponentDoc } from "../types";
import { badgeDoc } from "./components/badge";
import { buttonDoc } from "./components/button";
import { checkboxDoc } from "./components/checkbox";
import { fieldDoc } from "./components/field";
import { iconButtonDoc } from "./components/icon-button";
import { inputDoc } from "./components/input";
import { labelDoc } from "./components/label";
import { labelsProviderDoc } from "./components/labels-provider";
import { radioDoc } from "./components/radio";
import { selectDoc } from "./components/select";
import { sliderDoc } from "./components/slider";
import { switchDoc } from "./components/switch";
import { textareaDoc } from "./components/textarea";
import { toolbarDoc } from "./components/toolbar";

export const controlsDocs: ComponentDoc[] = [
  toolbarDoc,
  buttonDoc,
  iconButtonDoc,
  fieldDoc,
  inputDoc,
  selectDoc,
  textareaDoc,
  checkboxDoc,
  radioDoc,
  switchDoc,
  sliderDoc,
  labelDoc,
  labelsProviderDoc,
  badgeDoc,
];
