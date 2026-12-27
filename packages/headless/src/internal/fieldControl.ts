/* Fieldと、その中に置いた入力欄を結び付けるための仕組み。 */
import { createContext, useCallback, useContext, useId, useMemo, useState } from "react";
import { useField, type FieldControlProps } from "../forms/useField.js";
import { getFieldControlBindings, getFieldMessageIds } from "./fieldBindings.js";
import { useClientLayoutEffect } from "./useClientLayoutEffect.js";

/** 入力欄に直接書かれた値のうち、Fieldのラベルや必須の印に影響するもの。 */
type FieldControlState = Pick<FieldControlProps, "id" | "disabled" | "required" | "aria-required">;

interface RegisteredControl extends FieldControlState {
  key: string;
}

interface FieldContextValue {
  /**
   * htmlForがない時に結び付ける入力欄のkey。nullは対象なし。
   * undefinedは、最初に描画された入力欄(firstControl)が対象のままであることを表す。
   */
  boundKey: string | null | undefined;
  firstControl: { key?: string };
  htmlFor: string | undefined;
  /** idを持たない入力欄に渡すid。 */
  generatedId: string;
  disabled: boolean;
  required: boolean;
  hasDescription: boolean;
  hasError: boolean;
  register: (key: string, state: FieldControlState) => void;
  unregister: (key: string) => void;
}

/** Layerの中身のように、外側のFieldと結び付けない場所ではnullを渡す。 */
export const FieldContext = createContext<FieldContextValue | null>(null);

function isSameState(a: FieldControlState, b: FieldControlState) {
  return (
    a.id === b.id &&
    a.disabled === b.disabled &&
    a.required === b.required &&
    a["aria-required"] === b["aria-required"]
  );
}

/** 中の入力欄を数え、結び付ける1つを決める。Field側で使う。 */
export function useFieldControls({
  htmlFor,
  hasDescription,
  hasError,
  disabled: ownDisabled,
  required,
  initialControl,
}: {
  htmlFor?: string;
  hasDescription: boolean;
  hasError: boolean;
  disabled: boolean;
  required: boolean;
  /** 直接の子に書かれた値。入力欄が登録される前の描画とサーバーのHTMLで使う。 */
  initialControl?: FieldControlState;
}) {
  const outer = useContext(FieldContext);
  const disabled = ownDisabled || Boolean(outer?.disabled);
  const generatedId = useId();
  const [controls, setControls] = useState<readonly RegisteredControl[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [firstControl] = useState<FieldContextValue["firstControl"]>(() => ({}));

  const register = useCallback((key: string, state: FieldControlState) => {
    setControls((current) => {
      const index = current.findIndex((control) => control.key === key);
      if (index === -1) return [...current, { key, ...state }];
      if (isSameState(current[index], state)) return current;

      return current.map((control) => (control.key === key ? { key, ...state } : control));
    });
  }, []);
  const unregister = useCallback((key: string) => {
    setControls((current) => current.filter((control) => control.key !== key));
  }, []);
  useClientLayoutEffect(() => setIsMounted(true), []);

  // 複数ある時に先頭を選ぶと、並べたradioの1つだけがFieldの名前で読まれてしまう。
  // 1つに決まらない時は、htmlForで指定されたものだけを対象にする。
  const only = controls.length === 1 ? controls[0] : undefined;
  const bound =
    htmlFor === undefined ? only : controls.find((control) => control.id === htmlFor);

  // Suspenseの中身がhydrateされる前にcontextを変えると、React 18はその中身を作り直す。
  // 最初の入力欄が対象のままなら、値を変えずに済むようundefinedで表す。
  let boundKey: string | null | undefined;
  if (htmlFor === undefined) {
    if (controls.length > 1) boundKey = null;
    else if (only && only.key !== firstControl.key) boundKey = only.key;
  }

  const isInitialTarget = htmlFor === undefined || initialControl?.id === htmlFor;

  const field = useField({
    controlProps: isMounted || !isInitialTarget ? bound : initialControl,
    // 数える前は、最も多い「入力欄が1つ」とみなす。サーバーのHTMLでもラベルを結び付けるため。
    hasControl: !isMounted || bound !== undefined,
    htmlFor: htmlFor ?? (!isMounted || bound ? generatedId : undefined),
    hasDescription,
    hasError,
    disabled,
    required,
  });
  const context = useMemo<FieldContextValue>(
    () => ({
      boundKey,
      firstControl,
      htmlFor,
      generatedId,
      disabled,
      required,
      hasDescription,
      hasError,
      register,
      unregister,
    }),
    [
      boundKey,
      firstControl,
      htmlFor,
      generatedId,
      disabled,
      required,
      hasDescription,
      hasError,
      register,
      unregister,
    ],
  );

  return { field, context };
}

export interface UseFieldControlOptions {
  /** required属性を持たないswitchのbutton向けに、aria-requiredで必須を伝える。 */
  usesAriaRequired?: boolean;
  /** `invalid` を受け取る入力欄か。 */
  supportsInvalid?: boolean;
  /** 入力欄が `${id}-description` の説明を自分で描画するか。 */
  hasControlDescription?: boolean;
  /** type="hidden"のように、ラベルを付ける対象にならない入力欄か。 */
  isHidden?: boolean;
}

/**
 * Fieldの中にあれば、ラベル・説明・エラー・状態を結び付けたpropsを返す。入力欄側で使う。
 *
 * Fieldの外では受け取ったpropsをそのまま返す。
 * 結び付かない入力欄にも、Fieldのdisabledだけは渡す。
 */
export function useFieldControl<TProps extends FieldControlProps>(
  props: TProps,
  {
    usesAriaRequired,
    supportsInvalid,
    hasControlDescription,
    isHidden = false,
  }: UseFieldControlOptions = {},
): TProps {
  const context = useContext(FieldContext);
  const key = useId();
  const register = isHidden ? undefined : context?.register;
  const unregister = isHidden ? undefined : context?.unregister;
  const { id, disabled, required, "aria-required": ariaRequired } = props;

  useClientLayoutEffect(() => {
    register?.(key, { id, disabled, required, "aria-required": ariaRequired });
  }, [register, key, id, disabled, required, ariaRequired]);

  // 値が変わるたびに登録を消すと、数が一瞬0になるため、消す処理は分ける。
  useClientLayoutEffect(() => () => unregister?.(key), [unregister, key]);

  if (!context) return props;

  let isBound: boolean;
  if (isHidden) {
    isBound = false;
  } else if (context.htmlFor !== undefined) {
    // 同じidを持つGRIDRA以外の入力欄が隣にあるかもしれないため、idを補って対象にはしない。
    isBound = id === context.htmlFor;
  } else {
    // サーバーでは数を確かめられない。同じidが並ばないよう、最初の1つだけを仮に結び付ける。
    context.firstControl.key ??= key;
    isBound = (context.boundKey === undefined ? context.firstControl.key : context.boundKey) === key;
  }

  if (!isBound) {
    return context.disabled && disabled === undefined ? { ...props, disabled: true } : props;
  }

  const controlId = id ?? context.generatedId;

  return {
    ...props,
    ...getFieldControlBindings({
      controlProps: props,
      controlId,
      messageId: getFieldMessageIds(controlId, context).messageId,
      disabled: context.disabled,
      required: context.required,
      hasError: context.hasError,
      usesAriaRequired,
      supportsInvalid,
      hasControlDescription,
    }),
  };
}
