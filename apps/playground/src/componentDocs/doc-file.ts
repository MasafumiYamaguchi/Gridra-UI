// 1つのファイルで複数の部品を説明しているものは、部品名からファイル名を作れない。
const sharedDocFiles: Record<string, string> = {
  Skeleton: "skeleton-empty",
  EmptyState: "skeleton-empty",
  ErrorMessage: "error-status",
  StatusIndicator: "error-status",
};

/** 部品名から、data/components にある説明ファイルの名前（拡張子なし）を返す。 */
export function getDocFile(name: string): string {
  return sharedDocFiles[name]
    ?? name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}
