import React from "react";
import { Text, Stack, corners, useColors } from "@luma/native";
import { usage } from "./Examples";

const rules = {
  ...usage,
  "Bottom navigation":
    "Place the bar inside the bottom safe area. Use short, unique destination names. Keep labels visible unless the icons are familiar. Give the separate action a verb and a target.",
  Avatar:
    "Use initials as a fallback. Use a full name for the accessible label.",
  Accordion: "Keep the heading meaningful with the answer hidden.",
  Divider:
    "Separate groups that belong on the same surface. Use a vertical line in a row.",
  "Text area":
    "Keep the label visible and show the remaining space for a limited entry.",
  Breadcrumbs:
    "Use real destinations for ancestors. Leave the current location as text.",
  Confirmation:
    "Name the consequence and match the action label to the decision.",
  Progress: "Show the exact value when the total amount of work is known.",
  "Line chart":
    "Use evenly spaced samples and compare complete periods. Slide across the line to preview a day and release to keep it selected.",
  "Bar chart":
    "Start bars at zero. Select a bar or use Previous and Next to inspect a value.",
  "Horizontal bar chart":
    "Keep category names visible beside values. Select a row to inspect its total.",
  "Stacked bar chart":
    "Keep a consistent series order in every column. Select a segment to compare its value with the daily total.",
  "Pie chart":
    "Use a small set of positive shares. Select a slice or its matching label for the exact count.",
  Typography:
    "Choose the role by meaning. Keep text scaling enabled and let long labels wrap.",
  Colors:
    "Choose a semantic name for its purpose. Test foreground and surface together in light and dark themes.",
  Spacing:
    "Start with a four-point grid. Keep related items close and separate groups with larger gaps.",
  "Border radius":
    "Use 17 points for standard surfaces. Reduce the radius for small controls and clip nested content to the parent curve.",
  Elevation:
    "Use surface color and a dark shadow together. Reserve the strongest elevation for overlays.",
  Motion:
    "Tap a track to reverse the marker. Respect reduced motion by moving to the final position immediately.",
};
type Prop = [string, string, string?];
type Guide = { description: string; props: Prop[]; code: string };
const label: Prop = ["label", "string"],
  disabled: Prop = ["disabled", "boolean", "false"],
  content: Prop = ["children", "ReactNode"],
  title: Prop = ["title", "string"];
