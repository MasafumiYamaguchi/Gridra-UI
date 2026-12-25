# @gridra-ui/theme

CSS variables, component styles and five built-in themes for
[GRIDRA UI](https://github.com/MasafumiYamaguchi/Gridra-UI#readme).

## Installation

```bash
npm install @gridra-ui/theme
```

## Usage

Import the component styles and the themes, then set a theme class on any element.

```ts
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";
```

```html
<div class="gridra-theme-midnight">...</div>
```

The built-in themes are `dark`, `light`, `midnight`, `forest` and `ember`. To load only
the ones you use, import `dark.css`, `light.css`, `midnight.css`, `forest.css` or
`ember.css` instead of `themes.css`.

## Documentation

- [Overview and custom themes](https://github.com/MasafumiYamaguchi/Gridra-UI#readme)
  ([日本語](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/README.ja.md))
- [Migration guide](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/MIGRATION.md)

## License

MIT
