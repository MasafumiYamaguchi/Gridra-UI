import { Avatar, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

const avatarImageUrl = "https://i.pravatar.cc/96?img=12";

export const avatarDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getAvatar from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Display",
  name: "Avatar",
  summary: "Image or fallback avatar for people, agents, or entities.",
  description:
    "Avatar renders an image when src is provided, otherwise falls back to initials or the first two characters of alt. It supports preset sizes, custom pixel/string sizes, and three shape variants.",
  importExample: 'import { Avatar } from "@gridra-ui/react";',
  props: [
    { name: "src", type: "string", description: "Image URL." },
    {
      name: "alt",
      type: "string",
      default: '""',
      description: "Image alt text. Used as fallback text source.",
    },
    {
      name: "fallback",
      type: "string",
      description: "Fallback text when src is absent. Overrides alt slice.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg" | number | string',
      default: '"md"',
      description: "Preset size or custom CSS size value.",
    },
    {
      name: "shape",
      type: '"square" | "rounded" | "circle"',
      default: '"square"',
      description: "Border radius shape.",
    },
    {
      name: "monochrome",
      type: "boolean",
      default: "false",
      description: "Apply grayscale filter to the image.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "src",
    "alt",
    "fallback",
    "size: sm | md | lg | number | string",
    "shape: square | rounded | circle",
    "monochrome",
    "HTML span attributes",
  ],
  features: [
    "Renders an image when src exists.",
    "Falls back to initials or the first two alt characters.",
    "Supports preset and custom CSS sizes.",
    "Can render square, softly rounded, or circular shapes.",
    "Can apply monochrome image treatment.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getAvatar } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const avatar=getAvatar({alt:"Ada Lovelace",fallback:"AL"});\n  return <span {...avatar.rootProps}><span {...avatar.fallbackProps}>{avatar.fallbackText}</span></span>;\n}',
    },
    ...([
      {
        title: "Image avatars",
        code: `<Avatar alt="User" shape="square" size="sm" src={avatarImageUrl} />
<Avatar alt="User" shape="rounded" size="md" src={avatarImageUrl} />
<Avatar alt="User" shape="circle" size="lg" src={avatarImageUrl} />`,
      },
      {
        title: "Fallback and custom size",
        code: `<Avatar fallback="UI" shape="circle" size={34} />
<Avatar alt="User" monochrome shape="circle" size="lg" src={avatarImageUrl} />`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <Stack direction="horizontal" inline align="center" gap="sm">
        <Avatar
          alt="Demo"
          shape="square"
          size="sm"
          src={avatarImageUrl}
        />
        <Avatar
          alt="Demo"
          shape="rounded"
          size="md"
          src={avatarImageUrl}
        />
        <Avatar
          alt="Demo"
          shape="circle"
          size="lg"
          src={avatarImageUrl}
        />
      </Stack>
      <Stack direction="horizontal" inline align="center" gap="sm">
        <Avatar
          alt="Demo"
          monochrome
          shape="circle"
          size="md"
          src={avatarImageUrl}
        />
        <Avatar fallback="FB" shape="square" size="md" />
      </Stack>
    </Stack>
  ),
};
