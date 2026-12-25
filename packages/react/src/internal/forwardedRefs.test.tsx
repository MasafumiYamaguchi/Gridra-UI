import { describe, expect, it } from "vitest";
import {
  GridraButton,
  GridraIconButton,
  GridraToolbarButton,
  GridraSwitch,
  GridraInput,
  GridraCheckbox,
  GridraRadio,
  GridraSlider,
  GridraTextarea,
  GridraSelect,
  GridraAvatar,
  GridraBadge,
  GridraStatusIndicator,
  GridraKbd,
  GridraBox,
  GridraCard,
  GridraLabel,
} from "../index";

// React 19 では関数コンポーネントにも ref が props で届くため、DOMへの到達テストだけでは
// React 18 向けの退行を検出できない。そこで実装が forwardRef であることを直接確認する。
describe("forwarded refs", () => {
  it.each([
    ["GridraButton", GridraButton],
    ["GridraIconButton", GridraIconButton],
    ["GridraToolbarButton", GridraToolbarButton],
    ["GridraSwitch", GridraSwitch],
    ["GridraInput", GridraInput],
    ["GridraCheckbox", GridraCheckbox],
    ["GridraRadio", GridraRadio],
    ["GridraSlider", GridraSlider],
    ["GridraTextarea", GridraTextarea],
    ["GridraSelect", GridraSelect],
    ["GridraAvatar", GridraAvatar],
    ["GridraBadge", GridraBadge],
    ["GridraStatusIndicator", GridraStatusIndicator],
    ["GridraKbd", GridraKbd],
    ["GridraBox", GridraBox],
    ["GridraCard", GridraCard],
    ["GridraLabel", GridraLabel],
  ])("%s is wrapped in forwardRef", (_name, Component) => {
    expect((Component as unknown as { $$typeof: symbol }).$$typeof).toBe(
      Symbol.for("react.forward_ref"),
    );
  });
});
