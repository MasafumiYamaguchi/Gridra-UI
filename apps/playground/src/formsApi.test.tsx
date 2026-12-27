import { useField } from "@gridra-ui/headless";
import { Field, Input, Slider } from "@gridra-ui/react";
import { expect, it } from "vitest";

// 型検査で確かめるため、要素は作るだけで描画しない。
it("rejects the old form prop names at compile time", () => {
  const elements = [
    // @ts-expect-error Fieldで囲む。
    <Input label="Name" />,
    // @ts-expect-error childrenを使う。
    <Field control={<Input />} label="Name" />,
    // @ts-expect-error descriptionを使う。
    <Field hint="Help" label="Name" />,
    // @ts-expect-error idは自動で結び付く。
    <Field hintId="help" label="Name" />,
    // @ts-expect-error idは自動で結び付く。
    <Field errorId="error" label="Name" />,
    // @ts-expect-error formatValueを使う。
    <Slider valueFormatter={(value: number) => value} />,
  ];

  expect(elements).toHaveLength(6);
});

// 型検査で確かめるため、呼び出さない。
function useOldFieldNames() {
  // @ts-expect-error hasDescriptionを使う。
  useField({ hasHint: true });
  // @ts-expect-error idは自動で決まる。
  useField({ hintId: "help" });
  // @ts-expect-error idは自動で決まる。
  useField({ errorId: "error" });
  const field = useField();

  return [
    // @ts-expect-error descriptionPropsを使う。
    field.hintProps,
    // @ts-expect-error descriptionIdを使う。
    field.resolvedHintId,
    // @ts-expect-error errorIdを使う。
    field.resolvedErrorId,
    // @ts-expect-error disabledを使う。
    field.resolvedDisabled,
    // @ts-expect-error requiredを使う。
    field.resolvedRequired,
    // @ts-expect-error invalidを使う。
    field.resolvedInvalid,
  ];
}

it("keeps the old hook names out of the types", () => {
  expect(useOldFieldNames).toBeTypeOf("function");
});
