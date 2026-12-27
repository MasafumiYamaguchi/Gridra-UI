import { useState } from "react";
import { Button } from "@gridra-ui/react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      className="docs-copy-button"
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      size="sm"
      variant="ghost"
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}
