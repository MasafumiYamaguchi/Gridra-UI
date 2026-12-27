import { clampNumber } from "@gridra-ui/core/internal";

export function clampSize(
  value: number,
  minSize: number,
  maxSize: number,
): number {
  // 値と制約を有限な0〜100の範囲へ揃えてからclampする。
  const { min, max } = normalizeSizeConstraints(minSize, maxSize);
  const safeValue = Number.isFinite(value) ? value : min;

  return clampNumber(safeValue, min, max);
}

function normalizeSizeConstraints(
  minSize: number,
  maxSize: number,
): { min: number; max: number } {
  // minとmaxが逆でも呼び出し側が同じ範囲として扱えるよう並べ直す。
  const rawMin = Number.isFinite(minSize) ? clampNumber(minSize, 0, 100) : 0;
  const rawMax = Number.isFinite(maxSize) ? clampNumber(maxSize, 0, 100) : 100;

  return rawMin <= rawMax
    ? { min: rawMin, max: rawMax }
    : { min: rawMax, max: rawMin };
}

export function sumBeforeIndex(
  values: number[],
  indexExclusive: number,
): number {
  return values.slice(0, indexExclusive).reduce((sum, value) => sum + value, 0);
}

/** 各paneの割合を、合計100%で制約に収まる値へそろえる。 */
export function normalizeSizes(
  values: number[],
  paneCount: number,
  minSize: number,
  maxSize: number,
): number[] {
  if (paneCount !== 2) {
    return normalizePaneSizes(values, paneCount, minSize, maxSize);
  }

  // 2paneの制約は先頭だけに掛ける。両方に掛けると、「横のpaneは40%まで」のような指定ができない。
  const [first, second] = values;
  const total = first + second;
  const ratio = total > 0 && Number.isFinite(total) ? (first / total) * 100 : first;
  const size = clampSize(Number(ratio.toFixed(4)), minSize, maxSize);

  return [size, Number((100 - size).toFixed(4))];
}

function normalizePaneSizes(
  values: number[],
  paneCount: number,
  minSize: number,
  maxSize: number,
): number[] {
  // 不足分を均等値で補い、入力値の比率を保ちながら合計100%へ変換する。
  // minとmaxは合計100%と両立する限り守り、両立しない場合は合計を優先して均等に分ける。
  const base = values.slice(0, paneCount);
  while (base.length < paneCount) {
    base.push(100 / paneCount);
  }
  const total =
    base.reduce(
      (sum, value) => sum + (Number.isFinite(value) ? value : 0),
      0,
    ) || 1;
  // 均等割りの値を範囲に含めておくと、両立しない制約でも必ず合計100%の解が残る。
  const constraints = normalizeSizeConstraints(minSize, maxSize);
  const min = Math.min(constraints.min, 100 / paneCount);
  const max = Math.max(constraints.max, 100 / paneCount);
  const clamped = base.map((value) =>
    clampNumber(((Number.isFinite(value) ? value : 0) / total) * 100, min, max),
  );

  // 全体を割り直すと制約が再び破れるため、過不足は各paneに残る余裕の割合で配分する。
  const gap = 100 - clamped.reduce((sum, value) => sum + value, 0);
  const rooms = clamped.map((value) => (gap > 0 ? max - value : value - min));
  const totalRoom = rooms.reduce((sum, room) => sum + room, 0) || 1;
  const rounded = clamped.map((value, index) =>
    Number((value + (gap * rooms[index]) / totalRoom).toFixed(4)),
  );

  // 丸め誤差は制約を破らないpaneへ、なるべく後ろから戻し、CSS上の合計を常に100%にする。
  const diff = Number(
    (100 - rounded.reduce((sum, value) => sum + value, 0)).toFixed(4),
  );
  if (diff !== 0) {
    const adjusted = rounded.map((value) => Number((value + diff).toFixed(4)));
    let target = rounded.length - 1;
    for (let index = target; index >= 0; index -= 1) {
      if (adjusted[index] >= min && adjusted[index] <= max) {
        target = index;
        break;
      }
    }
    rounded[target] = adjusted[target];
  }

  return rounded;
}

export function clampSizeInPair(
  value: number,
  pairTotal: number,
  minSize: number,
  maxSize: number,
): number {
  // 相手側paneもmin/maxを満たせるよう、隣接2paneの合計から許容範囲を求める。
  const { min, max } = normalizeSizeConstraints(minSize, maxSize);
  const total = Number.isFinite(pairTotal) && pairTotal > 0 ? pairTotal : 100;
  const minBound = Math.max(min, total - max);
  const maxBound = Math.min(max, total - min);
  const lower = Math.min(minBound, maxBound);
  const upper = Math.max(minBound, maxBound);
  const safeValue = Number.isFinite(value) ? value : lower;

  return clampNumber(safeValue, lower, upper);
}
