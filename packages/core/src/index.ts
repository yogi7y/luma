export const themes = {
  "Sage Light": {
    dark: false,
    paper: "#faf6ef",
    desk: "#f1ebe2",
    ink: "#212d25",
    mute: "#635e54",
    soft: "#efeae1",
    line: "#817d72",
    edge: "#dfd9cd",
    grey: "#817d72",
    on: "#ffffff",
    accent: "#6b7f6e",
    brand: "#496451",
  },
  "Rose Light": {
    dark: false,
    paper: "#ffffff",
    desk: "#f2f2f3",
    ink: "#222222",
    mute: "#676767",
    soft: "#f6f6f6",
    line: "#919191",
    edge: "#ebebeb",
    grey: "",
    on: "#ffffff",
    accent: "#ff385c",
    brand: "#d50c45",
  },
  "Rose Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#ff385c",
    brand: "#ff879f",
  },
  "Pine Light": {
    dark: false,
    paper: "#f9faf6",
    desk: "#e6ece6",
    ink: "#132e26",
    mute: "#53665d",
    soft: "#eaf1eb",
    line: "#71857d",
    edge: "#d7e2da",
    grey: "#71857d",
    on: "#ffffff",
    accent: "#357361",
    brand: "#195440",
  },
  "Graphite Light": {
    dark: false,
    paper: "#ffffff",
    desk: "#f2f2f3",
    ink: "#222222",
    mute: "#676767",
    soft: "#f6f6f6",
    line: "#919191",
    edge: "#ebebeb",
    grey: "",
    on: "#ffffff",
    accent: "#444444",
    brand: "#222222",
  },
  "Graphite Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#444444",
    brand: "#f0f0f0",
  },
  "Clay Dark": {
    dark: true,
    paper: "#212123",
    desk: "#131315",
    ink: "#f8f8f8",
    mute: "#b6b6b6",
    soft: "#303032",
    line: "#828285",
    edge: "#3c3c3e",
    grey: "",
    on: "#171719",
    accent: "#ad8255",
    brand: "#e2c197",
  },
  "Catppuccin Mocha": {
    dark: true,
    paper: "#1e1e2e",
    desk: "#11111b",
    ink: "#cdd6f4",
    mute: "#a6adc8",
    soft: "#313244",
    line: "#9399b2",
    edge: "#45475a",
    grey: "#9399b2",
    on: "#171719",
    accent: "#cba6f7",
    brand: "#cba6f7",
  },
};
export const roles = {
  display: [36, 44, 34, 40, 700],
  "heading-xl": [32, 40, 28, 34, 700],
  "heading-lg": [24, 30, 22, 28, 600],
  "heading-md": [20, 26, 20, 26, 600],
  "heading-sm": [16, 22, 16, 22, 600],
  "body-lg": [18, 28, 18, 28, 400],
  "body-md": [16, 24, 16, 24, 400],
  "body-sm": [14, 20, 14, 20, 400],
  "label-lg": [16, 22, 16, 22, 600],
  "label-md": [14, 20, 14, 20, 600],
  "label-sm": [12, 16, 12, 16, 600],
  caption: [13, 18, 13, 18, 400],
  "metric-lg": [40, 48, 36, 44, 700],
  "metric-md": [32, 40, 28, 34, 600],
  "metric-sm": [24, 30, 22, 28, 600],
  "code-md": [14, 22, 14, 22, 400],
  "code-sm": [12, 18, 12, 18, 400],
} as const;
export type Theme = keyof typeof themes;
export type Role = keyof typeof roles;
export const themeNames = Object.keys(themes) as Theme[];
export const roleNames = Object.keys(roles) as Role[];
export const spacing = [2, 4, 8, 12, 16, 24, 32, 48, 64];
export const defaultRadius = 17;
export const radii = [4, 8, 12, 14, defaultRadius, 20, 24, 28, 32];
export function typography(role: Role, mobile = false) {
  const t = roles[role],
    fontSize = t[mobile ? 2 : 0];
  return {
    fontSize,
    lineHeight: t[mobile ? 3 : 1],
    fontWeight: t[4],
    letterSpacing: /^(heading|metric|display)/.test(role)
      ? fontSize * (fontSize > 24 ? -0.035 : fontSize > 17 ? -0.02 : 0)
      : 0,
  };
}
export type Variant = "primary" | "secondary" | "quiet" | "destructive";
export interface ActionProps {
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
}
export interface ChoiceProps<T extends string = string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}
export interface ValueProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}
export type Tone = "success" | "warning" | "error" | "info";
function channels(hex: string) {
  return hex
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16));
}
function brightness(hex: string) {
  const [r, g, b] = channels(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function tint(base: string, color: string, percent = 10) {
  const c = channels(color);
  return (
    "#" +
    channels(base)
      .map((v, i) =>
        Math.round((v * (100 - percent) + c[i] * percent) / 100)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export function palette(name: Theme) {
  const t = themes[name];
  const floating = t.dark ? tint(t.paper, t.soft, 200 / 3) : t.paper;
  const [danger, warn, info, good] = t.dark
    ? ["#ffa49b", "#ffd37e", "#94caff", "#8be0b7"]
    : ["#ad3029", "#825000", "#175b9c", "#116548"];
  return {
    ...t,
    danger,
    warn,
    info,
    good,
    success: good,
    error: danger,
    warning: warn,
    focus: t.brand,
    shadow: "#000000",
    raised: t.dark ? tint(t.paper, t.soft, 100 / 3) : t.paper,
    floating,
    "selection-fill": tint(floating, t.brand, 20),
    overlay: t.dark ? t.soft : t.paper,
    "background-elevated": t.paper,
    "background-selected": tint(t.paper, t.brand),
    "selection-indicator": t.brand,
    "selection-content": t.ink,
    "background-hover": t.soft,
    "overlay-scrim": "#11151b55",
    "text-inverse": t.paper,
    "action-destructive-background": danger,
    "text-disabled": t.mute,
    "feedback-success-tint": tint(t.paper, "#1da56f"),
    "feedback-warning-tint": tint(t.paper, "#f2ad18", 15),
    "feedback-info-tint": tint(t.paper, "#2692eb"),
    "feedback-error-tint": tint(t.paper, "#ee5959"),
    "chart-primary": t.brand,
    "chart-comparison": t.mute,
  };
}
export const accentScales = {
  Sage: [
    "#edf5ed",
    "#cbd6cc",
    "#aab8ab",
    "#8a9b8c",
    "#6b7f6e",
    "#5a715f",
    "#496451",
    "#304938",
    "#182f21",
  ],
  Rose: [
    "#ffe9ed",
    "#ffbbc7",
    "#ff879f",
    "#ff6680",
    "#ff385c",
    "#ea2650",
    "#d50c45",
    "#9d0836",
    "#690525",
  ],
  Pine: [
    "#e3f6ee",
    "#b7d4c8",
    "#8cb3a4",
    "#619282",
    "#357361",
    "#276350",
    "#195440",
    "#103d2f",
    "#08271e",
  ],
  Graphite: [
    "#fefefe",
    "#f7f7f7",
    "#f0f0f0",
    "#959595",
    "#444444",
    "#333333",
    "#222222",
    "#141414",
    "#080808",
  ],
  Clay: [
    "#fcf0e2",
    "#efd8bd",
    "#e2c197",
    "#c7a175",
    "#ad8255",
    "#916a43",
    "#765331",
    "#5c3e20",
    "#432910",
  ],
  Mauve: [
    "#f7efff",
    "#ecddfd",
    "#e2cafb",
    "#d6b8f9",
    "#cba6f7",
    "#a784d1",
    "#8563ac",
    "#644388",
    "#452566",
  ],
};

const groups = {
  Surfaces: [
    ["desk", "Background", "Sits behind the page canvas."],
    ["paper", "Canvas", "Fills pages, cards and dialogs."],
    ["background-elevated", "Elevated surface", "Fills menus and popovers."],
    ["soft", "Subtle surface", "Groups related items with a tint."],
    [
      "background-selected",
      "Selected surface",
      "Marks the selected item.",
      "Action 10%",
    ],
    [
      "selection-fill",
      "Selection fill",
      "Tints the active tab or segment behind its marker.",
      "Action 20%",
    ],
    [
      "background-hover",
      "Hover surface",
      "Highlights the item under the pointer.",
    ],
    ["overlay-scrim", "Overlay", "Dims content behind dialogs.", "Dark 33%"],
  ],
  "Text & borders": [
    ["ink", "Primary text", "Sets headings and body text."],
    ["mute", "Secondary text", "Sets hints, dates and captions."],
    ["text-inverse", "Inverse text", "Sets text on contrasting fills."],
    [
      "selection-indicator",
      "Selection indicator",
      "Marks the selected option with a short line.",
    ],
    [
      "selection-content",
      "Selected text",
      "Keeps icons and labels readable on selected options.",
    ],
    ["line", "Control border", "Outlines fields and controls."],
    ["edge", "Divider", "Separates rows and sections."],
  ],
  "Brand & actions": [
    ["accent", "Brand accent", "Highlights details like saved icons."],
    ["brand", "Action", "Fills primary buttons."],
    ["on", "On action", "Colors primary button labels."],
    [
      "action-destructive-background",
      "Destructive action",
      "Marks actions like Delete or Remove.",
    ],
    ["focus", "Focus", "Marks the focused control."],
    ["text-disabled", "Disabled", "Identifies unavailable controls."],
  ],
  Feedback: [
    ["good", "Success", "Confirms a completed action."],
    [
      "feedback-success-tint",
      "Success subtle",
      "Tints success messages.",
      "Green 10%",
    ],
    ["warn", "Warning", "Flags risks before you proceed."],
    [
      "feedback-warning-tint",
      "Warning subtle",
      "Tints warning messages.",
      "Amber 15%",
    ],
    ["danger", "Error", "Flags errors that need fixing."],
    ["feedback-error-tint", "Error subtle", "Tints error messages.", "Red 10%"],
    ["info", "Information", "Highlights notes and updates."],
    [
      "feedback-info-tint",
      "Information subtle",
      "Tints informational notes.",
      "Blue 10%",
    ],
  ],
  "Data visualization": [
    ["chart-primary", "Primary series", "Shows the main values in a chart."],
    [
      "chart-comparison",
      "Comparison series",
      "Shows a target, baseline or earlier period.",
    ],
  ],
} as const;
export function colorGuide(name: Theme) {
  const t = palette(name);
  const family =
    name === "Catppuccin Mocha"
      ? "Mauve"
      : (name.split(" ")[0] as keyof typeof accentScales);
  const neutrals = [
    t.paper,
    t.soft,
    t.desk,
    t.edge,
    t.line,
    t.dark ? "#919196" : "#757578",
    t.mute,
    t.ink,
    name === "Rose Light" || name === "Graphite Light" ? "#efefef" : t.on,
  ].sort((a, b) => brightness(b) - brightness(a));
  const ramps = [
    { name: "Neutral", colors: neutrals },
    { name: family, colors: accentScales[family] },
    { name: "Feedback", colors: [t.danger, t.warn, t.info, t.good] },
  ].map(({ name, colors }) => ({
    name,
    swatches: colors.map((color, i) => {
      const label =
        name === "Feedback"
          ? ["Red", "Amber", "Blue", "Green"][i] + " " + (t.dark ? 300 : 700)
          : String((i + 1) * 100);
      return {
        label,
        color,
        reference: name === "Feedback" ? label : name + " " + label,
      };
    }),
  }));
  const labels = new Map(
    ramps.flatMap((r) =>
      r.swatches
        .filter(
          (s) =>
            r.name !== family || s.color === t.accent || s.color === t.brand,
        )
        .map((s) => [s.color, s.reference] as const),
    ),
  );
  return {
    ramps,
    groups: Object.entries(groups).map(([name, entries]) => ({
      name,
      items: entries.map(([key, label, description, reference]) => ({
        key,
        label,
        description,
        color: t[key],
        reference: reference ?? labels.get(t[key]) ?? t[key],
      })),
    })),
  };
}
export const currency = (amount: number, code = "USD", locale = "en-US") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: code }).format(
    amount,
  );
export const formatDate = (date: Date, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
export const cleanAmount = (v: string) =>
  v.replace(/[^\d.]/g, "").match(/^\d*(?:\.\d{0,2})?/)![0];
export const otp = (v: string, length = 6) =>
  v.replace(/\D/g, "").slice(0, length);
export type Point = { label: string; value: number | null };
export function series(data: Point[], width: number, height: number) {
  const values = data.map((p) => p.value ?? 0),
    min = Math.min(0, ...values),
    max = Math.max(0, ...values);
  let path = "";
  const points = data.map(({ value, label }, i) => {
    const x = (width * i) / Math.max(1, data.length - 1),
      y = (height * (max - (value ?? 0))) / (max - min || 1);
    if (value !== null) {
      const prev = data[i - 1]?.value;
      if (prev == null) path += "M" + x + " " + y;
      else {
        const mid = x - width / (data.length - 1) / 2;
        path +=
          "C" +
          [mid, (height * (max - prev)) / (max - min || 1), mid, y, x, y].join(
            " ",
          );
      }
    }
    return { x, y, value, label };
  });
  return { points, path };
}

export { commandScore } from "./commandScore.js";

export const pipelineColors = [
  "#777e90",
  "#367de3",
  "#9960d5",
  "#dc8b13",
  "#159561",
  "#d65757",
] as const;
export const allocationColors = (brand: string) => [
  brand,
  "#318798",
  "#6276bd",
  "#bd863c",
  "#8d73a7",
  "#789758",
];
export type AllocationProps = {
  label: string;
  data: readonly { label: string; value: number; color: string }[];
  onSelect?: (index: number) => void;
};
export function allocationSegments(data: AllocationProps["data"]) {
  const total = data.reduce(
    (sum, d) => sum + (Number.isFinite(d.value) && d.value > 0 ? d.value : 0),
    0,
  );
  let start = 0;
  return data
    .map((d, index) => {
      const share =
        total && Number.isFinite(d.value) ? Math.max(0, d.value) / total : 0;
      const segment = { ...d, start, share, index };
      start += share;
      return segment;
    })
    .filter((d) => d.share > 0);
}

export const wealthColors = (brand: string, ink: string) => [
  brand,
  tint(ink, "#cd9246", 82),
  tint(ink, "#5796ae", 84),
  "#ac82b4",
  "#bd7060",
];
