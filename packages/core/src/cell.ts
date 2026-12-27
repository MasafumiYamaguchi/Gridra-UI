/** グリッド上の場所。columnとrowは1始まりで、columnSpanとrowSpanを省略すると1になる。 */
export interface Cell {
  column: number;
  row: number;
  columnSpan?: number;
  rowSpan?: number;
}
