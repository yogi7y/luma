import { CommandPalette, entries } from "./CommandPalette";
import { NavigationExample } from "./NavigationExample";
import { ViewCode } from "./ViewCode";
import { applications } from "./Applications";
import { readLocal, writeLocal } from "./storage";
import { patterns, PatternScreen } from "./Patterns";
import { more, MoreExamples } from "./MoreExamples";
import { charts, ChartExample } from "./ChartExamples";
import { activity, documents, tabExamples } from "./gallery-data";
import { IconGallery } from "./IconGallery";
import { GuideContent, type GuideName } from "./Guide";
import { examples, ControlDemo, Motion } from "./Examples";
import React, { useState } from "react";
import {
  Clipboard,
  Linking,
  Keyboard,
  AccessibilityInfo,
  View,
  ScrollView,
  Pressable,
  StatusBar,
  Modal,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  ChevronLeft,
  Info,
  Type,
  Palette,
  Space,
  SquareRoundCorner,
  Activity,
  Layers,
  TextAlignStart,
  Rows3,
  Shapes,
  ListMinus,
  MousePointerClick,
  ToggleRight,
  TextCursorInput,
  Banknote,
  PanelsTopLeft,
  CircleCheck,
  MessageSquare,
  PanelBottom,
} from "lucide-react-native";
import {
  Theme,
  themeNames,
  spacing,
  radii,
  defaultRadius,
  roleNames,
  typography,
  colorGuide,
} from "@luma/core";
import {
  ScreenHeader,
  Dropdown,
  Checkbox,
  SegmentedControl,
  Button,
  Switch,
  Field,
  CurrencyField,
  Status,
  Tabs,
  Dialog,
  Canvas,
  Text,
  Stack,
  List,
  ListItem,
  LumaProvider,
  useColors,
  useTheme,
  corners,
  spacingCorners,
} from "@luma/native";
const foundations = {
  Typography: Type,
  Colors: Palette,
  Icons: Shapes,
  Spacing: Space,
  "Border radius": SquareRoundCorner,
  Elevation: Layers,
  Motion: Activity,
};
const components = {
  ...charts,
  ...more,
  Text: TextAlignStart,
  Stack: Rows3,
  "List item": ListMinus,
  Button: MousePointerClick,
  Switch: ToggleRight,
  ...examples,
  Field: TextCursorInput,
  "Currency field": Banknote,
  Tabs: PanelsTopLeft,
  "Bottom navigation": PanelBottom,
  Status: CircleCheck,
  Dialog: MessageSquare,
  Canvas: PanelBottom,
};
const sections = {
  Foundations: foundations,
  Components: components,
  Patterns: patterns,
  Applications: Object.fromEntries(
    applications.map(({ name, icon }) => [name, icon]),
  ),
};
export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = readLocal("theme");
    return (
      themeNames.find((name) => JSON.stringify(name) === saved) ?? "Sage Light"
    );
  });
  function choose(next: Theme) {
    setTheme(next);
    writeLocal("theme", next);
  }
  return (
    <SafeAreaProvider>
      <LumaProvider theme={theme}>
        <Gallery choose={choose} />
      </LumaProvider>
    </SafeAreaProvider>
  );
}
function Gallery({ choose }: { choose: (theme: Theme) => void }) {
  const theme = useTheme();
  const [inspecting, inspect] = useState(false);
  const backAction = React.useRef<(() => void) | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const page = history.at(-1) ?? "";
  const application = applications.find((a) => a.name === page);
  React.useEffect(() => {
    let alive = true;
    const route = (url: string | null | undefined) => {
      if (!alive || !url) return;
      const next =
        url === "luma://patterns/command-palette"
          ? "Command Palette"
          : entries.find(([, , path]) => url === "luma://" + path)?.[0];
      if (next) {
        inspect(false);
        setHistory([next]);
      }
    };
    void Linking.getInitialURL().then(route);
    const sub = Linking.addEventListener("url", ({ url }) => route(url));
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  function open(name: string) {
    waitForKeyboard(false);
    inspect(false);
    setHistory((previous) =>
      name ? [...previous, name] : previous.slice(0, -1),
    );
  }
  const info = React.useRef<React.ComponentRef<typeof View>>(null);
  const insets = useSafeAreaInsets();
  const [waitingForKeyboard, waitForKeyboard] = useState(false);
  React.useEffect(() => {
    if (!waitingForKeyboard) return;
    // Let iOS resign the field before the modal captures the first responder.
    const present = () => {
      waitForKeyboard(false);
      inspect(true);
    };
    const hidden = Keyboard.addListener("keyboardDidHide", present);
    const fallback = setTimeout(present, 600);
    Keyboard.dismiss();
    return () => {
      clearTimeout(fallback);
      hidden.remove();
    };
  }, [waitingForKeyboard]);
  const showInfo = () => {
    if (Keyboard.isVisible()) {
      waitForKeyboard(true);
      return;
    }
    Keyboard.dismiss();
    inspect(true);
  };
  const restoreFocus = () => {
    Keyboard.dismiss();
    if (info.current) {
      info.current.focus();
      AccessibilityInfo.sendAccessibilityEvent(info.current, "focus");
    }
  };
  const c = useColors();
  const action = (
    <Dropdown
      label="Change theme"
      value={theme}
      options={themeNames}
      clearable={false}
      onChange={(value) => value && choose(value)}
      trigger={
        <View style={{ padding: 12 }}>
          <Palette size={22} color={c.brand} />
        </View>
      }
    />
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.desk }}>
      <StatusBar barStyle={c.dark ? "light-content" : "dark-content"} />
      <ScreenHeader title="Luma" large trailing={action} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 24,
          gap: 28,
        }}
      >
        {Object.entries(sections).map(([title, rows]) => (
          <Stack key={title} gap={12}>
            <Text kind="heading-md" accessibilityRole="header">
              {title}
            </Text>
            {rows && (
              <List separatorInset={48}>
                {Object.entries(rows).map(([name, Glyph]) => (
                  <ListItem title={name} key={name} onPress={() => open(name)}>
                    <Glyph color={c.brand} size={20} strokeWidth={1.75} />
                  </ListItem>
                ))}
              </List>
            )}
          </Stack>
        ))}
      </ScrollView>
      {page ? (
        <Modal
          visible
          onRequestClose={() =>
            backAction.current ? backAction.current() : open("")
          }
        >
          <SafeAreaProvider>
            <SafeAreaView
              style={{
                flex: 1,
                backgroundColor:
                  page === "Elevation" || page === "Bottom navigation"
                    ? c.desk
                    : c.paper,
              }}
            >
              {application || page in patterns || page === "Command Palette" ? (
                <>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingHorizontal: 8,
                    }}
                  >
                    <View style={{ width: 46, height: 46 }}>
                      <ViewCode key={page} name={page} inline />
                    </View>
                    {action}
                  </View>
                  <View style={{ flex: 1 }}>
                    {page === "Command Palette" ? (
                      <CommandPalette open={open} backAction={backAction} />
                    ) : application ? (
                      <application.Demo back={() => open("")} />
                    ) : (
                      <PatternScreen name={page} back={() => open("")} />
                    )}
                  </View>
                </>
              ) : (
                <>
                  <ScreenHeader
                    onTitlePress={showInfo}
                    title={page}
                    actionWidth={92}
                    trailing={
                      <View style={{ flexDirection: "row" }}>
                        <Pressable
                          accessibilityRole="button"
                          focusable
                          ref={info}
                          accessibilityLabel={page + " info"}
                          onPress={showInfo}
                          style={{ padding: 12 }}
                        >
                          <Info size={22} color={c.brand} />
                        </Pressable>
                        {action}
                      </View>
                    }
                    leading={
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Back"
                        onPress={() => open("")}
                        style={{ padding: 12 }}
                      >
                        <ChevronLeft color={c.brand} />
                      </Pressable>
                    }
                  />
                  <ScrollView
                    automaticallyAdjustKeyboardInsets
                    keyboardShouldPersistTaps="handled"
                    key={page}
                    contentContainerStyle={{
                      padding: 24,
                      paddingBottom: 84,
                      gap: 24,
                    }}
                  >
                    <Detail key={page} name={page} open={open} />
                  </ScrollView>
                  <Canvas
                    visible={inspecting}
                    onClose={() => inspect(false)}
                    onDismiss={restoreFocus}
                    topInset={insets.top}
                    bottomInset={insets.bottom}
                    title={page}
                  >
                    <GuideContent name={page as GuideName} />
                  </Canvas>
                  <ViewCode key={"code-" + page} name={page} />
                </>
              )}
            </SafeAreaView>
          </SafeAreaProvider>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}
