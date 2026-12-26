import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
for (const platform of ["web", "native"]) {
  const web = platform === "web",
    app = web ? "apps/playground-web/src/" : "apps/playground-native/",
    pkg = "packages/" + platform + "/";
  const files = {},
    map = {};
  function register(names, paths) {
    const resolved = paths.map((file) =>
      file.startsWith("packages/") || file.startsWith("apps/")
        ? file
        : app + file,
    );
    for (const path of resolved) {
      if (path in files) continue;
      const code = readFileSync(resolve(root, path), "utf8");
      if (code.length > 160000 || /data:[^;]{1,64};base64,/.test(code))
        throw Error("Unexpected embedded asset in " + path);
      files[path] = code;
    }
    for (const name of names.split("|")) map[name] = [...new Set(resolved)];
  }
  function component(names, implementation, usage, styles = "style") {
    register(names, [
      pkg + "src/" + implementation + ".tsx",
      usage + ".tsx",
      ...(web ? [pkg + styles + ".css"] : []),
    ]);
  }
  const core = "packages/core/src/index.ts";
  register(
    web ? "Type scale" : "Typography",
    web ? ["TypeScale.tsx", "TypeScale.css", core] : ["App.tsx", core],
  );
  register("Spacing|Border radius|Elevation", [
    web ? "main.tsx" : "App.tsx",
    core,
  ]);
  register(
    "Colors",
    web ? ["ColorGuide.tsx", "ColorGuide.css", core] : ["App.tsx", core],
  );
  register(
    "Motion",
    web
      ? ["Buttons.tsx", pkg + "src/motion.ts"]
      : ["Examples.tsx", pkg + "src/primitives.tsx"],
  );
  register(
    "Icons",
    web
      ? ["FeedbackGallery.tsx", pkg + "src/Feedback.tsx"]
      : ["IconGallery.tsx", "iconSvg.ts"],
  );
  component(
    "Line chart|Horizontal bar chart|Stacked bar chart|Bar chart|Pie chart",
    "Charts",
    web ? "ChartsGallery" : "ChartExamples",
    "Charts",
  );
  component(
    web
      ? "Checkbox|RadioGroup|SegmentedControl|Chip|Slider|Dropdown|TextArea|DatePicker|Breadcrumbs"
      : "Checkbox|Radio group|Segmented control|Chip|Slider|Dropdown|Date picker",
    "Controls",
    web ? "ControlsGallery" : "Examples",
    "Controls",
  );
  register(
    "Team access|Shared documents|Project dashboard|Create a project",
    web
      ? [
          "Workflows.tsx",
          "Workflows.css",
          "apps/playground-native/workflowModel.ts",
          "apps/playground-native/gallery-data.ts",
          "useWorkspace.ts",
        ]
      : [
          "Workflows.tsx",
          "workflowModel.ts",
          "gallery-data.ts",
          "Workspace.tsx",
        ],
  );
  register(
    "Command Palette",
    web
      ? [
          "CommandPalette.tsx",
          pkg + "src/CommandMenu.tsx",
          pkg + "CommandMenu.css",
          "packages/core/src/commandScore.ts",
        ]
      : ["CommandPalette.tsx", "packages/core/src/commandScore.ts"],
  );
  register(
    "My tasks",
    web
      ? ["Tasks.tsx", "Tasks.css", "useWorkspace.ts"]
      : ["Tasks.tsx", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Studio calendar",
    web
      ? ["Calendar.tsx", "Calendar.css", "useWorkspace.ts"]
      : ["Calendar.tsx", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Client pipeline",
    web
      ? [
          "Pipeline.tsx",
          "Pipeline.css",
          "apps/playground-native/deals.ts",
          "useWorkspace.ts",
        ]
      : ["Pipeline.tsx", "deals.ts", "Workspace.tsx"],
  );
  register(
    "Store analytics",
    web
      ? ["Analytics.tsx", "Analytics.css", "traffic.ts", "useWorkspace.ts"]
      : ["Analytics.tsx", "Workspace.tsx"],
  );
  register(
    "Finance tracker",
    web
      ? [
          "Finance.tsx",
          "Finance.css",
          "apps/playground-native/ledger.ts",
          "useWorkspace.ts",
        ]
      : ["Finance.tsx", "ledger.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Family office",
    web
      ? [
          "Family.tsx",
          "Family.css",
          "apps/playground-native/holdings.ts",
          "useWorkspace.ts",
        ]
      : ["Family.tsx", "holdings.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Blog editor",
    web
      ? [
          "Editor.tsx",
          "Editor.css",
          "apps/playground-native/posts.ts",
          "apps/playground-native/photos.ts",
          "useWorkspace.ts",
        ]
      : ["Editor.tsx", "posts.ts", "photos.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Travel & stays",
    web
      ? [
          "Travel.tsx",
          "Booking.tsx",
          "Travel.css",
          "apps/playground-native/stays.ts",
          "apps/playground-native/photos.ts",
          "useWorkspace.ts",
        ]
      : ["Travel.tsx", "stays.ts", "photos.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Listing & reservation",
    web
      ? [
          "Booking.tsx",
          "Travel.tsx",
          "Travel.css",
          "apps/playground-native/stays.ts",
          "apps/playground-native/photos.ts",
          "useWorkspace.ts",
        ]
      : ["Booking.tsx", "stays.ts", "photos.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Support inbox",
    web
      ? [
          "Inbox.tsx",
          "Inbox.css",
          "apps/playground-native/mail.ts",
          "useWorkspace.ts",
        ]
      : ["Inbox.tsx", "mail.ts", "Workspace.tsx", "storage.ts"],
  );
  register(
    "Spending",
    web
      ? [
          "Spending.tsx",
          "Spending.css",
          "apps/playground-native/budget.ts",
          "useWorkspace.ts",
        ]
      : [
          "Spending.tsx",
          "budget.ts",
          "Workspace.tsx",
          "storage.ts",
          "stays.ts",
        ],
  );
  register(
    "Reader",
    web
      ? [
          "Reader.tsx",
          "Reader.css",
          "apps/playground-native/stories.ts",
          "apps/playground-native/photos.ts",
          "useWorkspace.ts",
        ]
      : [
          "Reader.tsx",
          "stories.ts",
          "photos.ts",
          "Workspace.tsx",
          "storage.ts",
        ],
  );
  if (web) {
    component("Buttons", "index", "Buttons");
    component("Field|Switch", "index", "ControlsGallery");
    component("Tabs", "Tabs", "ControlsGallery", "Tabs");
    component("CurrencyField", "index", "main");
    component("Canvas", "Canvas", "main");
    component("Status", "index", "FeedbackGallery");
    component(
      "Callout|Confirmation|Progress|Toast",
      "Feedback",
      "FeedbackGallery",
      "Feedback",
    );
    component("Card", "index", "CollectionsGallery");
    component(
      "Avatar|Accordion|Divider|ListItem",
      "Collections",
      "CollectionsGallery",
      "Collections",
    );
    register("Authentication", ["Authentication.tsx", "Authentication.css"]);
    register("Loading|Empty|Error", [
      "Patterns.tsx",
      "Patterns.css",
      "apps/playground-native/gallery-data.ts",
    ]);
    register("Project tracker", [
      "Kanban.tsx",
      "tickets.ts",
      "Kanban.css",
      "useWorkspace.ts",
    ]);
  } else {
    component(
      "Text|Stack|List item|Switch|Tabs|Field|Currency field|Status|Dialog|Button",
      "primitives",
      "App",
    );
    const marker = pkg + "src/SelectionMarker.tsx";
    register("Bottom navigation", [
      pkg + "src/BottomNavigation.tsx",
      "NavigationExample.tsx",
      marker,
    ]);
    register("Segmented control", [...map["Segmented control"], marker]);
    component("Card", "primitives", "Examples");
    component("Toast|Callout", "Feedback", "Examples");
    component(
      "Avatar|Accordion|Divider|Text area|Breadcrumbs|Confirmation|Progress",
      "Details",
      "MoreExamples",
    );
    register("Canvas", [
      pkg + "src/primitives.tsx",
      "App.tsx",
      pkg + "src/sheet.ts",
    ]);
    register("Authentication|Loading|Empty|Error", [
      "Patterns.tsx",
      "gallery-data.ts",
    ]);
    register("Project tracker", ["Kanban.tsx", "storage.ts"]);
  }
  const data =
    "export const files: Record<string,string> = " +
    JSON.stringify(files, null, 2) +
    ";\nexport const examples: Record<string,string[]> = " +
    JSON.stringify(map, null, 2) +
    ";\n";
  const out = resolve(root, app + "sources.generated.ts");
  if (!existsSync(out) || readFileSync(out, "utf8") !== data)
    writeFileSync(out, data);
}
