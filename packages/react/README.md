# @gridra-ui/react

React components for building dense, panel-based interfaces with
[GRIDRA UI](https://github.com/MasafumiYamaguchi/Gridra-UI#readme).

## Installation

```bash
npm install @gridra-ui/react @gridra-ui/theme
```

React and React DOM 18.2 or later are required.

## Usage

Import the theme CSS once, then use components without a provider or root wrapper.
CSS imports require a bundler such as Vite.

```tsx
import { GridraButton, GridraDialog } from "@gridra-ui/react";
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";

export default function App() {
  return (
    <div className="gridra-theme-midnight">
      <GridraDialog title="Settings" content="Dialog content">
        <GridraButton>Open settings</GridraButton>
      </GridraDialog>
    </div>
  );
}
```

## Documentation

- [Overview and component guide](https://github.com/MasafumiYamaguchi/Gridra-UI#readme)
  ([日本語](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/README.ja.md))
- [Migration guide](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/MIGRATION.md)

## License

MIT
