import * as ts from "typescript";
import { expect, it } from "vitest";
import { componentDocs } from "./data";
import { getDocFile } from "./doc-file";

it("points every edit link at an existing doc file", () => {
  const missing = componentDocs
    .map((doc) => `src/componentDocs/data/components/${getDocFile(doc.name)}.tsx`)
    .filter((file) => !ts.sys.fileExists(ts.sys.resolvePath(file)));

  expect(componentDocs.length).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});
