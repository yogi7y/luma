import {
  Users as FlowUsers,
  Files as FlowFiles,
  ListTodo as FlowListTodo,
  FolderPlus as FlowFolderPlus,
} from "lucide-react-native";
import { applications } from "./Applications";
import React, { useEffect, useState } from "react";
import {
  Clipboard,
  KeyboardAvoidingView,
  Platform,
  View,
  ScrollView,
  Pressable,
} from "react-native";
import { Button, Field, Text, Stack, corners, useColors } from "@luma/native";
import { commandScore } from "@luma/core";
import {
  PanelBottom,
  PanelsTopLeft,
  ToggleRight,
  MousePointerClick,
  LockKeyhole,
  CloudOff,
  Loader,
  FolderOpen,
  Pin,
  PinOff,
  Copy,
  CornerDownLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
export const entries = [
  ...applications.map(
    ({ name, slug, icon }) =>
      [name, "Application", "applications/" + slug, icon] as const,
  ),
  ["Authentication", "Pattern", "patterns/authentication", LockKeyhole],
  ["Loading", "Pattern", "patterns/loading", Loader],
  ["Empty", "Pattern", "patterns/empty", FolderOpen],
  ["Error", "Pattern", "patterns/error", CloudOff],
  ["Team access", "Pattern", "patterns/team-access", FlowUsers],
  ["Shared documents", "Pattern", "patterns/shared-documents", FlowFiles],
  ["Project dashboard", "Pattern", "patterns/project-dashboard", FlowListTodo],
  ["Create a project", "Pattern", "patterns/create-a-project", FlowFolderPlus],
  ["Button", "Component", "buttons", MousePointerClick],
  ["Switch", "Component", "switch", ToggleRight],
  ["Bottom navigation", "Component", "bottom-navigation", PanelBottom],
  ["Tabs", "Component", "tabs", PanelsTopLeft],
] as const;
const favorites = new Set<string>();
let recent: string[] = [];
export function CommandPalette({
  open,
  backAction,
}: {
  open: (name: string) => void;
  backAction: React.RefObject<(() => void) | null>;
}) {
  const c = useColors(),
    [query, search] = useState(""),
    [index, select] = useState(0),
    [actions, panel] = useState(false),
    [filter, refine] = useState(""),
    [action, focus] = useState(0),
    [notice, announce] = useState("");
  const group = (name: string) =>
    favorites.has(name) ? 0 : recent.includes(name) ? 1 : 2;
  const matches = entries
    .filter(([name]) =>
      Number.isFinite(commandScore(name, query.toLowerCase())),
    )
    .sort(([a], [b]) =>
      query
        ? commandScore(b, query.toLowerCase()) -
          commandScore(a, query.toLowerCase())
        : group(a) - group(b),
    );
  const current = matches[Math.min(index, matches.length - 1)],
    pinned = current && favorites.has(current[0]);
  function secondary(value: boolean) {
    refine("");
    focus(0);
    panel(value);
    announce("");
  }
  function back() {
    if (actions) secondary(false);
    else open("");
  }
  useEffect(() => {
    backAction.current = back;
    return () => {
      backAction.current = null;
    };
  });
  function run(name: string) {
    recent = [name, ...recent.filter((n) => n !== name)].slice(0, 4);
    open(name);
  }
  const options = (
    [
      ["Run command", "Open", CornerDownLeft],
      [
        pinned ? "Unpin command" : "Pin command",
        "Favorites",
        pinned ? PinOff : Pin,
      ],
      ["Copy link", "Clipboard", Copy],
    ] as const
  ).filter(([label]) =>
    Number.isFinite(commandScore(label, filter.toLowerCase())),
  );
  function activate(label: string) {
    if (!current) return;
    if (!actions) return run(label);
    if (label === "Run command") return run(current[0]);
    secondary(false);
    if (label === "Copy link") {
      try {
        Clipboard.setString("luma://" + current[2]);
        announce("Copied link");
      } catch {
        announce("Unable to copy link");
      }
    } else {
      if (pinned) favorites.delete(current[0]);
      else favorites.add(current[0]);
      select(0);
      announce(pinned ? "Unpinned" : "Pinned");
    }
  }
  const rows = actions
    ? options
    : matches.map(([name, meta, , Icon]) => [name, meta, Icon] as const);
  const active = Math.min(actions ? action : index, rows.length - 1),
    choose = actions ? focus : select;
  const step = (n: number) => {
    if (rows.length) choose((active + n + rows.length) % rows.length);
  };
  const enter = () => {
    if (rows[active]) activate(rows[active][0]);
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <Stack style={{ padding: 16, paddingBottom: 72, flex: 1 }}>
        <Field
          key={String(actions)}
          autoFocus
          label={actions ? "Search actions" : "Search commands"}
          value={actions ? filter : query}
          autoCapitalize="none"
          submitBehavior="submit"
          onChange={(v) => {
            choose(0);
            (actions ? refine : search)(v);
            announce("");
          }}
          onSubmitEditing={enter}
          onKeyPress={(e) => {
            const key = e.nativeEvent.key;
            if (key === "Escape") back();
            if (key === "ArrowUp") step(-1);
            if (key === "ArrowDown") step(1);
            if (
              key === "k" &&
              (("metaKey" in e.nativeEvent && e.nativeEvent.metaKey) ||
                ("ctrlKey" in e.nativeEvent && e.nativeEvent.ctrlKey))
            )
              secondary(!actions);
          }}
        />
        {actions && <Text kind="label-lg">{current?.[0]}</Text>}
        <ScrollView keyboardShouldPersistTaps="handled">
          {rows.map(([label, meta, Icon], i) => (
            <View key={label}>
              {!actions &&
                !query &&
                (i === 0 || group(rows[i - 1][0]) !== group(label)) && (
                  <Text kind="caption" style={{ padding: 8, color: c.mute }}>
                    {["Favorites", "Recent", "Destinations"][group(label)]}
                  </Text>
                )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: active === i }}
                onPress={() => activate(label)}
                onLongPress={() => {
                  if (!actions) {
                    select(i);
                    secondary(true);
                  }
                }}
                style={{
                  ...corners(14),
                  padding: 14,
                  backgroundColor:
                    i === active ? c["background-selected"] : c.paper,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <Icon size={18} color={c.brand} />
                <Text kind="label-md" style={{ flexGrow: 1 }}>
                  {label}
                </Text>
                <Text kind="caption" style={{ color: c.mute }}>
                  {meta}
                </Text>
              </Pressable>
            </View>
          ))}
          {!rows.length && (
            <Stack>
              <Text>No matches</Text>
              <Button
                onPress={() => {
                  (actions ? refine : search)("");
                  choose(0);
                }}
              >
                Clear search
              </Button>
            </Stack>
          )}
        </ScrollView>
        {!!notice && <Text accessibilityLiveRegion="polite">{notice}</Text>}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Button variant="quiet" onPress={back}>
            {actions ? "Back" : "Close"}
          </Button>
          {!!rows.length && (
            <>
              {[ChevronLeft, ChevronRight].map((Icon, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={i ? "Next" : "Previous"}
                  style={{ padding: 12 }}
                  onPress={() => step(i ? 1 : -1)}
                >
                  <Icon size={18} color={c.brand} />
                </Pressable>
              ))}
              <Button variant="quiet" onPress={enter}>
                {actions ? rows[active][0] : "Open"}
              </Button>
              {!actions && (
                <Button variant="secondary" onPress={() => secondary(true)}>
                  Actions
                </Button>
              )}
            </>
          )}
        </View>
      </Stack>
    </KeyboardAvoidingView>
  );
}
