import React, { useState } from "react";
import { Bookmark, House, Plus, Search, UserRound } from "lucide-react-native";
import {
  BottomNavigation,
  Canvas,
  SegmentedControl,
  Stack,
  Switch,
  Text,
} from "@luma/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const icons = { Home: House, Search, Saved: Bookmark, Profile: UserRound };
type Destination = keyof typeof icons;
const three = ["Home", "Search", "Profile"] as const;
const four = ["Home", "Search", "Saved", "Profile"] as const;

function Example({
  options,
  labeled,
  onAction,
}: {
  options: readonly Destination[];
  labeled: boolean;
  onAction?: () => void;
}) {
  const [value, select] = useState<Destination>("Home");
  return (
    <Stack gap={12}>
      <Text kind="heading-sm" accessibilityRole="header">
        {labeled ? "Icons and text" : "Icons only"}
      </Text>
      <BottomNavigation
        options={options}
        value={options.includes(value) ? value : "Home"}
        onChange={select}
        variant={labeled ? "labeled" : "icon-only"}
        renderIcon={(name, color, selected) => {
          const Icon = icons[name];
          return (
            <Icon size={22} color={color} strokeWidth={selected ? 2.5 : 1.75} />
          );
        }}
        action={
          onAction
            ? {
                label: "Add item",
                renderIcon: (color) => <Plus size={28} color={color} />,
                onPress: onAction,
              }
            : undefined
        }
      />
    </Stack>
  );
}

export function NavigationExample() {
  const [count, setCount] = useState<"Three" | "Four">("Three");
  const options = count === "Three" ? three : four;
  const [action, setAction] = useState(true);
  const [open, show] = useState(false);
  const insets = useSafeAreaInsets();
  const onAction = action ? () => show(true) : undefined;
  return (
    <Stack gap={32}>
      <Example options={options} labeled={false} onAction={onAction} />
      <Example options={options} labeled onAction={onAction} />
      <Stack gap={16}>
        <Text kind="heading-md">Settings</Text>
        <SegmentedControl
          label="Destinations"
          options={["Three", "Four"] as const}
          value={count}
          onChange={setCount}
        />
        <Switch label="Primary action" value={action} onChange={setAction} />
      </Stack>
      <Canvas
        visible={open}
        onClose={() => show(false)}
        title="Primary action"
        topInset={insets.top}
        bottomInset={insets.bottom}
      >
        <Text>
          The action opens this sheet and keeps the current destination
          selected.
        </Text>
      </Canvas>
    </Stack>
  );
}
