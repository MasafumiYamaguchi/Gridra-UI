import { PNG } from "pngjs";

// 同じ端末で 2 回撮って比べるため、一般的な値（threshold 0.1〜0.2 など）より厳しくする。
// Playwright の比較は、輪郭の画素の差を無視し、画面全体のわずかな色の変化も 0 画素と数えるので使わない。

/** 色が 2 段階以上（0〜255 のうち）違う画素を、1 枚につき何画素まで揺らぎとみなすか。
 *  測定では揺らぎは最大 1 画素、ボタン 1 つの角を 1px 丸めた変化は 4 画素だった。 */
export const maxChangedPixels = 2;

/** 色が 1 段階だけ違う画素を、1 枚につき何画素まで揺らぎとみなすか。測定では最大 10 画素だった。 */
export const maxFaintPixels = 20;

export interface Comparison {
  different: boolean;
  summary: string;
  /** 違う画素を赤で示した画像。大きさが違うときは作らない。 */
  image?: Buffer;
}

export function compare(expected: Buffer, actual: Buffer): Comparison {
  if (expected.equals(actual)) return { different: false, summary: "一致" };
  const before = PNG.sync.read(expected);
  const after = PNG.sync.read(actual);
  if (before.width !== after.width || before.height !== after.height) {
    return { different: true, summary: `大きさが ${before.width}×${before.height} から ${after.width}×${after.height} に変わりました` };
  }

  let changed = 0;
  let faint = 0;
  const marked = new PNG({ width: after.width, height: after.height });
  for (let index = 0; index < after.data.length; index += 4) {
    let distance = 0;
    for (let channel = 0; channel < 4; channel += 1) {
      distance = Math.max(distance, Math.abs(before.data[index + channel] - after.data[index + channel]));
    }
    if (distance > 1) changed += 1;
    else if (distance === 1) faint += 1;
    for (let channel = 0; channel < 3; channel += 1) {
      marked.data[index + channel] = distance ? (channel === 0 ? 255 : 0) : after.data[index + channel] * 0.3;
    }
    marked.data[index + 3] = 255;
  }
  return {
    different: changed > maxChangedPixels || faint > maxFaintPixels,
    summary: `色が違う画素 ${changed}、1 段階だけ違う画素 ${faint}`,
    image: PNG.sync.write(marked),
  };
}
