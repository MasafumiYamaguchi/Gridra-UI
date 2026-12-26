import { describe, expect, it } from "vitest";
import {
  Button,
  IconButton,
  ToolbarButton,
  Switch,
  Input,
  Checkbox,
  Radio,
  Slider,
  Textarea,
  Select,
  Avatar,
  Badge,
  StatusIndicator,
  Kbd,
  Box,
  Card,
  Label,
} from "../index";

// React 19 では関数コンポーネントにも ref が props で届くため、DOMへの到達テストだけでは
// React 18 向けの退行を検出できない。そこで実装が forwardRef であることを直接確認する。
describe("forwarded refs", () => {
  it.each([
    ["Button", Button],
    ["IconButton", IconButton],
    ["ToolbarButton", ToolbarButton],
    ["Switch", Switch],
    ["Input", Input],
    ["Checkbox", Checkbox],
    ["Radio", Radio],
    ["Slider", Slider],
    ["Textarea", Textarea],
    ["Select", Select],
    ["Avatar", Avatar],
    ["Badge", Badge],
    ["StatusIndicator", StatusIndicator],
    ["Kbd", Kbd],
    ["Box", Box],
    ["Card", Card],
    ["Label", Label],
  ])("%s is wrapped in forwardRef", (_name, Component) => {
    expect((Component as unknown as { $$typeof: symbol }).$$typeof).toBe(
      Symbol.for("react.forward_ref"),
    );
  });
});
