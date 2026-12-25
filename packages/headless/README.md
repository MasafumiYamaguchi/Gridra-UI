# @gridra-ui/headless

Unstyled React hooks behind
[GRIDRA UI](https://github.com/MasafumiYamaguchi/Gridra-UI#readme): state, keyboard and
pointer interaction, focus management and ARIA attributes for your own markup and CSS.

## Installation

```bash
npm install @gridra-ui/headless
```

React 18.2 or later is required. The styled components are in
[`@gridra-ui/react`](https://www.npmjs.com/package/@gridra-ui/react).

## Usage

Each hook returns prop getters. Pass your own props and refs to a getter to combine
them with the behavior of the hook.

```tsx
import { createPortal } from "react-dom";
import { useGridraDialog } from "@gridra-ui/headless";

export function SettingsDialog() {
  const dialog = useGridraDialog();

  return (
    <>
      <button {...dialog.getTriggerProps()}>Open settings</button>
      {dialog.currentOpen && dialog.portalMounted
        ? createPortal(
            <div {...dialog.getBackdropProps({ className: "backdrop" })}>
              <div {...dialog.getDialogProps({ className: "dialog" })}>
                <h2 id={dialog.titleId}>Settings</h2>
                <button {...dialog.getCloseProps()}>Close</button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
```

## Documentation

- [Hook API and coverage](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/HEADLESS.md)
- [Migration guide](https://github.com/MasafumiYamaguchi/Gridra-UI/blob/main/MIGRATION.md)

## License

MIT
