import { useId, useState } from "react";
import { SidebarToggle } from "@gridra-ui/react";

export function SidebarToggleExample() {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  return <div className="docs-example-content">
    <SidebarToggle open={open} onOpenChange={setOpen} aria-controls={contentId} />
    <div id={contentId} hidden={!open}>Navigation content</div>
    <SidebarToggle disabled aria-label="Unavailable navigation" />
  </div>;
}
