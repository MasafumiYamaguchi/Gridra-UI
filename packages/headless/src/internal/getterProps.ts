/* prop getterの戻り値型を、Reactの属性型を展開せずに表すための型。 */

/**
 * `{ ...props, ...overrides }` の結果を表す型。
 * getterの戻り値を推論に任せると、配布する.d.tsへ@types/reactの属性一覧が展開され、
 * 別のメジャーバージョンの@types/reactを使う利用側で型エラーになる。元の属性型は名前のまま残す。
 */
export type MergeProps<TProps, TOverrides> = Omit<TProps, keyof TOverrides> & TOverrides;

/** mergeRefsが返すrefコールバック。 */
export type MergedRef<TElement> = (value: TElement | null) => (() => void) | undefined;
