import { expect, it } from "vitest";
import { resolveFloatingPosition, type Placement } from "./floating";

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

const resolve = (
  placement: Placement,
  anchorRect: DOMRect,
  [width, height]: [number, number],
  alignment: "center" | "start" = "center",
) =>
  resolveFloatingPosition({
    anchorRect,
    floatRect: rect(0, 0, width, height),
    placement,
    offset: 10,
    alignment,
    viewport: { width: 400, height: 600 },
  });

it("keeps the requested side and alignment when there is room", () => {
  expect(resolve("bottom", rect(180, 100, 40, 20), [100, 50])).toEqual({
    placement: "bottom",
    coords: { top: 130, left: 150 },
  });
  expect(resolve("bottom", rect(180, 100, 40, 20), [100, 50], "start").coords.left).toBe(180);
});

it("flips only when the requested side lacks room and the other side fits better", () => {
  expect(resolve("bottom", rect(180, 560, 40, 20), [100, 50]).placement).toBe("top");
  expect(resolve("right", rect(340, 300, 40, 20), [100, 50]).placement).toBe("left");
  // どちらにも収まらない時は、はみ出しが小さい側を選ぶ。
  expect(resolve("bottom", rect(180, 100, 40, 20), [100, 700]).placement).toBe("bottom");
  expect(resolve("top", rect(180, 100, 40, 20), [100, 700]).placement).toBe("bottom");
});

it("shifts along the anchor instead of flipping", () => {
  expect(resolve("bottom", rect(0, 100, 40, 20), [100, 50])).toEqual({
    placement: "bottom",
    coords: { top: 130, left: 0 },
  });
  expect(resolve("bottom", rect(360, 100, 40, 20), [100, 50]).coords.left).toBe(300);
  expect(resolve("right", rect(0, 0, 40, 20), [100, 80]).coords).toEqual({ top: 0, left: 50 });
});

it("stacks vertically when neither side of the anchor has room", () => {
  expect(resolve("left", rect(150, 100, 100, 20), [300, 50])).toEqual({
    placement: "bottom",
    coords: { top: 130, left: 50 },
  });
  expect(resolve("right", rect(150, 560, 100, 20), [300, 50]).placement).toBe("top");
});

it("starts at the edge when the content is wider than the screen", () => {
  expect(resolve("bottom", rect(180, 100, 40, 20), [500, 50]).coords.left).toBe(0);
});

it("leaves the screen together with an anchor that scrolled away", () => {
  expect(resolve("bottom", rect(-300, 100, 40, 20), [100, 50]).coords.left).toBe(-260);
  expect(resolve("right", rect(100, -300, 40, 20), [100, 50]).coords.top).toBe(-280);
});
