import { Button, Progress, Stack } from "@gridra-ui/react";
import { useState } from "react";
import type { ComponentDoc } from "../../types";

function ProgressPreview() {
  const [value, setValue] = useState(0);

  return (
    <Stack fullWidth gap="sm" minWidthZero>
      <Stack gap="xs">
        <Progress value={value} label={`${value}%`} />
        <Button
          onClick={() => setValue((v) => Math.min(v + 10, 100))}
          size="sm"
          variant="ghost"
        >
          +10%
        </Button>
      </Stack>
      <Progress label="Indeterminate" />
      <Progress tone="success" value={75} />
      <Progress size="sm" tone="warning" value={45} />
      <Progress size="lg" tone="danger" value={90} />
    </Stack>
  );
}

export const progressDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getProgress from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Feedback",
  name: "Progress",
  summary:
    "Linear progress bar with determinate and indeterminate modes, multiple sizes and tones.",
  description:
    "Progress renders a linear progress indicator that supports both determinate (value-based) and indeterminate (ongoing) states. It is a read-only display component — no interaction events or controlled/uncontrolled state management. For circular loading spinners use Spinner.",
  importExample: 'import { Progress } from "@gridra-ui/react";',
  props: [
    {
      default: "undefined",
      description:
        "Progress value between 0 and max. Omit for indeterminate mode.",
      name: "value",
      type: "number",
    },
    {
      default: "100",
      description:
        "Maximum value. Used to normalize the fill width and set aria-valuemax.",
      name: "max",
      type: "number",
    },
    {
      default: '"md"',
      description: "Bar thickness.",
      name: "size",
      type: '"sm" | "md" | "lg"',
    },
    {
      default: '"accent"',
      description: "Fill color variant.",
      name: "tone",
      type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
    },
    {
      description:
        "Accessible label announced by screen readers. Sets aria-label on the progressbar.",
      name: "label",
      type: "string",
    },
  ],
  options: [
    "sizes: sm | md | lg",
    "tones: neutral | accent | info | success | warning | danger",
    "indeterminate mode when value is omitted",
    "clamped to 0…max",
  ],
  features: [
    "role=progressbar with aria-valuenow, aria-valuemin, aria-valuemax.",
    "Indeterminate animation with prefers-reduced-motion fallback.",
    "Width transitions smoothly between value changes.",
    "Accepts all standard HTML div attributes (className, etc.).",
  ],
  usage:
    "Use Progress for linear loading indicators such as file uploads, form steps, or resource loading. For indeterminate circular loading use Spinner. For skeleton/placeholder loading of entire surfaces, that will be covered by a future Skeleton component.",
  avoid:
    "Avoid using Progress as a circular loading spinner. Avoid placing interactive elements inside the progress bar — it is display-only. Avoid animating value changes faster than 10-30 FPS without throttling to prevent layout thrash.",
  compositions: [
    "Progress + Button: manual progress advancement.",
    "Progress + Stack: stacked multi-step progress indicators.",
    "Progress + file upload hooks: real-time upload feedback.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getProgress } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const progress=getProgress({value:40,max:80,label:"Custom progress"});\n  return <div {...progress.rootProps}>{progress.percent}% complete</div>;\n}',
    },
    ...([
      {
        title: "Determinate",
        code: `<Progress label="Upload progress" value={65} />`,
      },
      {
        title: "Indeterminate",
        code: `<Progress label="Loading data" />`,
      },
      {
        title: "With tone and size",
        code: `<Stack fullWidth gap="sm">
  <Progress
    label="Disk usage"
    max={1024}
    size="lg"
    tone="warning"
    value={873}
  />
  {(["neutral", "accent", "info", "success", "danger"] as const).map((tone) => (
    <Progress
      key={tone}
      label={\`\${tone} progress\`}
      size="lg"
      tone={tone}
      value={65}
    />
  ))}
</Stack>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: <ProgressPreview />,
  accessibility:
    "Determinate: role=progressbar with aria-valuenow, aria-valuemin=0, aria-valuemax. Indeterminate: role=progressbar without aria-valuenow. Both modes accept aria-label via the label prop. The fill element is purely decorative (no aria role).",
};
