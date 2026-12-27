export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** 見出しの段階を指定しないときは、文書の目次に現れないdivにする。 */
export function getHeadingTag(level: HeadingLevel | undefined) {
  return level ? (`h${level}` as const) : "div";
}
