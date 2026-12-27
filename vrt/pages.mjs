// ドキュメントのページ名を、ソースを実行せずに読み取る。
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const dataDir = "apps/playground/src/componentDocs/data/components";

/** name と category を両方持つオブジェクトをコンポーネントのページとみなす。 */
export function collectPageNames(repoRoot) {
  const dir = join(repoRoot, dataDir);
  const names = [];
  for (const file of readdirSync(dir).filter((entry) => entry.endsWith(".tsx")).sort()) {
    const source = ts.createSourceFile(file, readFileSync(join(dir, file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const values = new Map();
        for (const property of node.properties) {
          if (ts.isPropertyAssignment(property) && ts.isStringLiteralLike(property.initializer)) {
            values.set(property.name.getText(source), property.initializer.text);
          }
        }
        if (values.has("name") && values.has("category")) names.push(values.get("name"));
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  if (names.length === 0) throw new Error(`ページ名が見つかりません: ${dir}`);
  return names.sort();
}
