import { Spinner } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const spinnerDoc: ComponentDoc = {
    category: "Display",
    name: "Spinner",
    summary: "Small loading indicator.",
    description:
      "Spinner renders an animated spinning indicator. It supports preset and custom sizes, tone variants, and animation speeds. The label prop sets the accessible name via aria-label.",
    importExample: 'import { Spinner } from "@gridra-ui/react";',
    props: [
      { name: "label", type: "string", default: '"Loading"', description: "Accessible status name (aria-label). The default comes from LabelsProvider (spinner.loading)." },
      { name: "size", type: "\"sm\" | \"md\" | \"lg\" | number | string", default: "\"md\"", description: "Preset size or custom CSS size value." },
      { name: "tone", type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"', default: '"neutral"', description: "Color tone of the spinner track." },
      { name: "speed", type: "\"slow\" | \"normal\" | \"fast\"", default: "\"normal\"", description: "Animation duration." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: [
      "label",
      "size: sm | md | lg | number | string",
      "tone: neutral | accent | info | success | warning | danger",
      "speed: slow | normal | fast",
      "HTML span attributes"
    ],
    features: [
      "Sets role status.",
      "Uses label as the accessible status name.",
      "Supports preset and custom CSS sizes.",
      "Supports six tones and animation speed changes."
    ],
    examples: [
      {
        title: "Sizes and tones",
        code: `<Spinner label="Loading small" size="sm" />
<Spinner label="Loading" />
<Spinner label="Loading large" size="lg" speed="slow" tone="accent" />
<Spinner label="Syncing" tone="info" />
<Spinner label="Saving" tone="success" />
<Spinner label="Retrying" tone="warning" />
<Spinner label="Removing" tone="danger" />`
      }
    ],
    preview: (
      <div className="docs-inline-preview">
        <Spinner label="Loading small" size="sm" />
        <Spinner label="Loading" />
        <Spinner label="Loading large" size="lg" speed="slow" tone="accent" />
        <Spinner label="Syncing" tone="info" />
        <Spinner label="Saving" tone="success" />
        <Spinner label="Retrying" tone="warning" />
        <Spinner label="Removing" tone="danger" />
        <Spinner label="Loading custom" size={32} speed="fast" />
      </div>
    )
  };
