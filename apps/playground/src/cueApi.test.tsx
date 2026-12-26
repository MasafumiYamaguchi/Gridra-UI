import { useToast, CueProvider } from "@gridra-ui/react";
import { expect, it } from "vitest";

function Old() {
  const { show } = useToast();
  // @ts-expect-error toneを使う。
  show("Saved", { role: "alert" });
  // @ts-expect-error idは廃止。
  show("Saved", { id: "saved" });

  return null;
}

// 型検査で確かめるため、要素は作るだけで描画しない。
it("rejects the old Cue prop names at compile time", () => {
  const elements = [
    // @ts-expect-error toastPositionを使う。
    <CueProvider position="top">
      <Old />
    </CueProvider>,
  ];

  expect(elements).toHaveLength(1);
});