const toggle: Prop[] = [
  label,
  ["checked", "boolean"],
  ["onChange", "(checked: boolean) => void"],
  disabled,
];
const choice: Prop[] = [
  ["options", "readonly T[]"],
  ["value", "T"],
  ["onChange", "(value: T) => void"],
];
const field: Prop[] = [
  label,
  ["value", "string"],
  ["onChange", "(value: string) => void"],
  ["error", "string", "Optional"],
];
const overlay: Prop[] = [
  title,
  ["visible", "boolean"],
  ["onClose", "() => void"],
  content,
];
const tone: Prop = ["tone", "success | info | warning | error"];
const guide = (description: string, props: Prop[], code: string): Guide => ({
  description,
  props,
  code,
});
const plot: Prop[] = [
  label,
  ["unit", "string"],
  ["data", "readonly ChartDatum[]"],
  ["selected", "number"],
  ["onSelect", "(index: number) => void"],
];
const guides: Record<keyof typeof rules, Guide> = {
  "Line chart": guide(
    "Show change over time.",
    plot,
    '<TrendChart label="Daily visits" unit="visits" data={days} selected={day} onSelect={select} />',
  ),
  "Bar chart": guide(
    "Compare daily totals.",
    [...plot, ["horizontal", "boolean", "false"]],
    '<BarChart label="Completed tasks" unit="tasks" data={days} selected={day} onSelect={select} />',
  ),
  "Horizontal bar chart": guide(
    "Compare categories with longer names.",
    [...plot, ["horizontal", "boolean", "false"]],
    '<BarChart horizontal label="Work by team" unit="tasks" data={teams} selected={index} onSelect={select} />',
  ),
  "Stacked bar chart": guide(
    "Break totals down by team.",
    [
      ...plot.filter(([key]) => key !== "data"),
      ["data", "readonly { label: string, values: readonly number[] }[]"],
      ["series", "readonly string[]"],
    ],
    '<StackedBarChart label="Tasks by day and team" unit="tasks" data={days} series={teams} selected={index} onSelect={select} />',
  ),
  "Pie chart": guide(
    "Compare each team’s share of a total.",
    plot,
    '<PieChart label="Task share by team" unit="tasks" data={teams} selected={index} onSelect={select} />',
  ),
  Avatar: guide(
    "Identify a person by their initials.",
    [
      ["name", "string"],
      ["size", "small | medium | large", "medium"],
    ],
    '<Avatar name="John Doe" />',
  ),
  Accordion: guide(
    "Reveal additional details.",
    [title, ["defaultOpen", "boolean", "false"], content],
    '<Accordion title="Delivery"><Text>Two days</Text></Accordion>',
  ),
  Divider: guide(
    "Draw a line between adjacent groups.",
    [["vertical", "boolean", "false"]],
    "<Divider vertical />",
  ),
  "Text area": guide(
    "Edit a longer note.",
    [
      ...field,
      ["maxLength", "number", "Optional"],
      ["editable", "boolean", "true"],
    ],
    '<TextArea label="Notes" value={notes} onChange={setNotes} />',
  ),
  Breadcrumbs: guide(
    "Trace the current location.",
    [
      ["items", "readonly { label: string, onPress: () => void }[]"],
      ["current", "string"],
    ],
    '<Breadcrumbs items={[{label:"Home",onPress:goHome}]} current="Notes" />',
  ),
  Confirmation: guide(
    "Confirm a consequential action.",
    [
      ...overlay,
      ["confirmLabel", "string"],
      ["onConfirm", "() => void"],
      ["destructive", "boolean", "false"],
    ],
    '<Confirmation visible={open} title="Delete draft?" confirmLabel="Delete" destructive onClose={close} onConfirm={remove}><Text>This removes the draft.</Text></Confirmation>',
  ),
  Progress: guide(
    "Show progress toward completion.",
    [label, ["value", "number (0–100)"]],
    '<Progress label="Files imported" value={60} />',
  ),
  Typography: guide(
    "Figtree roles set size, weight and line height together.",
    [["kind", "Role", "body-md"], content],
    '<Text kind="heading-md">Overview</Text>',
  ),
  Colors: guide(
    "The provider supplies the active palette.",
    [["theme", "Theme"], content],
    "const colors = useColors();\n<Text style={{ color: colors.mute }}>Draft</Text>",
  ),
  Icons: guide(
    "Pair a familiar symbol with its action.",
    [
      ["size", "number", "24"],
      ["color", "string", "currentColor"],
      ["strokeWidth", "number", "2"],
    ],
    "<Heart size={20} color={colors.brand} />",
  ),
  Spacing: guide(
    "Spacing separates related groups.",
    [["gap", "number", "12"]],
    "<Stack gap={16}>{rows}</Stack>",
  ),
  "Border radius": guide(
    "Continuous corners soften the edge of a surface.",
    [["radius", "number", "17"]],
    "<View style={corners(12)} />",
  ),
  Elevation: guide(
    "Elevation places floating content above the page.",
    [
      ["backgroundColor", "string", "Optional"],
      ["elevation", "number", "0"],
    ],
    "<View style={{ backgroundColor: colors.raised, elevation: 3 }} />",
  ),
  Motion: guide(
    "Spring presets control how quickly movement settles.",
    [
      ["initial", "number"],
      ["preset", "keyof typeof springs"],
    ],
    'const { value, move } = useSpring(0, "smooth");\nmove(1);',
  ),
  Text: guide(
    "Display a label, paragraph or metric.",
    [["kind", "Role", "body-md"], content],
    '<Text kind="metric-md">$125</Text>',
  ),
  Stack: guide(
    "Arrange children vertically.",
    [["gap", "number", "12"], content],
    "<Stack gap={8}>{rows}</Stack>",
  ),
  "List item": guide(
    "Open a destination from a full-width row.",
    [title, ["onPress", "() => void"], ["children", "ReactNode", "Optional"]],
    '<ListItem title="Notes" onPress={openNotes} />',
  ),
  Button: guide(
    "Run one action on press.",
    [
      ["children", "string"],
      ["size", "small | medium | large", "medium"],
      ["variant", "primary | secondary | quiet | destructive", "primary"],
      disabled,
      ["loading", "boolean", "false"],
      ["onPress", "() => void", "Optional"],
    ],
    "<Button loading={saving} onPress={save}>Save changes</Button>",
  ),
  Switch: guide(
    "Change a binary setting.",
    [label, ["value", "boolean"], ...toggle.slice(2)],
    '<Switch label="Daily reminder" value={enabled} onChange={setEnabled} />',
  ),
  Field: guide(
    "Edit one line of text.",
    [
      ...field,
      ["placeholder", "string", "Optional"],
      ["editable", "boolean", "true"],
      ["maxLength", "number", "Optional"],
    ],
    '<Field label="Trip name" value={name} onChange={setName} />',
  ),
  "Currency field": guide(
    "Enter a decimal amount.",
    field,
    '<CurrencyField label="Amount (USD)" value={amount} onChange={setAmount} />',
  ),
  "Bottom navigation": guide(
    "Switch between three or four destinations. The optional action runs without changing the selected tab.",
    [
      ...choice,
      [
        "renderIcon",
        "(option: T, color: string, selected: boolean) => ReactNode",
      ],
      ["variant", "labeled | icon-only", "labeled"],
      [
        "action",
        "{ label: string, renderIcon: (color: string) => ReactNode, onPress: () => void }",
        "Optional",
      ],
    ],
    `import { BottomNavigation } from "@luma/native";
import { House, Search, UserRound, Plus } from "lucide-react-native";

const icons = { Home: House, Search, Profile: UserRound };
<BottomNavigation
  options={["Home", "Search", "Profile"]}
  value={page}
  onChange={setPage}
  renderIcon={(name, color, selected) => {
    const Icon = icons[name];
    return <Icon size={22} color={color} strokeWidth={selected ? 2.5 : 1.75} />;
  }}
  action={{
    label: "Add item",
    renderIcon: color => <Plus color={color} />,
    onPress: openSheet
  }}
/>`,
  ),
  Tabs: guide(
    "Show one view at a time.",
    [...choice, ["variant", "segmented | underline | pill", "segmented"]],
    '<Tabs options={["Day", "Week"]} value={view} onChange={setView} />',
  ),
  Status: guide(
    "Show the outcome of an action.",
    [tone, content],
    '<Status tone="success">Saved</Status>',
  ),
  Dialog: guide(
    "Pause the current flow for a decision.",
    overlay,
    '<Dialog visible={open} title="Trip details" onClose={close}>{form}</Dialog>',
  ),
  Canvas: guide(
    "Show a resizable bottom sheet.",
    overlay,
    '<Canvas visible={open} title="Details" onClose={close}>{details}</Canvas>',
  ),
  Checkbox: guide(
    "Mark a choice or a group of choices.",
    [
      ...toggle,
      ["size", "default | small", "default"],
      ["indeterminate", "boolean", "false"],
    ],
    '<Checkbox size="small" label="Buy groceries" checked={checked} onChange={setChecked} />',
  ),
  Chip: guide(
    "Toggle a compact filter.",
    toggle,
    '<Chip label="Unread" checked={active} onChange={setActive} />',
  ),
  "Radio group": guide(
    "Select one visible option.",
    [label, ...choice, disabled],
    '<RadioGroup label="Summary" options={periods} value={period} onChange={setPeriod} />',
  ),
  "Segmented control": guide(
    "Choose between adjacent options.",
    [label, ...choice, disabled],
    '<SegmentedControl label="Summary" options={periods} value={period} onChange={setPeriod} />',
  ),
  Slider: guide(
    "Adjust a number within a range.",
    [
      label,
      ["value", "number"],
      ["min", "number", "0"],
      ["max", "number", "100"],
      ["step", "number", "1"],
      ["format", "(value: number) => string", "String"],
      ["onChange", "(value: number) => void"],
      disabled,
    ],
    '<Slider label="Volume" value={volume} step={5} onChange={setVolume} />',
  ),
  Dropdown: guide(
    "Find and select a single option.",
    [
      label,
      choice[0],
      ["value", "T | null"],
      ["onChange", "(value: T | null) => void"],
      ["searchable", "boolean", "true"],
      ["clearable", "boolean", "true"],
      ["disabledOptions", "readonly T[]", "[]"],
      ["placeholder", "string", "Choose an option"],
      disabled,
    ],
    '<Dropdown label="City" options={cities} value={city} onChange={setCity} />',
  ),
  "Date picker": guide(
    "Select calendar dates by day.",
    [
      ["mode", "single | multiple | range", "single"],
      ["label", "string", "By mode"],
      ["value", "Date | null, readonly Date[] or DatePickerRange"],
      ["onChange", "(selection) => void"],
      ["onClear", "() => void", "Optional in single mode"],
    ],
    '<DatePicker mode="range" value={range} onChange={setRange} />',
  ),
  Callout: guide(
    "Explain a change near its context.",
    [title, tone, content],
    '<Callout tone="warning" title="Offline">Changes will sync later.</Callout>',
  ),
  Toast: guide(
    "Acknowledge a recent action.",
    [
      ["message", "string"],
      ["duration", "number", "4000 ms"],
      ["onDismiss", "() => void"],
    ],
    '<Toast message="Saved" onDismiss={hide} />',
  ),
  Card: guide(
    "Place related information on one surface.",
    [["style", "StyleProp<ViewStyle>", "Optional"], content],
    "<Card><Text>Meeting notes</Text></Card>",
  ),
};
export type GuideName = keyof typeof guides;
export function GuideContent({ name }: { name: GuideName }) {
  const { description, props, code } = guides[name];
  const c = useColors();
  const surface = { ...corners(), backgroundColor: c.soft, padding: 16 };
  return (
    <Stack gap={20}>
      <Text>{description}</Text>
      <Stack gap={8}>
        <Text kind="heading-sm" accessibilityRole="header">
          Usage
        </Text>
        <Text>{rules[name]}</Text>
      </Stack>
      <Stack gap={16} style={surface}>
        <Text kind="heading-sm" accessibilityRole="header">
          Props
        </Text>
        {props.map(([key, type, fallback]) => (
          <Stack key={key} gap={4}>
            <Text kind="label-lg">{key}</Text>
            <Text kind="code-sm">{type}</Text>
            <Text kind="caption" style={{ color: c.mute }}>
              {fallback === undefined
                ? "Required"
                : fallback.startsWith("Optional")
                  ? fallback
                  : "Default · " + fallback}
            </Text>
          </Stack>
        ))}
      </Stack>
      <Stack gap={8}>
        <Text kind="heading-sm" accessibilityRole="header">
          Example
        </Text>
        <Text selectable kind="code-md" style={surface}>
          {code}
        </Text>
      </Stack>
    </Stack>
  );
}
