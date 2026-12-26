/* toneから、読み上げの急ぎ具合を決めるヘルパー。 */
import type { Tone } from "@gridra-ui/core";

/** warningとdangerはすぐに読み上げ、それ以外は今の読み上げが終わるのを待つ。 */
export function getToneRole(tone: Tone): "status" | "alert" {
  return tone === "warning" || tone === "danger" ? "alert" : "status";
}