function Detail({
  name,
  open,
}: {
  name: string;
  open: (name: string) => void;
}) {
  const c = useColors(),
    guide = colorGuide(useTheme());
  if (name === "Bottom navigation") return <NavigationExample />;
  if (name in more) return <MoreExamples name={name} open={open} />;
  if (name in charts) return <ChartExample name={name} />;
  if (name === "Icons") return <IconGallery />;
  if (name === "List item") return <ListDemo open={open} />;
  if (name === "Motion") return <Motion />;
  if (name in examples) return <ControlDemo name={name} />;
  if (name === "Typography")
    return roleNames.map((role) => {
      const t = typography(role, true);
      return (
        <Stack gap={4} key={role}>
          <Text kind={role}>
            {role.startsWith("metric") ? "$1,248.00" : "A quiet morning"}
          </Text>
          <Text kind="caption" style={{ color: c.mute }}>
            {role} · Figtree {t.fontWeight} · {t.fontSize}/{t.lineHeight} pt
          </Text>
        </Stack>
      );
    });
  if (name === "Colors")
    return (
      <>
        {guide.ramps.map((r) => (
          <Stack key={r.name}>
            <Text kind="heading-md">{r.name}</Text>
            {r.swatches.map((s) => (
              <Swatch key={s.label} title={s.label} color={s.color} />
            ))}
          </Stack>
        ))}
        {guide.groups.map((g) => (
          <Stack key={g.name}>
            <Text kind="heading-md">{g.name}</Text>
            {g.items.map((s) => (
              <Swatch
                key={s.key}
                title={s.label}
                color={s.color}
                description={s.description}
              />
            ))}
          </Stack>
        ))}
      </>
    );
  if (name === "Spacing")
    return spacing.map((n) => (
      <Stack key={n} style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={{ width: 64 }}>{n} pt</Text>
        <View
          style={{
            ...spacingCorners(n),
            width: n,
            height: 24,
            backgroundColor: c.brand,
          }}
        />
      </Stack>
    ));
  if (name === "Border radius")
    return radii.map((n) => (
      <View
        key={n}
        style={{
          ...corners(n),
          padding: 24,
          backgroundColor:
            n === defaultRadius ? c["background-selected"] : c.soft,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        <Text>{n} pt</Text>
        {n === defaultRadius && (
          <Text kind="label-md" style={{ color: c.brand }}>
            Default
          </Text>
        )}
      </View>
    ));
  if (name === "Elevation")
    return ["Surface", "Control", "Menu", "Dialog"].map((title, i) => (
      <View
        key={title}
        style={{
          ...corners(),
          padding: 24,
          backgroundColor: [c.paper, c.raised, c.floating, c.overlay][i],
          shadowColor: c.shadow,
          shadowRadius: i * 4,
          shadowOffset: { width: 0, height: i * 2 },
          shadowOpacity: i * (c.dark ? 0.12 : 0.06),
          elevation: i * 3,
        }}
      >
        <Text>{title}</Text>
      </View>
    ));
  return <Example name={name} />;
}
function Swatch({
  title,
  color,
  description,
}: {
  title: string;
  color: string;
  description?: string;
}) {
  const c = useColors();
  const [copy, say] = useState("");
  React.useEffect(() => say(""), [color]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={"Copy " + title + " " + color}
      onPress={() => {
        try {
          Clipboard.setString(color);
          say("Copied");
        } catch {
          say("Copy unavailable");
        }
      }}
    >
      <Stack style={{ flexDirection: "row", alignItems: "center" }}>
        <View
          style={{
            ...corners(12),
            width: 44,
            height: 44,
            backgroundColor: color,
            borderWidth: 0.5,
            borderColor: c.edge,
          }}
        />
        <Stack gap={2} style={{ flex: 1 }}>
          <Text kind="label-md">{title}</Text>
          <Text kind="caption" style={{ color: c.mute }}>
            {color} {description} {copy}
          </Text>
        </Stack>
      </Stack>
    </Pressable>
  );
}

function Example({ name }: { name: string }) {
  const insets = useSafeAreaInsets();
  const [enabled, setEnabled] = useState(true),
    [loading, setLoading] = useState(false),
    [value, setValue] = useState(""),
    [visible, show] = useState(false);
  const [choice, choose] = useState<Record<string, string>>({});
  const [auto, autosave] = useState(true),
    [email, write] = useState("alex@"),
    [project, rename] = useState("Studio library"),
    [caption, label] = useState("");
  const [variant, changeVariant] = useState<"segmented" | "pill" | "underline">(
    "segmented",
  );
  const [size, setSize] = useState("Medium");
  const [tone, setTone] = useState<"success" | "warning" | "error" | "info">(
    "success",
  );
  const c = useColors();
  const options = (
    <Tabs
      options={["Small", "Medium", "Large"]}
      value={size}
      onChange={setSize}
    />
  );
  const toggle = (
    <Switch label="Enabled" value={enabled} onChange={setEnabled} />
  );
  const tab = tabExamples[variant];
  const tabOptions = Object.keys(tab.views);
  const selected = choice[variant] ?? tabOptions[0];
  const items = ["Morning walk", "Team lunch", "Book a train"];
  switch (name) {
    case "Text":
      return (
        <>
          <Text
            kind={
              size === "Large"
                ? "body-lg"
                : size === "Small"
                  ? "body-sm"
                  : "body-md"
            }
          >
            {value || "A quiet morning"}
          </Text>
          {options}
          <Field
            label="Sample"
            value={value}
            onChange={setValue}
            placeholder="A quiet morning"
          />
        </>
      );
    case "Stack":
      return (
        <>
          <Stack gap={size === "Small" ? 4 : size === "Medium" ? 12 : 24}>
            {items.map((item) => (
              <Text
                key={item}
                style={{ ...corners(), backgroundColor: c.soft, padding: 12 }}
              >
                {item}
              </Text>
            ))}
          </Stack>
          {options}
        </>
      );
    case "Button":
      return (
        <>
          {(["primary", "secondary", "quiet", "destructive"] as const).map(
            (variant, i) => (
              <Button
                key={variant}
                size={
                  size === "Small"
                    ? "small"
                    : size === "Large"
                      ? "large"
                      : "medium"
                }
                variant={variant}
                loading={loading}
                disabled={!enabled}
                onPress={() => setValue(variant)}
              >
                {(i === 0 && caption.trim()) ||
                  ["Save changes", "Save draft", "Cancel", "Delete draft"][i]}
              </Button>
            ),
          )}
          {value && <Text>{value} pressed</Text>}
          <Field
            label="Primary label"
            value={caption}
            onChange={label}
            placeholder="Save changes"
          />
          {options}
          <Switch label="Loading" value={loading} onChange={setLoading} />
          {toggle}
        </>
      );
    case "Switch":
      return (
        <>
          <Switch
            label="Auto-save"
            value={auto}
            onChange={autosave}
            disabled={!enabled}
          />
          <Switch
            label="Offline access"
            disabled={!enabled}
            value={loading}
            onChange={setLoading}
          />
          {toggle}
        </>
      );
    case "Field":
      return (
        <>
          <Field
            label="Project name"
            value={project}
            onChange={rename}
            editable={enabled}
          />
          <Field
            label="Email address"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChange={write}
            editable={enabled}
            error={
              /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
                ? undefined
                : "Enter a complete email address."
            }
          />
          <Field
            label="Workspace ID"
            value="WS-1024"
            editable={false}
            onChange={() => {}}
          />
          <Button onPress={() => Keyboard.dismiss()}>Done</Button>
          {toggle}
        </>
      );
    case "Currency field": {
      return (
        <>
          <CurrencyField
            label="Amount (USD)"
            value={value}
            onChange={setValue}
            error={enabled ? undefined : "Check your entry and try again."}
          />
          <Button onPress={() => Keyboard.dismiss()}>Done</Button>
          <Button variant="quiet" onPress={() => setValue("")}>
            Clear
          </Button>
          <Switch
            label="Show error"
            value={!enabled}
            onChange={(v) => setEnabled(!v)}
          />
        </>
      );
    }
    case "Tabs":
      return (
        <>
          <Text kind="label-md">{tab.label}</Text>
          <Tabs
            variant={variant}
            options={tabOptions}
            value={selected}
            onChange={(v) => choose({ ...choice, [variant]: v })}
          />
          <Text kind="body-sm">
            {(tab.views as Record<string, string>)[selected]}
          </Text>
          <SegmentedControl
            label="Variant"
            options={["segmented", "underline", "pill"] as const}
            value={variant}
            onChange={changeVariant}
          />
        </>
      );
    case "Status":
      return (
        <>
          <Status tone={tone}>
            {
              {
                success: "Trip saved.",
                info: "Draft available offline.",
                warning: "No connection. Your draft is safe.",
                error: "Could not save. Try again.",
              }[tone]
            }
          </Status>
          <Tabs
            options={["success", "info", "warning", "error"] as const}
            value={tone}
            onChange={setTone}
          />
        </>
      );
    case "Dialog":
    case "Canvas": {
      const Panel = name === "Dialog" ? Dialog : Canvas;
      return (
        <>
          <Button onPress={() => show(true)}>{`Open ${name}`}</Button>
          <Panel
            topInset={insets.top}
            bottomInset={insets.bottom}
            visible={visible}
            title="Trip details"
            onClose={() => show(false)}
          >
            <Field
              label="Destination"
              value={value}
              onChange={setValue}
              placeholder="Lisbon"
            />
          </Panel>
          {value && <Text>{value}</Text>}
        </>
      );
    }
  }
}

function ListDemo({ open }: { open: (name: string) => void }) {
  const c = useColors();
  const [variant, change] = useState("Navigation");
  const [selected, select] = useState<Record<string, boolean>>({});
  return (
    <>
      <List
        separatorInset={variant === "Navigation" ? 48 : 16}
        style={{ backgroundColor: c.soft }}
      >
        {variant === "Navigation"
          ? (
              [
                "Button",
                "Checkbox",
                "Tabs",
                "Date picker",
                "Card",
                "Switch",
                "Slider",
                "Dropdown",
              ] as const
            ).map((title) => {
              const Glyph = components[title];
              return (
                <ListItem key={title} title={title} onPress={() => open(title)}>
                  <Glyph size={20} color={c.brand} />
                </ListItem>
              );
            })
          : variant === "Activity"
            ? activity.map(([action, time]) => (
                <Stack
                  key={action}
                  gap={4}
                  style={{ paddingHorizontal: 16, paddingVertical: 10 }}
                >
                  <Text>{action}</Text>
                  <Text kind="caption" style={{ color: c.mute }}>
                    {time}
                  </Text>
                </Stack>
              ))
            : documents.map((title) => (
                <View key={title} style={{ paddingHorizontal: 16 }}>
                  <Checkbox
                    label={title}
                    checked={!!selected[title]}
                    onChange={(v) =>
                      select((prev) => ({ ...prev, [title]: v }))
                    }
                  />
                </View>
              ))}
      </List>
      <SegmentedControl
        label="Row type"
        options={["Navigation", "Activity", "Selectable"]}
        value={variant}
        onChange={change}
      />
    </>
  );
}
