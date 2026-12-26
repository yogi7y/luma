import React, { useState } from "react";
import { Animated, Pressable } from "react-native";
import {
  CheckSquare,
  Tag,
  CircleDot,
  SlidersHorizontal,
  CalendarDays,
  ListFilter,
  Columns2,
  Info,
  Heart,
  Bell,
  Square,
} from "lucide-react-native";
import {
  Text,
  Stack,
  Button,
  Switch,
  Checkbox,
  RadioGroup,
  Slider,
  Dropdown,
  Chip,
  SegmentedControl,
  DatePicker,
  type DatePickerRange,
  Dialog,
  Callout,
  Toast,
  useColors,
  useSpring,
  springs,
  corners,
  Card,
} from "@luma/native";

export const examples = {
  Checkbox: CheckSquare,
  "Radio group": CircleDot,
  Slider: SlidersHorizontal,
  Dropdown: ListFilter,
  Chip: Tag,
  "Segmented control": Columns2,
  "Date picker": CalendarDays,
  Callout: Info,
  Toast: Bell,
  Card: Square,
};
export const usage = {
  Icons:
    "Use Lucide for every interface icon. Import the named icon from lucide-react-native. Give an icon-only button an accessibility label that describes its action.",
  Text: "Choose a role for the meaning of each line. Use metric roles for aligned numbers.",
  Stack:
    "Group related items vertically and adjust the gap to show how closely they belong together.",
  "List item":
    "Give the whole row one action. Use the leading icon to help readers scan.",
  Button:
    "Name the action with a verb. Keep its width stable and prevent repeat taps while saving.",
  Switch:
    "Use for a setting that takes effect immediately. Tap the label or the track to change it.",
  Field:
    "Label the value above the input. Keep the entry visible when validation fails.",
  "Currency field":
    "Include the currency in the label. Keep the editable amount separate from its formatted display.",
  Tabs: "Switch between related views while keeping the current screen open.",
  Status: "Describe the result in words so color is never the only signal.",
  Dialog:
    "Ask for one focused decision. Keep entered values available after closing.",
  Canvas:
    "Open supporting content without losing the current screen. Drag or tap the handle to resize. Tap outside the sheet or use the close icon to dismiss it.",
  Checkbox:
    "Use Small for dense lists. Both sizes keep a 48 pt minimum touch target. A mixed mark means only some items are selected.",
  "Radio group":
    "Show mutually exclusive choices when the whole set fits on screen.",
  Slider:
    "Drag or tap the track for an approximate value. Assistive controls adjust one step at a time.",
  Dropdown:
    "Filter a long list by typing. Clear the search to see all options or clear the selection to start over.",
  Chip: "Toggle a single filter without leaving the current view.",
  "Segmented control":
    "Switch between a few short, related options in the same space.",
  "Date picker":
    "Choose one date, toggle several dates or select both ends of a range. Use the arrows to move between months.",
  Callout: "Keep important context next to the action it affects.",
  Toast:
    "Confirm a completed action briefly. Keep critical information on screen instead.",
  Card: "Group related content on a single surface. Use padding to separate it from neighboring content.",
};
const cities = [
  "Amsterdam",
  "Berlin",
  "Copenhagen",
  "Lisbon",
  "London",
  "Madrid",
  "Paris",
  "Rome",
  "Tokyo",
];
export function ControlDemo({ name }: { name: string }) {
  const [checked, check] = useState(false),
    [disabled, disable] = useState(false),
    [mixed, mix] = useState(true);
  const [updates, subscribe] = useState(true),
    [digest, weekly] = useState(false),
    [topics, changeTopics] = useState(["Design"]),
    [owner, assign] = useState<string | null>("Maya Chen"),
    [expanded, expand] = useState(false);
  const [level, setLevel] = useState(65),
    [city, setCity] = useState<string | null>(null),
    [choice, choose] = useState(name === "Radio group" ? "Can edit" : "Day"),
    [date, pick] = useState<Date | null>(new Date()),
    [mode, setMode] = useState("Single"),
    [multiple, setMultiple] = useState<Date[]>([]),
    [range, setRange] = useState<DatePickerRange>([]);
  const group = {
    label: name === "Radio group" ? "Access" : "Period",
    options:
      name === "Radio group"
        ? ["Can edit", "Can view"]
        : ["Day", "Week", "Month"],
    value: choice,
    onChange: choose,
    disabled,
  };
  const settings = (
    <Switch label="Disabled" value={disabled} onChange={disable} />
  );
  switch (name) {
    case "Checkbox":
      return (
        <>
          {(["default", "small"] as const).map((size) => (
            <Stack key={size} gap={8}>
              <Text kind="heading-sm" accessibilityRole="header">
                {size === "small" ? "Small · 18 pt" : "Default · 24 pt"}
              </Text>
              <Stack gap={0}>
                <Checkbox
                  size={size}
                  label="Email updates"
                  checked={updates}
                  onChange={subscribe}
                  disabled={disabled}
                />
                <Checkbox
                  size={size}
                  label="Weekly digest"
                  checked={digest}
                  onChange={weekly}
                  disabled={disabled}
                />
                <Checkbox
                  size={size}
                  label="Select all files"
                  checked={checked}
                  disabled={disabled}
                  indeterminate={mixed}
                  onChange={(v) => {
                    mix(false);
                    check(v);
                  }}
                />
                <Checkbox
                  size={size}
                  label="Required"
                  checked
                  disabled
                  onChange={() => {}}
                />
              </Stack>
            </Stack>
          ))}
          <Stack gap={4}>
            <Text kind="heading-sm" accessibilityRole="header">
              Settings
            </Text>
            <Text kind="caption">
              Both sizes share the same selections for comparison.
            </Text>
            <Switch label="Mixed state" value={mixed} onChange={mix} />
            {settings}
          </Stack>
        </>
      );
    case "Radio group":
      return (
        <>
          <RadioGroup {...group} />
          {settings}
        </>
      );
    case "Segmented control":
      return (
        <>
          <SegmentedControl {...group} />
          {settings}
        </>
      );
    case "Dropdown":
      return (
        <>
          <Dropdown
            label="City"
            options={cities}
            value={city}
            onChange={setCity}
            placeholder="Choose a city"
            disabledOptions={["Madrid"]}
            clearable={!checked}
            disabled={disabled}
          />
          <Dropdown
            label="Project owner"
            options={["Maya Chen", "Alex Kim", "Sam Rivera", "Priya Rao"]}
            value={owner}
            onChange={assign}
            disabledOptions={["Alex Kim"]}
            disabled={disabled}
            clearable={!checked}
          />
          <Switch
            label="Allow clearing"
            value={!checked}
            onChange={(v) => check(!v)}
          />
          {settings}
        </>
      );
    case "Chip":
      return (
        <>
          <Stack gap={8} style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {["Design", "Research", "Engineering"].map((topic) => (
              <Chip
                key={topic}
                label={topic}
                checked={topics.includes(topic)}
                onChange={(on) =>
                  changeTopics(
                    on
                      ? [...topics, topic]
                      : topics.filter((item) => item !== topic),
                  )
                }
                disabled={disabled}
              />
            ))}
          </Stack>
          {settings}
        </>
      );
    case "Slider":
      return (
        <>
          <Slider
            label="Progress"
            value={level}
            onChange={setLevel}
            disabled={disabled}
            format={(n) => n + "%"}
          />
          {settings}
        </>
      );
    case "Date picker":
      return (
        <>
          {mode === "Range" ? (
            <DatePicker
              key={mode}
              mode="range"
              value={range}
              onChange={setRange}
            />
          ) : mode === "Multiple" ? (
            <DatePicker
              key={mode}
              mode="multiple"
              value={multiple}
              onChange={setMultiple}
            />
          ) : (
            <>
              <DatePicker
                value={date}
                onChange={pick}
                onClear={() => pick(null)}
              />
              <Button variant="quiet" onPress={() => pick(new Date())}>
                Today
              </Button>
            </>
          )}
          <SegmentedControl
            label="Selection mode"
            options={["Single", "Multiple", "Range"]}
            value={mode}
            onChange={setMode}
          />
        </>
      );
    case "Callout":
      return (
        <>
          <Callout
            tone={checked ? "warning" : "info"}
            title={checked ? "Offline" : "Connected"}
          >
            {checked
              ? "Changes will sync when you reconnect."
              : "Changes sync automatically."}
          </Callout>
          <Switch label="Offline" value={checked} onChange={check} />
        </>
      );
    case "Toast":
      return (
        <>
          <Button onPress={() => check(true)} disabled={checked}>
            Save changes
          </Button>
          {checked && (
            <Toast message="Changes saved" onDismiss={() => check(false)} />
          )}
        </>
      );
    case "Card":
      return (
        <>
          <Card style={{ padding: checked ? 12 : 20 }}>
            <Text kind="heading-sm">Circle</Text>
            <Text>A circle has no corners.</Text>
          </Card>
          <Card style={{ padding: checked ? 12 : 20 }}>
            <Text kind="heading-sm">Square</Text>
            <Text>A square has four equal sides.</Text>
            {expanded && <Text>Each corner is a right angle.</Text>}
            <Button
              size="small"
              variant="secondary"
              onPress={() => expand(!expanded)}
            >
              {expanded ? "Show less" : "Show more"}
            </Button>
          </Card>
          <Switch label="Compact" value={checked} onChange={check} />
        </>
      );
  }
}
export function Motion() {
  const c = useColors(),
    [saved, save] = useState(false),
    [alerts, toggle] = useState(false),
    [delivery, open] = useState(false),
    spring = useSpring(1, "snappy");
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? "Saved" : "Save"}
        accessibilityState={{ selected: saved }}
        onPress={() => {
          save(!saved);
          if (!spring.reduced) spring.value.setValue(0.76);
          spring.move(1, 3);
        }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 8,
          padding: 14,
          backgroundColor: c.soft,
          ...corners(16),
        }}
      >
        <Animated.View style={{ transform: [{ scale: spring.value }] }}>
          <Heart color={c.brand} fill={saved ? c.brand : "none"} size={20} />
        </Animated.View>
        <Text kind="label-md">{saved ? "Saved" : "Save"}</Text>
      </Pressable>
      <Switch label="Alerts" value={alerts} onChange={toggle} />
      <Button variant="secondary" onPress={() => open(true)}>
        Delivery
      </Button>
      <Dialog title="Delivery" visible={delivery} onClose={() => open(false)}>
        <Text>Free delivery in 2–4 days.</Text>
      </Dialog>
      {(Object.keys(springs) as (keyof typeof springs)[]).map((p) => (
        <Track preset={p} key={p} />
      ))}
    </>
  );
}
function Track({ preset }: { preset: keyof typeof springs }) {
  const c = useColors(),
    { value, move, reduced } = useSpring(0, preset),
    [end, setEnd] = useState(false),
    [width, setWidth] = useState(0);
  const { stiffness, damping } = springs[preset];
  return (
    <Stack gap={8}>
      <Text kind="heading-sm" style={{ textTransform: "capitalize" }}>
        {preset}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={"Play " + preset}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={() => {
          move(end ? 0 : 1);
          setEnd(!end);
        }}
        style={{ ...corners(), padding: 12, backgroundColor: c.soft }}
      >
        <Animated.View
          style={{
            ...corners(12),
            width: 32,
            height: 32,
            backgroundColor: c.brand,
            transform: [
              {
                translateX: value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.max(0, width - 56)],
                }),
              },
            ],
          }}
        />
      </Pressable>
      <Text kind="caption" style={{ color: c.mute }}>
        {reduced
          ? "Reduce Motion is on · instant transition"
          : `Stiffness ${stiffness} · damping ${damping}`}
      </Text>
    </Stack>
  );
}
