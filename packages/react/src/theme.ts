export const BUILT_IN_THEME_NAMES = [
  "dark",
  "light",
  "midnight",
  "forest",
  "ember",
] as const;

export type BuiltInThemeName =
  (typeof BUILT_IN_THEME_NAMES)[number];

export type ThemeName =
  | BuiltInThemeName
  | (string & Record<never, never>);
