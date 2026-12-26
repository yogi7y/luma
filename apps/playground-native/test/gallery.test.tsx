// @vitest-environment jsdom
import React, { type PropsWithChildren } from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  render,
  act,
  screen,
  within,
  cleanup,
  fireEvent,
} from "@testing-library/react";
import { Clipboard, Keyboard, useWindowDimensions } from "react-native";
import { readLocal, writeLocal } from "../storage";
import { themeNames } from "@luma/core";
import App from "../App";

vi.mock("expo-file-system", () => {
  const files = new Map<string, string>();
  return {
    Paths: { document: "" },
    File: class {
      constructor(
        _: unknown,
        public name: string,
      ) {}
      get exists() {
        return files.has(this.name);
      }
      textSync() {
        return files.get(this.name);
      }
      writeSync(value: string) {
        files.set(this.name, value);
      }
    },
  };
});
vi.mock("react-native-svg", () => ({
  default: "svg",
  Path: "path",
  Circle: "circle",
}));
vi.mock("../../../packages/native/node_modules/react-native-svg", () => ({
  default: "svg",
  Polyline: "polyline",
  Line: "line",
  Circle: "circle",
  Rect: "rect",
  Path: "path",
}));
vi.mock("@luma/native", () => import("../../../packages/native/src/index"));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34 }),
  SafeAreaView: "div",
  SafeAreaProvider: "div",
}));
vi.mock("@expo-google-fonts/figtree", () => ({
  Figtree_400Regular: 1,
  Figtree_600SemiBold: 2,
  Figtree_700Bold: 3,
  useFonts: () => [true, null],
}));
vi.mock(
  "lucide-react-native",
  () =>
    new Proxy(
      {},
      {
        has: (_, key) => typeof key === "string" && /^[A-Z]/.test(key),
        get: (_, key) =>
          typeof key === "string" && /^[A-Z]/.test(key)
            ? () => null
            : undefined,
      },
    ),
);
vi.mock("react-native", () => {
  function checkNativeText(children: React.ReactNode) {
    React.Children.forEach(children, (child) => {
      if (
        (typeof child === "string" && child.length > 0) ||
        typeof child === "number"
      )
        throw new Error(
          "Native View cannot render bare text: " + JSON.stringify(child),
        );
    });
  }
  const View = ({
    children,
    style,
    accessibilityRole,
  }: PropsWithChildren<{
    style?: { width?: number; alignSelf?: string; flexDirection?: string };
    accessibilityRole?: string;
  }>) => {
    checkNativeText(children);
    return (
      <div
        data-direction={
          Array.isArray(style)
            ? Object.assign({}, ...style).flexDirection
            : style?.flexDirection
        }
        data-width={style?.width}
        data-align={style?.alignSelf}
        data-role={accessibilityRole}
      >
        {children}
      </div>
    );
  };
  return {
    View,
    Image: ({
      style,
    }: {
      style: { width: string | number; height: number };
    }) => <img alt="" data-w={style.width} data-h={style.height} />,
    useWindowDimensions: vi.fn(() => ({
      width: 402,
      height: 874,
      fontScale: 1,
      scale: 3,
    })),
    Linking: {
      getInitialURL: async () => null,
      addEventListener: () => ({ remove() {} }),
    },
    Clipboard: { setString: vi.fn() },
    FlatList: ({
      data,
      renderItem,
    }: {
      data: string[];
      renderItem: (p: { item: string }) => React.ReactNode;
    }) => (
      <div>
        {data.map((item, i) => (
          <div key={i}>{renderItem({ item })}</div>
        ))}
      </div>
    ),
    ScrollView: ({ children }: PropsWithChildren) => {
      checkNativeText(children);
      return <div data-scroll="">{children}</div>;
    },
    KeyboardAvoidingView: View,
    Text: ({ children }: PropsWithChildren) => <span>{children}</span>,
    StatusBar: () => null,
    StyleSheet: { hairlineWidth: 1 },
    Platform: { OS: "ios" },
    PanResponder: { create: () => ({ panHandlers: {} }) },
    Keyboard: {
      dismiss: vi.fn(),
      isVisible: vi.fn(() => false),
      addListener: vi.fn(() => ({ remove: vi.fn() })),
    },
    Animated: {
      View,
      Value: class {
        setValue() {}
        interpolate() {
          return 0;
        }
      },
    },
    AccessibilityInfo: {
      isReduceMotionEnabled: async () => true,
      addEventListener: () => ({ remove() {} }),
    },
    Modal: ({ visible, children }: PropsWithChildren<{ visible: boolean }>) =>
      visible ? <div role="dialog">{children}</div> : null,
    Pressable: ({
      children,
      onPress,
      accessibilityLabel,
      testID,
      accessibilityState,
      disabled,
    }: PropsWithChildren<{
      onPress: () => void;
      accessibilityLabel?: string;
      testID?: string;
      accessibilityState?: { selected?: boolean };
      disabled?: boolean;
    }>) => (
      <button
        aria-label={accessibilityLabel}
        data-testid={testID}
        aria-pressed={accessibilityState?.selected}
        disabled={disabled}
        onClick={onPress}
      >
        {children}
      </button>
    ),
    TextInput: ({
      accessibilityLabel,
      value,
      onChangeText,
    }: {
      accessibilityLabel: string;
      value: string;
      onChangeText: (s: string) => void;
    }) => (
      <input
        aria-label={accessibilityLabel}
        value={value}
        onChange={(e) => onChangeText(e.target.value)}
      />
    ),
  };
});
afterEach(() => {
  cleanup();
  writeLocal("theme", "Sage Light");
  writeLocal("kanban", null);
  writeLocal("tasks", null);
  writeLocal("calendar", null);
  writeLocal("pipeline", null);
  writeLocal("finance", null);
  writeLocal("family", null);
  writeLocal("posts", null);
  writeLocal("stays", null);
  writeLocal("inbox", null);
  writeLocal("budget", null);
  writeLocal("reader", null);
  vi.useRealTimers();
});
function current() {
  return within(screen.queryAllByRole("dialog").at(-1) ?? document.body);
}
function tap(name: string) {
  fireEvent.click(current().getByRole("button", { name }));
}
for (const theme of ["Sage Light", "Rose Dark"]) {
  function mount() {
    render(<App />);
    if (theme === "Rose Dark") {
      tap("Change theme");
      tap(theme);
    }
    expect(screen.getByLabelText("Change theme")).toBeTruthy();
  }
  it(
    "compares checkbox sizes and keeps settings while inspecting in " + theme,
    () => {
      mount();
      tap("Checkbox");
      expect(current().getByText("Small · 18 pt")).toBeTruthy();
      expect(current().getByText("Default · 24 pt")).toBeTruthy();
      const rows = current().getAllByRole("button", { name: "Weekly digest" });
      expect(rows).toHaveLength(2);
      tap("Disabled");
      tap("Checkbox info");
      expect(current().getByText("default | small")).toBeTruthy();
      tap("Close");
      for (const row of rows) expect(row.hasAttribute("disabled")).toBe(true);
    },
  );
  it("dismisses only the top overlay on a backdrop tap in " + theme, () => {
    mount();
    tap("Bottom navigation");
    tap("Four");
    tap("Bottom navigation info");
    fireEvent.click(current().getByTestId("overlay-backdrop"));
    expect(current().queryByText("Props")).toBeNull();
    tap("Change theme");
    fireEvent.click(current().getByTestId("overlay-backdrop"));
    expect(current().queryByLabelText("Search Change theme")).toBeNull();
    expect(current().getAllByLabelText("Saved")).toHaveLength(2);
    fireEvent.click(current().getAllByLabelText("Add item")[0]);
    expect(current().getByLabelText("Close")).toBeTruthy();
    fireEvent.click(current().getByTestId("overlay-backdrop"));
    expect(current().getAllByLabelText("Saved")).toHaveLength(2);
  });
  it(
    "shows both navigation styles with a shared destination count in " + theme,
    () => {
      mount();
      tap("Bottom navigation");
      expect(current().getByText("Icons only")).toBeTruthy();
      expect(current().getByText("Icons and text")).toBeTruthy();
      expect(current().getAllByLabelText("Home")).toHaveLength(2);
      expect(current().queryByLabelText("Saved")).toBeNull();
      tap("Four");
      expect(current().getAllByLabelText("Saved")).toHaveLength(2);
      const search = current().getAllByLabelText("Search");
      fireEvent.click(search[1]);
      expect(search.map((b) => b.getAttribute("aria-pressed"))).toEqual([
        "false",
        "true",
      ]);
      const actions = current().getAllByLabelText("Add item");
      expect(actions).toHaveLength(2);
      fireEvent.click(actions[1]);
      tap("Close");
      tap("Primary action");
      tap("Three");
      expect(current().queryByLabelText("Add item")).toBeNull();
      expect(current().queryByLabelText("Saved")).toBeNull();
      expect(search[1].getAttribute("aria-pressed")).toBe("true");
    },
  );
  it("plays motion examples and copies a color in " + theme, () => {
    mount();
    tap("Motion");
    tap("Save");
    tap("Saved");
    tap("Alerts");
    tap("Delivery");
    expect(current().getByText("Free delivery in 2–4 days.")).toBeTruthy();
    tap("Close");
    tap("Back");
    tap("Colors");
    fireEvent.click(current().getAllByRole("button", { name: /^Copy / })[0]);
    expect(current().getByText(/Copied/)).toBeTruthy();
  });
  it("retries the project wizard with its original details in " + theme, () => {
    vi.useFakeTimers();
    mount();
    tap("Create a project");
    fireEvent.change(current().getByLabelText("Project name"), {
      target: { value: "Atlas" },
    });
    tap("Continue");
    tap("Review");
    tap("Simulate a failed save");
    tap("Create project");
    act(() => {
      vi.advanceTimersByTime(650);
    });
    tap("Try again");
    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(current().getByText("Project created")).toBeTruthy();
    expect(current().getByText("Atlas")).toBeTruthy();
  });
  it("resets file pagination when the scope changes in " + theme, () => {
    mount();
    tap("Shared documents");
    tap("Ready");
    tap("Next");
    expect(current().getByText("Roadmap")).toBeTruthy();
    tap("Starred");
    expect(current().getByText("Page 1 of 2")).toBeTruthy();
    expect(
      current()
        .getByRole("button", { name: "Previous" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });
  it("completes selected launch issues in " + theme, () => {
    mount();
    tap("Project dashboard");
    tap("P-41");
    tap("Mark done");
    tap("Done");
    expect(current().getByText("Review the onboarding flow")).toBeTruthy();
  });
  it("invites a local member in " + theme, () => {
    mount();
    tap("Team access");
    expect(current().getAllByLabelText(/^Role for /)).toHaveLength(8);
    expect(current().getByLabelText("Role for John Doe")).toBeTruthy();
    tap("Role for Alex Chen");
    tap("Admin");
    expect(current().getByText("Role updated for Alex Chen")).toBeTruthy();
    tap("Invite member");
    fireEvent.change(current().getByLabelText("Email address"), {
      target: { value: "new@example.com" },
    });
    tap("Invite");
    expect(current().getByText("9 members")).toBeTruthy();
  });
  it(
    "saves a reader highlight and resumes from the library in " + theme,
    () => {
      mount();
      tap("Reader");
      tap("Save");
      tap("Highlight");
      tap("Paragraph 1");
      tap("Done");
      tap("Library");
      tap("Highlights");
      tap("Learning to hear a forest");
      tap("Focus");
      tap("Leave focus");
      tap("Unsave");
      tap("Library");
      tap("Saved");
      expect(
        current().getByText("Bookmark a story to save it here."),
      ).toBeTruthy();
    },
  );
  it("changes spending limits and reviews expenses in " + theme, () => {
    mount();
    tap("Spending");
    tap("Budget");
    tap("Housing");
    fireEvent.change(current().getByLabelText("Housing monthly limit (₹)"), {
      target: { value: "0.50" },
    });
    expect(
      current()
        .getByRole("button", { name: "Save changes" })
        .hasAttribute("disabled"),
    ).toBe(true);
    fireEvent.change(current().getByLabelText("Housing monthly limit (₹)"), {
      target: { value: "40000" },
    });
    tap("Save changes");
    expect(current().getByText(/of ₹40,000/)).toBeTruthy();
    tap("Review");
    tap("Review Lunch delivery");
    expect(current().queryByText("Lunch delivery")).toBeNull();
  });
  it("keeps support reply and internal note separate in " + theme, () => {
    mount();
    tap("Support inbox");
    tap("Anika Mehta");
    fireEvent.change(current().getByLabelText("Message"), {
      target: { value: "Reply draft" },
    });
    tap("Note");
    fireEvent.change(current().getByLabelText("Message"), {
      target: { value: "Team draft" },
    });
    tap("Add note");
    expect(current().getByText("Team draft")).toBeTruthy();
    tap("Reply");
    expect(current().getByDisplayValue("Reply draft")).toBeTruthy();
    tap("Send reply");
    tap("Resolve");
    tap("Back");
    tap("Resolved");
    tap("Anika Mehta");
    expect(current().getByText("Reply draft")).toBeTruthy();
  });
  it("keeps matching task filters after saving in " + theme, () => {
    mount();
    tap("My tasks");
    tap("Filter tasks");
    tap("Project");
    tap("Personal");
    tap("Apply");
    tap("Add task");
    fireEvent.change(current().getByLabelText("Task name"), {
      target: { value: "Buy paper" },
    });
    tap("Save");
    expect(current().getByText("Buy paper")).toBeTruthy();
    expect(current().queryByText("Review the packaging proofs")).toBeNull();
  });
  it("browses saved stays and adjusts trip dates in " + theme, () => {
    mount();
    tap("Travel & stays");
    const photo = document.querySelector<HTMLImageElement>("img[data-w]")!;
    expect(Number(photo.dataset.h)).toBeCloseTo(Number(photo.dataset.w) / 1.07);

    tap("Saved");
    tap("Pool villa in Alibag");
    tap("Add dates");
    tap("Save dates");
    tap("Back to stays");
    tap("Save Alibag");
    expect(current().getByText("No stays found")).toBeTruthy();
  });
  it("reviews a three-night reservation in " + theme, () => {
    mount();
    tap("Listing & reservation");
    tap("Check availability");
    tap("Reserve");
    expect(current().getByText("Review your stay")).toBeTruthy();
    expect(current().getAllByText("₹24,600")).toHaveLength(2);
    tap("Done");
  });
  it(
    "groups icons with foundations and identifies the default radius in " +
      theme,
    () => {
      mount();
      const foundations = screen.getByText("Foundations").parentElement!;
      expect(within(foundations).getByText("Icons")).toBeTruthy();
      for (const label of [
        "List",
        "Select",
        "Search",
        "SearchField",
        "OTP field",
        "Skeleton",
      ])
        expect(screen.queryByText(label)).toBeNull();
      tap("Icons");
      tap("Show all icons");
      tap("heart");
      tap("32");
      tap("Copy SVG");
      expect(Clipboard.setString).toHaveBeenCalledWith(
        expect.stringContaining('width="32" height="32"'),
      );
      expect(
        current()
          .getByRole("button", { name: "heart" })
          .getAttribute("aria-pressed"),
      ).toBe("true");
      tap("Icons info");
      expect(current().getByText(/Lucide/)).toBeTruthy();
      tap("Close");
      tap("Back");
      tap("Border radius");
      expect(
        current().getByText("Default").parentElement?.textContent,
      ).toContain("17 pt");
    },
  );
  it(
    "filters, disables, cancels and clears the city dropdown in " + theme,
    () => {
      mount();
      tap("Dropdown");
      tap("City");
      const search = (value: string) =>
        fireEvent.change(current().getByLabelText("Search City"), {
          target: { value },
        });
      search("zzz");
      expect(current().getByText("No matches found")).toBeTruthy();
      tap("Clear search");
      expect(current().getByText("Madrid").closest("button")?.disabled).toBe(
        true,
      );
      search(" lon ");
      tap("London");
      expect(current().getByText("London")).toBeTruthy();
      tap("City");
      search("par");
      tap("Close");
      expect(current().getByText("London")).toBeTruthy();
      tap("Clear City");
      expect(current().getByText("Choose a city")).toBeTruthy();
    },
  );
  it("opens usage and props without resetting the demo in " + theme, () => {
    mount();
    tap("Button");
    expect(current().queryByText(/Name the action/)).toBeNull();
    tap("Save changes");
    tap("Button info");
    expect(current().getByText(/Name the action/)).toBeTruthy();
    expect(current().getByText("Props")).toBeTruthy();
    expect(current().getByText("Default · primary")).toBeTruthy();
    expect(current().getByText(/<Button loading/)).toBeTruthy();
    tap("Close");
    expect(current().getByText("primary pressed")).toBeTruthy();
    tap("Back");
    tap("Spacing");
    tap("Spacing info");
    expect(current().getByText("Usage")).toBeTruthy();
    tap("Close");
    tap("Back");
  });
  it("waits for the keyboard before opening Info in " + theme, () => {
    mount();
    tap("Text");
    const input = current().getByLabelText("Sample");
    fireEvent.change(input, { target: { value: "QA" } });
    vi.mocked(Keyboard.isVisible).mockReturnValueOnce(true);
    tap("Text info");
    expect(current().queryByText("Props")).toBeNull();
    expect(Keyboard.addListener).toHaveBeenCalledWith(
      "keyboardDidHide",
      expect.any(Function),
    );
    const listener = vi.mocked(Keyboard.addListener).mock.calls.at(-1)![1];
    act(() => listener({} as never));
    tap("Close");
    expect(current().getByLabelText("Sample")).toBe(input);
    expect((input as HTMLInputElement).value).toBe("QA");
  });
  it(
    "centers only the pie plot and keeps its caption and controls full width in " +
      theme,
    () => {
      mount();
      tap("Pie chart");
      const plot = document.querySelector('[data-role="adjustable"]')!;
      expect(plot.getAttribute("data-width")).toBe("200");
      expect(plot.getAttribute("data-align")).toBe("center");
      expect(plot.querySelector("svg")).toBeTruthy();
      for (const element of [
        current().getByText("Task share by team"),
        current().getAllByText("Design · 35 tasks · 48%")[0],
        current().getByRole("button", { name: "Previous" }),
      ]) {
        expect(element.closest('[data-width="200"]')).toBeNull();
      }
    },
  );
  it("inspects every chart and changes the visits period in " + theme, () => {
    mount();
    tap("Line chart");
    tap("90 days");
    expect(current().getByText("Visits in the last 90 days")).toBeTruthy();
    tap("Previous");
    tap("Next");
    tap("Back");
    for (const [name, initial, next] of [
      ["Bar chart", "Thu · 18 tasks", "Fri · 14 tasks"],
      ["Horizontal bar chart", "Design · 35 tasks", "Engineering · 26 tasks"],
      [
        "Stacked bar chart",
        "Thu · Design · 9 of 18 tasks",
        "Thu · Engineering · 6 of 18 tasks",
      ],
      ["Pie chart", "Design · 35 tasks · 48%", "Engineering · 26 tasks · 36%"],
    ]) {
      tap(name);
      expect(current().getAllByText(initial).length).toBeGreaterThan(0);
      tap("Next");
      expect(current().getAllByText(next).length).toBeGreaterThan(0);
      tap(name + " info");
      expect(current().getByText("Props")).toBeTruthy();
      tap("Close");
      tap("Back");
    }
  });
  it("opens additional controls and runs commands in " + theme, () => {
    mount();
    for (const label of [
      "Avatar",
      "Accordion",
      "Divider",
      "Text area",
      "Breadcrumbs",

      "Confirmation",
      "Progress",
    ]) {
      tap(label);
      tap(label + " info");
      expect(current().getByText("Example")).toBeTruthy();
      tap("Close");
      if (label === "Progress") {
        tap("Import next file");
        expect(current().getByText("4 of 5 files")).toBeTruthy();
      }
      if (label === "Confirmation") {
        tap("Delete draft");
        tap("Delete");
        expect(current().getByText("Draft deleted")).toBeTruthy();
      }
      if (label === "Accordion") {
        tap("What is a polygon?");
        expect(
          current().getByText("A closed shape with straight sides."),
        ).toBeTruthy();
      }
      tap("Back");
    }
    expect(screen.queryByText("Command menu")).toBeNull();
    expect(screen.queryByText("Tooltip")).toBeNull();
    tap("Tabs");
    tap("pill");
    tap("Unread");
    expect(current().getByText("3 unread conversations")).toBeTruthy();
    tap("underline");
    tap("Updates");
    expect(
      current().getByText("Maya updated the launch checklist."),
    ).toBeTruthy();
    tap("pill");
    expect(current().getByText("3 unread conversations")).toBeTruthy();
  });
  it("runs immersive pattern flows in " + theme, () => {
    vi.useFakeTimers();
    mount();
    tap("Authentication");
    expect(current().queryByLabelText("Authentication info")).toBeNull();
    const type = (name: string, value: string) =>
      fireEvent.change(current().getByLabelText(name), { target: { value } });
    tap("Sign in");
    expect(current().getByText("Enter a valid email address.")).toBeTruthy();
    type("Email", "demo@example.com");
    type("Password", "sample-data");
    tap("Show password");
    tap("Hide password");
    tap("Sign in");
    expect(
      (current().getByLabelText("Password") as HTMLInputElement).value,
    ).toBe("");
    act(() => vi.advanceTimersByTime(1100));
    tap("Reset demo");
    tap("Back");
    tap("Empty");
    tap("Create list");
    type("List name", "Weekend");
    tap("Save list");
    expect(current().getByText("Weekend")).toBeTruthy();
    tap("Back");
    tap("Error");
    tap("Try again");
    act(() => vi.advanceTimersByTime(1200));
    expect(current().getByText("Added the onboarding guide")).toBeTruthy();
    tap("Back");
    tap("Loading");
    act(() => vi.advanceTimersByTime(3000));
    expect(current().getByText("8 files loaded")).toBeTruthy();
  });
  it(
    "offers every theme without resetting the selected tab in " + theme,
    () => {
      mount();
      expect(screen.queryByLabelText("Theme")).toBeNull();
      tap("Bottom navigation");
      tap("Four");
      fireEvent.click(current().getAllByLabelText("Saved")[0]);
      tap("Change theme");
      for (const name of themeNames)
        expect(current().getByText(name)).toBeTruthy();
      tap("Graphite Light");
      expect(
        current().getAllByLabelText("Saved")[0].getAttribute("aria-pressed"),
      ).toBe("true");
      expect(readLocal("theme")).toBe(JSON.stringify("Graphite Light"));
    },
  );
  it(
    "copies a full source file while keeping the chart period in " + theme,
    () => {
      mount();
      tap("Line chart");
      tap("90 days");
      tap("View code for Line chart");
      tap("Copy code");
      expect(Clipboard.setString).toHaveBeenCalledWith(
        expect.stringContaining("export function TrendChart"),
      );
      expect(current().getByText("Copied")).toBeTruthy();
      tap("Close");
      expect(current().getByText("Visits in the last 90 days")).toBeTruthy();
    },
  );
  it("searches command actions and opens a destination in " + theme, () => {
    mount();
    tap("Command Palette");
    fireEvent.change(current().getByLabelText("Search commands"), {
      target: { value: "prjtr" },
    });
    tap("Actions");
    tap("Copy link");
    expect(Clipboard.setString).toHaveBeenCalledWith(
      "luma://applications/project-tracker",
    );
    tap("Open");
    expect(current().getByText("Workspace 2.0")).toBeTruthy();
  });
  it("preserves task navigation when switching themes from " + theme, () => {
    mount();
    tap("My tasks");
    expect(current().getByText("2/9")).toBeTruthy();
    expect(
      document.querySelector('[data-role="progressbar"] circle[transform]'),
    ).toBeTruthy();
    tap("Filter tasks");
    tap("Project");
    tap("Personal");
    tap("Apply");
    expect(
      current().getByLabelText("Filter tasks").getAttribute("aria-pressed"),
    ).toBe("true");
    tap("Filter tasks");
    tap("Reset");
    tap("Upcoming");
    tap("Change theme");
    tap(theme === "Rose Dark" ? "Sage Light" : "Rose Dark");
    expect(current().getByText("Gallery walk with Anika")).toBeTruthy();
    tap("Add task");
    fireEvent.change(current().getByLabelText("Task name"), {
      target: { value: "Send invite" },
    });
    tap("Save");
    expect(current().getByText("Send invite")).toBeTruthy();
    tap("Complete Send invite");
    tap("Undo");
    expect(current().getByText("Send invite")).toBeTruthy();
  });
  function expectCentered(title: string) {
    const slot = current().getAllByText(title)[0].parentElement!;
    expect(
      slot.previousElementSibling?.getAttribute("data-width"),
    ).toBeTruthy();
    expect(slot.previousElementSibling?.getAttribute("data-width")).toEqual(
      slot.nextElementSibling?.getAttribute("data-width"),
    );
  }
  it("balances pipeline headings in " + theme, () => {
    mount();
    tap("Client pipeline");
    expectCentered("Deals");
    tap("Add deal");
    expectCentered("New deal");
    tap("Back");
    tap("Copperleaf");
    expectCentered("Copperleaf");
    tap("Edit");
    expectCentered("Edit deal");
  });
  it("switches calendar views and confirms deletion in " + theme, () => {
    mount();
    tap("Studio calendar");
    tap("Month");
    tap("Week");
    tap("Next");
    tap("Today");
    tap("Add event");
    expectCentered("New event");
    fireEvent.change(current().getByLabelText("Event title"), {
      target: { value: "Studio visit" },
    });
    tap("Save");
    tap("Studio visit");
    expectCentered("Edit event");
    tap("Delete event");
    tap("Confirm deletion");
    expect(current().queryByText("Studio visit")).toBeNull();
  });
  it("opens a starred deal and saves a note in " + theme, () => {
    mount();
    tap("Client pipeline");
    tap("Starred");
    tap("Copperleaf");
    tap("Unstar");
    fireEvent.change(current().getByLabelText("Note"), {
      target: { value: "New terms" },
    });
    tap("Add");
    expect(current().getByText("New terms")).toBeTruthy();
    tap("Back");
    expect(current().queryByText("Copperleaf")).toBeNull();
  });
  it(
    "opens pipeline filters from the summary and shows people in " + theme,
    () => {
      mount();
      tap("Client pipeline");
      tap("Open pipeline");
      tap("Apply");
      tap("Contacts");
      expect(current().getByText("People")).toBeTruthy();
      expect(current().getByText("Copperleaf")).toBeTruthy();
      expect(current().queryByText(/₹/)).toBeNull();
      tap("All stages");
      tap("Reset");
    },
  );
  it(
    "masks finance balances, changes history and locks cards in " + theme,
    () => {
      mount();
      tap("Finance tracker");
      tap("Hide amounts");
      expect(screen.queryByText(/\$/)).toBeNull();
      tap("Show amounts");
      tap("History range");
      tap("Last 7 days");
      tap("Cards");
      fireEvent.click(current().getAllByText("Lock card")[0]);
      expect(current().getByText("Locked")).toBeTruthy();
      tap("Unlock card");
      expect(current().queryByText("Locked")).toBeNull();
    },
  );
  it(
    "opens family office allocations and saves a holding note in " + theme,
    () => {
      mount();
      tap("Family office");
      tap("Portfolio return");
      expect(current().getByText("Change in wealth")).toBeTruthy();
      tap("Overview");
      tap("Real assets");
      tap("Gold ETF");
      fireEvent.change(current().getByLabelText("Investment note"), {
        target: { value: "Review next quarter" },
      });
      tap("Save note");
      expect(current().getByText("Note saved")).toBeTruthy();
      tap("Performance");
      tap("3M");
      expect(current().getByText("Change in wealth")).toBeTruthy();
      tap("Entities");
      tap("Mehta Foundation");
      expect(current().getByText("Total wealth")).toBeTruthy();
    },
  );
  it(
    "previews, publishes and cancels changes to a published post in " + theme,
    () => {
      mount();
      tap("Blog editor");
      tap("A room that keeps time");
      tap("Change cover");
      tap("Forest cabin");
      tap("Preview");
      tap("Publish post");
      tap("A room that keeps time");
      fireEvent.change(current().getByLabelText("Post title"), {
        target: { value: "Unsaved copy" },
      });
      tap("Cancel");
      expect(current().queryByText("Unsaved copy")).toBeNull();
      tap("A room that keeps time");
      tap("Manage");
      tap("Unpublish");
      tap("A room that keeps time");
      tap("Delete post");
      tap("Delete permanently");
      expect(current().queryByText("A room that keeps time")).toBeNull();
    },
  );
  it("inspects store analytics in " + theme, () => {
    mount();
    tap("Store analytics");
    tap("Website");
    tap("notes.monsoon.studio");
    expect(current().getByText("8 online")).toBeTruthy();
    tap("Date range");
    tap("Last 7 days");
    tap("Pageviews");
    tap("Countries");
    tap("India");
    expect(current().getByText("Web search")).toBeTruthy();
    expect(current().getByText("Jun 24 – Jun 30")).toBeTruthy();
  });
  it("filters, creates, edits and reloads issues in " + theme, () => {
    mount();
    tap("Project tracker");
    tap("Board");
    tap("Change theme");
    tap(theme === "Rose Dark" ? "Sage Light" : "Rose Dark");
    expect(
      current()
        .getByRole("button", { name: "Board" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    tap("List");
    tap("Create issue");
    fireEvent.change(current().getByLabelText("Issue title"), {
      target: { value: "Review onboarding" },
    });
    tap("Create");
    tap("Change status of PRO-249, Todo");
    tap("Done");
    tap("Back");
    tap("Project tracker");
    tap("In progress · 3");
    tap("Search issues");
    fireEvent.change(current().getByLabelText("Search issues"), {
      target: { value: "PRO-248" },
    });
    expect(current().getByText("Build the workspace switcher")).toBeTruthy();
    fireEvent.change(current().getByLabelText("Search issues"), {
      target: { value: "PRO-249" },
    });
    expect(current().getByText("Review onboarding")).toBeTruthy();
    tap("Filter");
    tap("Priority");
    tap("High");
    tap("Apply");
    expect(current().getByText("No matching issues")).toBeTruthy();
    tap("Clear search and filters");
    expect(current().getByText("Build the workspace switcher")).toBeTruthy();
  });
  it("checks field validation and expandable cards in " + theme, () => {
    mount();
    tap("Field");
    expect(current().getByText("Enter a complete email address.")).toBeTruthy();
    fireEvent.change(current().getByLabelText("Email address"), {
      target: { value: "alex@example.com" },
    });
    expect(current().queryByText("Enter a complete email address.")).toBeNull();
    tap("Back");
    tap("Card");
    tap("Show more");
    expect(current().getByText("Each corner is a right angle.")).toBeTruthy();
    tap("Show less");
  });
  it(
    "keeps sheet actions available and long titles scrollable at maximum text size in " +
      theme,
    () => {
      const dimensions = vi.mocked(useWindowDimensions);
      const normal = dimensions();
      try {
        dimensions.mockReturnValue({ ...normal, fontScale: 3.5 });
        mount();
        tap("Dropdown");
        const title = current().getByRole("button", { name: "Dropdown" });
        expect(title.parentElement?.dataset.direction).toBe("column");
        tap("Dropdown info");
        const close = () => current().getByRole("button", { name: "Close" });
        expect(current().queryByText(/^(Expand|Collapse|Close)$/)).toBeNull();
        expect(close().closest("[data-scroll]")).toBeNull();
        expect(
          current().getByText("Dropdown").closest("[data-scroll]"),
        ).toBeTruthy();
        tap("Resize sheet");
        tap("Resize sheet");
        tap("Close");
        tap("City");
        fireEvent.change(current().getByLabelText("Search City"), {
          target: { value: "cop" },
        });
        expect(current().getByText("City").closest("[data-scroll]")).toContain(
          current().getByText("Copenhagen"),
        );
        tap("Copenhagen");
        expect(current().getByText("Copenhagen")).toBeTruthy();
      } finally {
        dimensions.mockReturnValue(normal);
      }
    },
  );
  it(
    "stacks whole tab choices at accessibility sizes without losing selection in " +
      theme,
    () => {
      const dimensions = vi.mocked(useWindowDimensions);
      const normal = dimensions();
      try {
        mount();
        tap("Tabs");
        const option = () =>
          current().getByRole("button", { name: "underline" });
        expect(option().parentElement?.dataset.direction).toBe("row");
        dimensions.mockReturnValue({ ...normal, fontScale: 1.95 });
        tap("underline");
        expect(option().parentElement?.dataset.direction).toBe("column");
        expect(option().getAttribute("aria-pressed")).toBe("true");
        tap("pill");
        expect(current().getByText("8 conversations")).toBeTruthy();
        dimensions.mockReturnValue(normal);
        tap("Unread");
        expect(option().parentElement?.dataset.direction).toBe("row");
        expect(
          current()
            .getByRole("button", { name: "pill" })
            .getAttribute("aria-pressed"),
        ).toBe("true");
      } finally {
        dimensions.mockReturnValue(normal);
      }
    },
  );
  it("opens each destination and returns to List item in " + theme, () => {
    mount();
    tap("List item");
    for (const title of [
      "Button",
      "Checkbox",
      "Tabs",
      "Date picker",
      "Card",
      "Switch",
      "Slider",
      "Dropdown",
    ]) {
      tap(title);
      expect(current().getByLabelText(title)).toBeTruthy();
      tap("Back");
      expect(current().getByLabelText("List item")).toBeTruthy();
    }
    tap("Activity");
    expect(current().getByText("Added the onboarding guide")).toBeTruthy();
    tap("Selectable");
    expect(current().getByText("Design review")).toBeTruthy();
  });
}
