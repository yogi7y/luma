// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./main";
import viewerCSS from "./ViewCode.css?raw";
import codeCSS from "./CodeBlock.css?raw";
import { applications } from "./Patterns";
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: true }),
  );
  vi.stubGlobal("scrollTo", vi.fn());
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe.each(["Sage Light", "Rose Dark"])("%s", (theme) => {
  function mount(page = "components") {
    history.replaceState(null, "", "#" + page);
    localStorage.setItem("theme", theme);
    const view = render(<App />);
    expect(
      view.container.querySelector(".luma")?.getAttribute("data-dark"),
    ).toBe(String(theme === "Rose Dark"));
    return userEvent.setup();
  }
  it.each(["components", "foundations"])(
    "matches every %s example to a unique floating source action",
    (page) => {
      mount(page);
      const headings = Array.from(
        document.querySelectorAll(
          page === "foundations" ? "h2 .inspect-title" : ".inspect-title",
        ),
        (el) => el.textContent!.trim(),
      );
      const actions = Array.from(
        document.querySelectorAll(".code-float"),
        (el) => el.getAttribute("aria-label")!.replace("View code for ", ""),
      );
      expect(actions.sort()).toEqual([...new Set(headings)].sort());
      expect(actions).toHaveLength(page === "components" ? 30 : 7);
    },
  );
  it.each([390, 1280])(
    "keeps the toolbar in flow and resets the source at %ipx",
    async (width) => {
      vi.stubGlobal("innerWidth", width);
      const style = document.createElement("style");
      style.textContent = viewerCSS + "\n" + codeCSS;
      document.head.append(style);
      try {
        for (const [page, name] of [
          ["applications/studio-calendar", "View code for Studio calendar"],
          ["patterns/command-palette", "View code for Command Palette"],
          ["components", "View code for Checkbox"],
          ["components", "Buttons"],
        ]) {
          const user = mount(page);
          const trigger = screen.getByRole("button", { name });
          trigger.focus();
          await user.keyboard("{Enter}");
          const bar = document.querySelector<HTMLElement>(
            ".lu-content .exampleCodeBar",
          )!;
          expect(["", "static"]).toContain(getComputedStyle(bar).position);
          const source = bar.nextElementSibling!;
          expect(source.tagName).toBe("PRE");
          expect(["", "visible"]).toContain(getComputedStyle(source).overflowY);
          if (page.includes("calendar")) {
            const view = bar.closest(".lu-content")!;
            view.scrollTop = 800;
            await user.click(
              screen.getByRole("combobox", { name: "Source file" }),
            );
            await user.keyboard("{End}{Enter}");
            expect(view.scrollTop).toBe(0);
            const full = (await import("./sources.generated")).files[
              "apps/playground-web/src/useWorkspace.ts"
            ];
            expect(view.querySelector("pre")?.textContent).toBe(full);
            await user.click(screen.getByLabelText("Copy code"));
            expect(await navigator.clipboard.readText()).toBe(full);
          }
          await user.keyboard("{Escape}");
          expect(document.activeElement).toBe(trigger);
          cleanup();
        }
      } finally {
        style.remove();
      }
    },
  );
  it("copies full component files and restores focus", async () => {
    const user = mount();
    const trigger = screen.getByRole("button", {
      name: "View code for Checkbox",
    });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await navigator.clipboard.readText()).toBe(
      (await import("./sources.generated")).files[
        "packages/web/src/Controls.tsx"
      ],
    );
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
  });
  it("marks only explicit approvals and routes Icons to Foundations", async () => {
    const user = mount();
    const marked = () => {
      for (const heading of document.querySelectorAll(".inspect-title")) {
        const mark = heading.querySelector(".approval .lucide-circle-check");
        expect(heading.getAttribute("aria-description")).toBe(
          mark ? "Approved" : null,
        );
        if (mark) expect(mark.getAttribute("fill")).toBe("var(--success)");
      }
      return Array.from(
        document.querySelectorAll(".inspect-title .approval"),
        (el) => el.parentElement?.textContent?.trim(),
      ).sort();
    };
    expect(marked()).toEqual(
      [
        "Buttons",
        "Checkbox",
        "RadioGroup",
        "Switch",
        "SegmentedControl",
        "Chip",
        "Slider",
        "Field",
        "Dropdown",
        "TextArea",
        "CurrencyField",
        "Canvas",
        "Status",
        "Callout",
        "DatePicker",
        "Breadcrumbs",
        "Card",
        "Tabs",
        "Toast",
        "Confirmation",
        "Progress",
        "ListItem",
        "Avatar",
        "Accordion",
        "Divider",
        "Pie chart",
        "Horizontal bar chart",
        "Bar chart",
      ].sort(),
    );
    for (const name of [
      "Tooltip",
      "Command menu",
      "Select",
      "SearchField",
      "Pagination",
      "Paginated table",
      "DateRange",
      "Skeleton",
      "List",
      "Table",
      "DataTable",
      "Filters",
      "Icons",
    ])
      expect(screen.queryByRole("heading", { name })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Field" }));
    expect(
      screen.getByText("Props").closest(".inspector-props")?.textContent,
    ).toContain("Required");
    await user.keyboard("{Escape}{Control>}k{/Control}icons{Enter}");
    expect(location.hash).toBe("#foundations");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Icons" }),
    );
    expect(marked()).toEqual(
      [
        "Type scale",
        "Colors",
        "Icons",
        "Spacing",
        "Border radius",
        "Elevation",
        "Motion",
      ].sort(),
    );
    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("region", { name: "Icon details" }).textContent,
    ).toContain("Lucide");
  });
  it("keeps category icons when filtering commands", async () => {
    const user = mount("foundations");
    await user.click(screen.getByRole("button", { name: "Search playground" }));
    const icon = (name: string) =>
      screen
        .getByRole("option", { name })
        .querySelector("svg[aria-hidden=true]")?.innerHTML;
    const sections = [
      "Foundations",
      "Components",
      "Patterns",
      "Applications",
    ].map(icon);
    expect(sections.every(Boolean)).toBe(true);
    expect(new Set(sections).size).toBe(4);
    expect(icon("Loading pattern")).toBe(sections[2]);
    expect(icon("Sage Light")).not.toBe(icon("Components"));
    await user.keyboard("DatePicker");
    expect(icon("DatePicker")).toBe(sections[1]);
  });
  it("uses the desktop scale, the ruler and radius specimens in matching frames", async () => {
    const user = mount("foundations");

    expect(document.querySelectorAll("#space .frame li")).toHaveLength(9);
    const sizes = (selector: string, prop: "borderRadius" | "width") =>
      Array.from(document.querySelectorAll<HTMLElement>(selector), (el) =>
        parseFloat(el.style[prop]),
      );
    expect(sizes("#radius .frame li i", "borderRadius")).toEqual([
      4, 8, 12, 14, 17, 20, 24, 28, 32,
    ]);
    expect(sizes("#space .frame li i", "width")).toEqual([
      2, 4, 8, 12, 16, 24, 32, 48, 64,
    ]);
    expect(sizes("#space .frame li i", "borderRadius")).toEqual([
      0.4, 0.8, 1.6, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4,
    ]);
    expect(
      document.querySelector("#radius strong")?.parentElement?.textContent,
    ).toContain("17 px");
    expect(screen.queryByText("Mobile")).toBeNull();
    expect(document.querySelectorAll("#scale .specRow")).toHaveLength(18);
    expect(screen.queryByText("Show all styles")).toBeNull();
    expect(screen.queryByPlaceholderText("Try your own text")).toBeNull();
    expect(screen.queryByText("Show all colors")).toBeNull();
    expect(screen.queryByLabelText("Expand colors")).toBeNull();
    expect(document.querySelectorAll(".cg .palette button")).toHaveLength(22);
    expect(document.querySelectorAll(".cg [data-token]")).toHaveLength(30);
    const themeSelect = screen.getByRole("combobox", { name: "Theme" });
    expect(themeSelect.tagName).toBe("INPUT");
    expect(screen.queryByLabelText("Clear Theme")).toBeNull();
    await user.click(themeSelect);
    expect(screen.getAllByRole("option")).toHaveLength(8);
    await user.keyboard("zzz");
    expect(screen.getByText("No matches")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(themeSelect);
    expect((themeSelect as HTMLInputElement).value).toBe(theme);
    expect(themeSelect.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowDown}mocha{Enter}");
    expect(document.activeElement).toBe(themeSelect);
    expect((themeSelect as HTMLInputElement).value).toBe("Catppuccin Mocha");
    expect(localStorage.getItem("theme")).toBe("Catppuccin Mocha");
    expect(document.querySelector("[data-theme-transition]")).toBeNull();
    await user.click(themeSelect);
    await user.click(screen.getByRole("option", { name: theme }));
    expect(localStorage.getItem("theme")).toBe(theme);
    await user.click(screen.getByText("Patterns"));
    expect(screen.getByRole("link", { name: /Loading/ })).toBeTruthy();
    await user.click(screen.getByText("Applications"));
    expect(
      within(screen.getByRole("list", { name: "Applications" })).getAllByRole(
        "link",
      ),
    ).toHaveLength(applications.length);
  });
  it("only transitions after changing themes and keeps edited data and focus", async () => {
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: false }),
    );
    const user = mount();
    const root = document.querySelector(".luma")!;
    expect(root.hasAttribute("data-theme-transition")).toBe(false);
    const field = screen.getByLabelText("Amount (USD)") as HTMLInputElement;
    await user.clear(field);
    await user.type(field, "42.50");
    const picker = screen.getByRole("combobox", { name: "Theme" });
    await user.click(picker);
    const next = theme === "Rose Dark" ? "Sage Light" : "Rose Dark";
    await user.keyboard(next + "{Enter}");
    expect(root.hasAttribute("data-theme-transition")).toBe(true);
    expect(document.activeElement).toBe(picker);
    expect(field.value).toBe("42.50");
    expect(window.scrollTo).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(root.hasAttribute("data-theme-transition")).toBe(false),
    );
    cleanup();
    render(<App />);
    expect(
      (screen.getByRole("combobox", { name: "Theme" }) as HTMLInputElement)
        .value,
    ).toBe(next);
    expect(document.querySelector("[data-theme-transition]")).toBeNull();
  });
  it("provides interactive samples and independent keyboard details", async () => {
    const user = mount();
    expect(document.querySelectorAll(".matrix button")).toHaveLength(20);
    expect(document.querySelectorAll(".matrix button:disabled")).toHaveLength(
      4,
    );
    expect(screen.getAllByText("Save draft")).toHaveLength(3);
    await user.click(screen.getAllByText("Save changes")[0]);
    const notice = screen.getByText("Changes saved").closest(".lu-toast");
    expect(notice).toBeTruthy();
    expect(notice?.closest("#buttons")).toBeNull();
    await user.click(screen.getAllByText("Save draft")[0]);
    expect(document.querySelectorAll(".lu-toast")).toHaveLength(1);
    expect(screen.getByText("Draft saved")).toBeTruthy();
    await user.click(screen.getByLabelText("Dismiss notification"));
    expect(document.querySelector(".lu-toast")).toBeNull();
    expect(
      screen.queryByRole("separator", { name: "Resize canvas" }),
    ).toBeNull();
    const fav = screen.getByLabelText("Favorite");
    await user.click(fav);
    const trigger = screen.getByRole("button", { name: "Buttons" });
    trigger.focus();
    await user.keyboard("{Enter}");
    const pane = screen.getByRole("region", { name: "Button details" });
    expect(pane.style.width).toBe(innerWidth / 2 + "px");
    expect(document.activeElement).toBe(
      screen.getByRole("separator", { name: "Resize canvas" }),
    );
    await user.click(within(pane).getByRole("combobox", { name: "Variant" }));
    await user.keyboard("destr{Enter}");
    expect(
      within(pane).getByText("Save changes").classList.contains("destructive"),
    ).toBe(true);
    expect(screen.queryByLabelText("Canvas theme")).toBeNull();
    expect(
      within(pane).queryByRole("button", {
        name: /Close canvas|Expand canvas/,
      }),
    ).toBeNull();
    expect(within(pane).getByLabelText("Copy code")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    expect(fav.getAttribute("aria-pressed")).toBe("true");
  });
  it("resizes by drag and keyboard, collapses and restores proportion with reduced motion", async () => {
    const user = mount();
    await user.click(screen.getByText("Floating"));
    const grip = screen.getByRole("separator", { name: "Resize canvas" });
    fireEvent.pointerDown(grip, { pointerId: 1, button: 0, clientX: 500 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 460 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 460 });
    expect(grip.getAttribute("aria-valuenow")).toBe(
      String(innerWidth / 2 + 40),
    );
    await user.keyboard("{ArrowLeft}{Home}");
    expect(grip.getAttribute("aria-valuetext")).toBe("Collapsed");
    await user.keyboard("{Enter}");
    expect(grip.getAttribute("aria-valuenow")).toBe(
      String(innerWidth / 2 + 64),
    );
    await user.keyboard("{End}");
    expect(grip.getAttribute("aria-valuenow")).toBe(String(innerWidth - 20));
    await user.keyboard("{End}");
    expect(grip.getAttribute("aria-valuenow")).toBe(
      String(innerWidth / 2 + 64),
    );
    await user.click(screen.getByRole("heading", { level: 1 }));
    expect(
      screen.queryByRole("separator", { name: "Resize canvas" }),
    ).toBeNull();
    await user.click(screen.getByText("Flush"));
    expect(grip.getAttribute("aria-valuemax")).toBe(String(innerWidth));
    expect(grip.getAttribute("aria-valuenow")).toBe(
      String(innerWidth / 2 + 64),
    );
  });
  it.each(["Authentication", "Loading", "Empty", "Error"])(
    "restores the %s link with Back and Escape",
    async (name) => {
      const user = mount("patterns");
      const link = () => screen.getByRole("link", { name: new RegExp(name) });
      for (const method of ["Back", "Escape"]) {
        await user.click(link());
        await screen.findByRole("main", { name: "Pattern preview" });
        expect(document.querySelector("header")).toBeNull();
        if (method === "Back") history.back();
        else await user.keyboard("{Escape}");
        await waitFor(() => expect(document.activeElement).toBe(link()));
      }
    },
  );
  it("navigates the pattern palette and copies its destination link", async () => {
    const user = mount("patterns/command-palette");
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
    await user.keyboard("prjtr{Control>}k{/Control}copy{Enter}");
    await waitFor(() => expect(screen.getByText("Copied link")).toBeTruthy());
    expect(await navigator.clipboard.readText()).toBe(
      new URL("#applications/project-tracker", location.href).href,
    );
    await user.keyboard("{Control>}k{/Control}{Escape}");
    expect(location.hash).toBe("#patterns/command-palette");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(location.hash).toBe("#patterns"));
  });
  it("edits tasks in a flush canvas and restores list focus and position", async () => {
    const user = mount("applications/my-tasks");
    const board = document.querySelector(".tdBoard")!;
    board.scrollTop = 114;
    const row = screen.getByText("Pick up the film scans").closest("button")!;
    await user.click(row);
    const canvas = screen.getByRole("region", { name: "Edit task" });
    expect(canvas.dataset.layout).toBe("flush");
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.type(screen.getByLabelText("Task name"), " today");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(row);
    expect(board.scrollTop).toBe(114);
    await user.click(screen.getByLabelText("Edit Pick up the film scans"));
    expect(screen.getByDisplayValue("Pick up the film scans")).toBeTruthy();
    await user.click(screen.getByText("Cancel"));
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "Edit Pick up the film scans",
    );
    await user.click(row);
    await user.type(screen.getByLabelText("Task name"), " today");
    await user.click(screen.getByText("Save changes"));
    expect(screen.getByText("Pick up the film scans today")).toBeTruthy();
    expect(document.activeElement).toBe(row);
    expect(board.scrollTop).toBe(114);
  });
  it("preserves task drafts across collapse, row switches and completion", async () => {
    const user = mount("applications/my-tasks");
    await user.click(screen.getByText("Pick up the film scans"));
    await user.type(screen.getByLabelText("Task name"), " today");
    const grip = screen.getByLabelText("Resize canvas");
    grip.focus();
    await user.keyboard("{Home}");
    expect(screen.getByLabelText("Reopen canvas")).toBeTruthy();
    await user.click(screen.getByText("Send the revised estimate to Leena"));
    expect(
      screen.getByDisplayValue("Send the revised estimate to Leena"),
    ).toBeTruthy();
    expect(screen.getByLabelText("Resize canvas")).toBeTruthy();
    await user.click(screen.getByText("Pick up the film scans"));
    await user.click(
      screen.getByLabelText(/^Complete Send the revised estimate/),
    );
    expect(
      screen.getByDisplayValue("Pick up the film scans today"),
    ).toBeTruthy();
    await user.click(screen.getByLabelText(/^Complete Pick up the film scans/));
    await user.click(screen.getByText("Save changes"));
    expect(screen.queryByText("Pick up the film scans today")).toBeNull();
    await user.click(screen.getByText("Completed"));
    expect(screen.getByText("Pick up the film scans today")).toBeTruthy();
  });
  it("keeps task search when a resized editor saves a nonmatching title", async () => {
    const user = mount("applications/my-tasks");
    await user.keyboard("f");
    await user.type(screen.getByLabelText("Search tasks"), "film scans");
    await user.click(screen.getByText("Pick up the film scans"));
    const workspace = document.getElementById("td")!;
    const width = () =>
      parseFloat(workspace.style.getPropertyValue("--editor-width"));
    const initialWidth = width();
    await user.keyboard("{ArrowLeft}");
    expect(width()).toBe(initialWidth + 24);
    await user.clear(screen.getByLabelText("Task name"));
    await user.type(screen.getByLabelText("Task name"), "Collect negatives");
    await user.click(screen.getByText("Save changes"));
    expect(screen.getByDisplayValue("film scans")).toBeTruthy();
    expect(document.activeElement).toBe(workspace.querySelector("h1"));
  });
  it.each(["my-tasks", "project-tracker"])(
    "switches theme inside %s without losing work",
    async (slug) => {
      const user = mount("applications/" + slug);
      if (slug === "my-tasks") {
        expect(screen.getByText("John Doe")).toBeTruthy();
        expect(screen.getByText("JD")).toBeTruthy();
        expect(screen.getByText(/9:30 am/)).toBeTruthy();
        expect(
          screen
            .getByText("Pick up the film scans")
            .closest(".tdLine")
            ?.querySelector(".projectMark .lucide-inbox"),
        ).toBeTruthy();
        expect(
          screen
            .getByText("Send the revised estimate to Leena")
            .closest(".tdLine")
            ?.querySelector<SVGElement>(".projectMark svg")?.style.color,
        ).toBe("var(--danger)");
      }
      await user.keyboard(slug === "my-tasks" ? "m" : "{Control>}b{/Control}");
      const content = document.querySelector(
        slug === "my-tasks" ? ".tdBoard" : ".ptList.board",
      );
      expect(content).toBeTruthy();
      const toggle = screen.getByRole("button", { name: "Change theme" });
      await user.click(toggle);
      expect(screen.getAllByRole("option")).toHaveLength(8);
      const next = theme === "Rose Dark" ? "Sage Light" : "Rose Dark";
      await user.click(screen.getByRole("option", { name: next }));
      expect(localStorage.getItem("theme")).toBe(next);
      expect(document.activeElement).toBe(toggle);
      expect(content?.isConnected).toBe(true);
      if (slug === "my-tasks") {
        await user.keyboard("q");
        expect(screen.getByText("Quick add")).toBeTruthy();
        expect(
          screen.getByLabelText("Task name").getAttribute("maxlength"),
        ).toBe("150");
        expect(
          screen.getByLabelText("Description").getAttribute("maxlength"),
        ).toBe("500");
        await user.type(screen.getByLabelText("Task name"), "Send invite");
        await user.keyboard("{Control>}{Enter}{/Control}");
        await user.click(
          await screen.findByRole("button", { name: /Complete Send invite/ }),
        );
        expect(screen.queryByText("Send invite")).toBeNull();
        await user.click(screen.getByText("Undo"));
        expect(screen.getByText("Send invite")).toBeTruthy();
        await user.click(screen.getByLabelText("Edit Send invite"));
        await user.click(screen.getByRole("button", { name: "Delete" }));
        expect(screen.queryByText("Send invite")).toBeNull();
        await user.click(screen.getByText("Undo"));
        expect(screen.getByText("Send invite")).toBeTruthy();
      }
    },
  );
  it("returns from full-width code to the same command query", async () => {
    vi.stubGlobal("innerWidth", 390);
    const user = mount("patterns/command-palette");
    await user.keyboard("tbs");
    const trigger = screen.getByRole("button", {
      name: "View code for Command Palette",
    });
    await user.click(trigger);
    expect(
      screen.getByRole("region", { name: "Command Palette · Code" }).style
        .width,
    ).toBe("390px");
    expect(
      (
        screen.getByRole("combobox", {
          name: "Source file",
        }) as HTMLInputElement
      ).value,
    ).toBe("CommandPalette.tsx");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    expect((screen.getByLabelText("Search") as HTMLInputElement).value).toBe(
      "tbs",
    );
  });
  it("creates a calendar event across a year boundary, deletes it and undoes", async () => {
    const user = mount("applications/studio-calendar");
    expect(screen.getByText("GMT+5:30")).toBeTruthy();
    expect(
      new Set(
        Array.from(
          document.querySelectorAll<HTMLElement>("#cal .calgroup > div"),
          (d) => d.style.getPropertyValue("--c"),
        ).filter(Boolean),
      ).size,
    ).toBe(5);
    const short =
      document.querySelector<HTMLButtonElement>("#cal .block.short")!;
    expect(short.querySelector("small")).toBeNull();
    expect(short.title).toMatch(/ – /);
    expect(short.getAttribute("aria-label")).toBe(short.title);
    await user.keyboard("m");
    expect(document.querySelectorAll("#cal .cell")).toHaveLength(42);
    await user.keyboard("dc");
    await user.type(screen.getByLabelText("Event title"), "Studio visit");
    fireEvent.change(screen.getByLabelText("Date"), {
      target: { value: "2027-01-01" },
    });
    await user.click(screen.getByText("Save"));
    expect(
      screen.getByText("January 2027", { selector: ".heading" }),
    ).toBeTruthy();
    await user.click(screen.getAllByText("Studio visit").at(-1)!);
    await user.click(screen.getByText("Delete"));
    expect(screen.queryByText("Studio visit")).toBeNull();
    await user.click(screen.getByText("Undo"));
    expect(screen.getAllByText("Studio visit").length).toBeGreaterThan(0);
  });
  it("drills into family office holdings and persists notes across views", async () => {
    const user = mount("applications/family-office");
    await user.selectOptions(
      screen.getByLabelText("Analysis view"),
      "Custodian",
    );
    await user.click(screen.getByText("Expand all"));
    expect(document.querySelectorAll("#office tr.child")).toHaveLength(14);
    await user.click(screen.getByText("Gold ETF"));
    await user.type(
      screen.getByLabelText("Investment note"),
      "Review next quarter",
    );
    await user.click(screen.getByText("Save note"));
    await user.click(screen.getByText("Notes"));
    expect(screen.getByText("Review next quarter")).toBeTruthy();
    expect(document.querySelectorAll("#office tr.child")).toHaveLength(1);
  });
  it("filters saved stays and returns from a listing", async () => {
    const user = mount("applications/travel-stays");
    await user.click(screen.getByText("Saved"));
    await user.click(screen.getByText("Alibag, Maharashtra"));
    await user.click(screen.getByText("All stays"));
    await user.click(screen.getByLabelText("Save Alibag"));
    expect(screen.getByText("No stays found")).toBeTruthy();
  });
  it("reviews a three-night reservation and rejects reversed dates", async () => {
    const user = mount("applications/listing-reservation");
    await user.click(screen.getByText("Reserve"));
    expect(screen.getByText("Review your stay")).toBeTruthy();
    await user.click(screen.getByText("Done"));
    fireEvent.change(screen.getByLabelText("Checkout"), {
      target: { value: "2020-01-02" },
    });
    expect(screen.getByRole("alert")).toBeTruthy();
  });
  it("names the removal action for each support tag", async () => {
    const user = mount("applications/support-inbox");
    const invoice = screen.getByRole("button", { name: "Remove tag Invoice" });
    await user.click(invoice);
    expect(invoice.isConnected).toBe(false);
    expect(screen.getByRole("button", { name: "Remove tag GST" })).toBeTruthy();
  });
  it("keeps support reply and internal note separate", async () => {
    const user = mount("applications/support-inbox");
    await user.type(screen.getByLabelText("Message"), "Reply draft");
    await user.click(screen.getByText("Note"));
    await user.type(screen.getByLabelText("Message"), "Team draft");
    await user.keyboard("{Control>}{Enter}{/Control}");
    await user.click(screen.getByText("Reply"));
    expect(screen.getByDisplayValue("Reply draft")).toBeTruthy();
    await user.click(screen.getByText("Send and close"));
    await user.click(screen.getByLabelText("Search inbox"));
    await user.type(
      screen.getByLabelText("Search this inbox"),
      "Other contact",
    );
    await user.click(screen.getByText("Undo"));
    expect(screen.queryByLabelText("Search this inbox")).toBeNull();
    expect(screen.getAllByText("Reply draft").length).toBeGreaterThan(0);
  });
  it("splits a spending record and preserves both amounts", async () => {
    const user = mount("applications/spending");
    await user.click(screen.getByText("Lunch delivery"));
    await user.click(screen.getByText("Split expense"));
    await user.type(screen.getByLabelText("Second amount"), "100");
    await user.click(screen.getByText("Save changes"));
    expect(screen.getAllByText("Lunch delivery")).toHaveLength(2);
    expect(screen.getByText("−₹548")).toBeTruthy();
  });
  it("changes listing photos from the dialog close button", async () => {
    const user = mount("applications/listing-reservation");
    await user.click(screen.getByLabelText("Open photo 1"));
    screen.getByRole("dialog").querySelector("button")!.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Open kitchen")).toBeTruthy();
  });
  it("creates a reader highlight and returns from focus", async () => {
    const user = mount("applications/reader");
    await user.keyboard("{ArrowDown}h");
    expect(screen.getByText("Highlights · 3")).toBeTruthy();
    await user.keyboard("f");
    expect(screen.queryByText("Notebook")).toBeNull();
    await user.keyboard("{Escape}");
    await user.click(screen.getByText("Library"));
    await user.click(screen.getByText("Saved"));
    expect(screen.getByText("The useful side of an empty room")).toBeTruthy();
  });
  it("requires a rupee for spending limits but allows paise for transactions", async () => {
    const user = mount("applications/spending");
    await user.click(screen.getByText("Budget"));
    await user.click(screen.getByLabelText("Edit monthly limit for Housing"));
    fireEvent.change(screen.getByLabelText("Housing monthly limit (₹)"), {
      target: { value: "0.50" },
    });
    expect(screen.getByText("Save changes").hasAttribute("disabled")).toBe(
      true,
    );
    await user.click(screen.getByLabelText("Close"));
    await user.click(screen.getByText("Add transaction"));
    await user.type(screen.getByLabelText("Merchant"), "Cafe");
    await user.type(screen.getByLabelText("Amount (₹)"), "0.50");
    expect(screen.getByText("Save changes").hasAttribute("disabled")).toBe(
      false,
    );
  });
  it("retries the project wizard and retains the draft", async () => {
    const user = mount("patterns/create-a-project");
    await user.type(screen.getByLabelText("Project name"), "Atlas");
    await user.click(screen.getByText("Continue"));
    expect(document.activeElement).toBe(screen.getByText("Who can join?"));
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("radio", { name: "Everyone in the workspace" }),
    );
    await user.click(screen.getByText("Review"));
    await user.click(screen.getByText("Simulate a failed save"));
    await user.click(screen.getByText("Create project"));
    const retry = await screen.findByText("Try again");
    expect(document.activeElement).toBe(retry);
    await user.click(retry);
    expect(await screen.findByText("Project created")).toBeTruthy();
    expect(screen.getByText("Atlas")).toBeTruthy();
  });
  it("completes selected launch issues", async () => {
    const user = mount("patterns/project-dashboard");
    await user.click(screen.getByText("P-41"));
    expect(
      (screen.getByLabelText("Select all issues") as HTMLInputElement)
        .indeterminate,
    ).toBe(true);
    await user.click(screen.getByText("Mark done"));
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText("Review the onboarding flow")).toBeTruthy();
  });
  it("invites a local member after validation", async () => {
    const user = mount("patterns/team-access");
    expect(screen.getByLabelText("Role for John Doe")).toBeTruthy();
    await user.click(screen.getByText("Invite member"));
    await user.click(screen.getByText("Invite"));
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    await user.type(screen.getByLabelText(/Email address/), "new@example.com");
    await user.click(screen.getByText("Invite"));
    expect(screen.getByText("9 members")).toBeTruthy();
  });
  it("resets file pagination when changing scope", async () => {
    const user = mount("patterns/shared-documents");
    await user.click(screen.getByText("Ready"));
    await user.click(screen.getByText("2"));
    expect(screen.getByText("Roadmap")).toBeTruthy();
    await user.click(screen.getByText("Shared"));
    expect(screen.getByText("Release checklist")).toBeTruthy();
  });
  it("sorts reader documents by title and opens a thumbnail", async () => {
    const user = mount("applications/reader");
    await user.click(screen.getByText("Library"));
    await user.click(screen.getByText("All"));
    await user.selectOptions(screen.getByLabelText("Sort documents"), "Title");
    expect(document.querySelector(".r-open strong")?.textContent).toBe(
      "A front step wide enough for two",
    );
    await user.click(
      screen.getByLabelText("Open A front step wide enough for two"),
    );
    expect(screen.getByText("Tara Roy", { exact: false })).toBeTruthy();
  });
  it("edits a blog cover, previews, publishes and returns to drafts", async () => {
    const user = mount("applications/blog-editor");
    await user.click(screen.getByText("Change image"));
    await user.click(screen.getByAltText("Forest cabin"));
    await user.type(screen.getByLabelText("Add tag"), "Daily{Enter}");
    await user.keyboard("{Control>}p{/Control}");
    await user.click(screen.getByText("Mobile"));
    expect(screen.getByText(/Design · Interiors · Daily/)).toBeTruthy();
    expect(screen.getByAltText("Forest cabin")).toBeTruthy();
    await user.keyboard("{Escape}");
    await user.click(screen.getByText("Publish"));
    await user.click(screen.getByText("Publish now"));
    await user.click(screen.getByText("Revert to draft"));
    await user.click(screen.getByText("Duplicate post"));
    expect(screen.getByText("A room that keeps time (copy)")).toBeTruthy();
  });
  it("settles a finance request and saves a transaction memo", async () => {
    const user = mount("applications/finance-tracker");
    expect(document.querySelectorAll("#bank .lu-dates span")).toHaveLength(4);
    const before = document.querySelector("#bank .total")!.textContent;
    await user.click(screen.getByText("Request"));
    await user.type(screen.getByLabelText("Payer"), "New payer");
    await user.type(screen.getByLabelText("Amount (USD)"), "50.15");
    await user.click(screen.getByText("Record request"));
    await user.click(screen.getByText("Mark received"));
    await user.click(screen.getByText("Home"));
    expect(document.querySelector("#bank .total")!.textContent).not.toBe(
      before,
    );
    await user.click(screen.getByText("New payer"));
    await user.type(screen.getByLabelText("Memo"), "New invoice");
    await user.click(screen.getByText("Save memo"));
    await user.type(
      screen.getByLabelText("Search transactions"),
      "New invoice",
    );
    expect(document.querySelectorAll("#bank button.entry")).toHaveLength(1);
  });
  it("filters store analytics and restores a saved audience", async () => {
    const user = mount("applications/store-analytics");
    expect(document.querySelectorAll("#stats .metric")).toHaveLength(6);
    expect(document.querySelectorAll("#stats .lu-dates span")).toHaveLength(9);
    expect(
      document.querySelector("#stats .lu-plot linearGradient"),
    ).toBeTruthy();
    expect(
      document.querySelector("#stats .lu-ticks")?.lastElementChild?.textContent,
    ).toBe("0");
    await user.click(screen.getByText("Total visits"));
    await user.click(screen.getByLabelText("Bar chart"));
    expect(document.querySelectorAll("#stats .lu-plot rect")).toHaveLength(60);
    await user.keyboard("x");
    expect(document.querySelectorAll("#stats .lu-plot rect")).toHaveLength(30);
    await user.click(screen.getByText("Web search"));
    await user.click(screen.getByText("Save segment"));
    await user.type(screen.getByLabelText("Segment name"), "Search traffic");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Save segment",
      }),
    );
    await user.click(screen.getByText("Clear all"));
    await user.click(screen.getByText("Filter"));
    await user.click(screen.getByText("Search traffic"));
    expect(screen.getByLabelText("Remove Source filter")).toBeTruthy();
    await user.click(screen.getByText("Last 30 days"));
    await user.click(screen.getByText("Yesterday"));
    expect(document.querySelectorAll("#stats .lu-plot rect")).toHaveLength(24);
  });
  it("confirms pipeline deletion and clears selection and favorites", async () => {
    const user = mount("applications/client-pipeline");
    await user.click(screen.getByLabelText("Select Copperleaf"));
    screen.getByLabelText("Select Copperleaf").closest("tr")!.focus();
    await user.keyboard("{Enter}");
    await user.click(screen.getByLabelText("Delete deal"));
    await user.click(screen.getByText("Cancel"));
    expect(screen.getByLabelText("Unstar")).toBeTruthy();
    await user.click(screen.getByLabelText("Delete deal"));
    await user.click(screen.getByText("Delete record"));
    expect(screen.queryByLabelText("Select Copperleaf")).toBeNull();
    expect(screen.queryByText("1 selected")).toBeNull();
    expect(screen.queryByText("Copperleaf")).toBeNull();
  });
  it("updates selected deals, searches locally and adds a note", async () => {
    const user = mount("applications/client-pipeline");
    await user.click(screen.getByLabelText("Select Copperleaf"));
    expect(document.querySelector(".mark .lucide-trash-2")).toBeNull();
    expect(document.querySelectorAll("#sales .meter")).toHaveLength(18);
    expect(screen.getByText("Workspace admin")).toBeTruthy();
    await user.click(screen.getByLabelText("Select Lantern"));
    await user.click(screen.getByText("Change stage"));
    await user.click(within(screen.getByRole("dialog")).getByText("Won"));
    await user.keyboard("{Control>}k{/Control}Copperleaf");
    await user.click(screen.getByText("Copperleaf · Enterprise rollout"));
    await user.type(screen.getByLabelText("Note"), "New terms");
    await user.click(screen.getByText("Add note"));
    expect(screen.getByText("New terms")).toBeTruthy();
  });
  it("moves reference tickets by drag and inline editing without mutating legacy data", async () => {
    localStorage.setItem("luma.project-tracker.v1", "legacy");
    const user = mount("applications/project-tracker");
    expect(document.querySelectorAll(".ticket")).toHaveLength(22);
    await user.keyboard("{Control>}b{/Control}");
    expect(document.querySelectorAll(".board .lane")).toHaveLength(5);
    const target = document.querySelectorAll(".lane")[0];
    const tickets = target.querySelectorAll<HTMLElement>(".ticket");
    fireEvent.dragOver(tickets[0]);
    expect(target.classList.contains("over")).toBe(true);
    fireEvent.drop(tickets[0], {
      dataTransfer: { getData: () => tickets[1].dataset.id },
    });
    expect(target.querySelector(".ticket")).toBe(tickets[1]);
    const priority = tickets[0].querySelector<HTMLButtonElement>(
      '[data-field="Priority"]',
    )!;
    priority.focus();
    await user.keyboard("p");
    await user.click(within(screen.getByRole("dialog")).getByText("Urgent"));
    expect(priority.getAttribute("aria-label")).toContain("Urgent");

    fireEvent.drop(target, { dataTransfer: { getData: () => "186" } });
    expect(target.textContent).toContain(
      "Remember the last workspace on launch",
    );
    const row = document.querySelector<HTMLElement>('[data-id="186"]')!;
    await user.click(
      within(row).getByRole("button", { name: "Priority · High" }),
    );
    await user.click(within(screen.getByRole("dialog")).getByText("Low"));
    expect(
      document
        .querySelector('[data-id="186"] [data-field="Priority"]')
        ?.getAttribute("aria-label"),
    ).toBe("Priority · Low");
    expect(localStorage.getItem("luma.project-tracker.v1")).toBe("legacy");
  });
  it("opens tracker by link, creates, edits and restores an issue", async () => {
    const user = mount("applications");
    const link = () => screen.getByRole("link", { name: /Project tracker/ });
    await user.click(link());
    await screen.findByRole("main", { name: "Application preview" });
    await user.keyboard("c");
    await user.type(screen.getByLabelText("Issue title"), "Check footer focus");
    await user.keyboard("{Control>}{Enter}{/Control}");
    await user.click(await screen.findByText("Check footer focus"));
    await user.type(screen.getByLabelText("Comment"), "All clear");
    await user.click(screen.getByText("Save changes"));
    await user.keyboard("/");
    await user.type(
      screen.getByLabelText("Search issues", { selector: "input" }),
      "zzz999",
    );
    expect(screen.getByText("No matching issues")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(location.hash).toBe("#applications/project-tracker");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(link()));
    await user.keyboard("{Control>}k{/Control}Project tracker{Enter}");
    await user.click(await screen.findByText("Check footer focus"));
    expect(screen.getByText("All clear")).toBeTruthy();
  });
  it("opens nested patterns from deep links, then moves to a component via search", async () => {
    const user = mount("patterns/error");
    expect(document.querySelector("header")).toBeNull();
    await user.keyboard("{Escape}");
    expect(location.hash).toBe("#patterns");
    expect(screen.getByRole("link", { name: /Loading/ })).toBeTruthy();
    await user.keyboard("{Control>}k{/Control}empty pattern{Enter}");
    await waitFor(() => expect(location.hash).toBe("#patterns/empty"));
    await screen.findByRole("main", { name: "Pattern preview" });
    await user.keyboard("{Control>}k{/Control}checkbox{Enter}");
    expect(location.hash).toBe("#components");
    const target = screen.getByRole("button", { name: "Checkbox" });
    expect(document.activeElement).toBe(target);
    expect(
      screen.queryByRole("region", { name: "Checkbox details" }),
    ).toBeNull();
    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("region", { name: "Checkbox details" }),
    ).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Checkbox" }),
    );
  });
  it("moves to Toast without opening its inspector", async () => {
    const user = mount();
    await user.click(screen.getByRole("button", { name: "Buttons" }));
    const toast = within(
      screen.getByRole("heading", { name: "Toast" }),
    ).getByRole("button");
    toast.scrollIntoView = vi.fn();
    await user.keyboard("{Meta>}k{/Meta}toast{Enter}");
    expect(toast.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(toast);
    expect(document.querySelector(".lu-canvas:not([hidden])")).toBeNull();
    await user.keyboard("{Enter}");
    expect(toast.getAttribute("aria-expanded")).toBe("true");
  });
  it("focuses command search then returns focus on cancellation", async () => {
    const user = mount();
    const trigger = screen.getByLabelText("Search playground");
    trigger.focus();
    await user.keyboard("{Control>}k{/Control}");
    expect(document.activeElement).toBe(screen.getByLabelText("Search"));
    fireEvent(screen.getByRole("dialog"), new Event("cancel"));
    expect(document.activeElement).toBe(trigger);
  });
  it("gives every component its own heading and card", () => {
    mount();
    const headings = Array.from(
      document.querySelectorAll("main section .inspect-title"),
    );
    expect(headings.length).toBeGreaterThan(25);
    expect(new Set(headings.map((h) => h.textContent)).size).toBe(
      headings.length,
    );
    for (const heading of headings) {
      const section = heading.closest("section")!;
      expect(
        section.querySelectorAll(".inspect-title"),
        heading.textContent!,
      ).toHaveLength(1);
      expect(
        section.querySelector(".lu-card, .frame"),
        heading.textContent!,
      ).toBeTruthy();
    }
  });
  it("opens each inspector independently and preserves the underlying form", async () => {
    const user = mount();
    const amount = screen.getByLabelText("Amount (USD)");
    await user.clear(amount);
    await user.type(amount, "20.75");
    for (const name of ["Field", "CurrencyField", "Switch", "Tabs", "Canvas"]) {
      const trigger = within(screen.getByRole("heading", { name })).getByRole(
        "button",
      );
      trigger.focus();
      await user.keyboard("{Enter}");
      const pane = screen.getByRole("region", { name: name + " details" });
      const info = within(pane);
      for (const title of [
        "Live preview",
        name === "Tabs" ? "Variants" : "Controls",
        "Usage",
        "Props",
      ])
        expect(info.getByText(title)).toBeTruthy();
      expect(pane.querySelector("pre code")?.textContent).toContain("<" + name);
      expect(info.getByText("Usage").nextElementSibling?.tagName).toBe("P");
      if (name === "CurrencyField") {
        await user.click(info.getByText("Clear value"));
        expect(
          (info.getByLabelText("Amount (USD)") as HTMLInputElement).value,
        ).toBe("");
      }
      if (name === "Canvas") {
        await user.click(info.getByLabelText("Flush layout"));
        expect(pane.dataset.layout).toBe("flush");
      }
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(trigger);
    }
    expect((amount as HTMLInputElement).value).toBe("20.75");
  });
  it("opens every foundation from its heading, preserving keyboard focus and the examples", async () => {
    const user = mount("foundations");
    const examples = new Set();
    expect(document.querySelector(".num,.cg-num")).toBeNull();
    for (const topic of [
      "Type scale",
      "Colors",
      "Color palette",
      "Semantic colors",
      "Spacing",
      "Border radius",
      "Elevation",
      "Motion",
    ]) {
      const heading = screen.getByRole("heading", { name: topic });
      const trigger = within(heading).getByRole("button", { name: topic });
      trigger.focus();
      await user.keyboard("{Enter}");
      const pane = screen.getByRole("region", { name: topic + " details" });
      for (const name of ["Rules", "Configuration", "Usage"])
        expect(within(pane).getByText(name)).toBeTruthy();
      expect(document.activeElement).toBe(within(pane).getByRole("separator"));
      const example = pane.querySelector("pre code")?.textContent;
      expect(example).toContain("@luma/");
      examples.add(example);
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(trigger);
    }
    expect(examples.size).toBe(8);
  });
  it("replaces the Button inspector with Checkbox and restores the latest heading on Escape", async () => {
    const user = mount();
    const first = screen.getByRole("button", { name: "Buttons" });
    const next = screen.getByRole("button", { name: "Checkbox" });
    expect(screen.queryByText("Details")).toBeNull();
    await user.click(first);
    expect(screen.getByRole("region", { name: "Button details" })).toBeTruthy();
    next.focus();
    await user.keyboard(" ");
    expect(
      screen.getByRole("region", { name: "Checkbox details" }),
    ).toBeTruthy();
    expect(document.querySelectorAll(".lu-canvas:not([hidden])")).toHaveLength(
      1,
    );
    expect(first.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(next);
    expect(document.querySelectorAll(".lu-canvas:not([hidden])")).toHaveLength(
      0,
    );
  });
  it.each(["Buttons", "Tabs", "Switch", "Slider", "Dropdown"])(
    "opens and refocuses %s via deep link and ListItem navigation",
    async (title) => {
      const id = title.toLowerCase();
      const scroll = vi.fn();
      Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
        configurable: true,
        value: scroll,
      });
      try {
        const user = mount(id);
        const target = () => document.querySelector("#" + id + " h2 button");
        expect(target()).not.toBeNull();
        expect(document.activeElement).toBe(target());
        expect(scroll.mock.contexts.at(-1)).toBe(target());
        for (const name of ["ListItem"]) {
          await user.click(screen.getByRole("button", { name }));
          const pane = within(
            screen.getByRole("region", { name: name + " details" }),
          );
          await user.click(pane.getByText("Navigation"));
          const link = pane.getByRole("link", { name: new RegExp(title) });
          scroll.mockClear();
          link.focus();
          await user.keyboard("{Enter}");
          await waitFor(() => expect(document.activeElement).toBe(target()));
          expect(location.hash).toBe("#" + id);
          expect(scroll.mock.contexts.at(-1)).toBe(target());
          expect(
            screen.queryByRole("region", { name: name + " details" }),
          ).toBeNull();
          await user.click(screen.getByRole("button", { name: "Components" }));
        }
      } finally {
        Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
      }
    },
  );
  it("routes breadcrumbs to the visible destination heading, including the current page", async () => {
    const user = mount();
    const nav = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
    for (const [link, title] of [
      ["Components", "Components"],
      ["Library", "Foundations"],
    ]) {
      vi.mocked(window.scrollTo).mockClear();
      const trigger = nav.getByRole("link", { name: link });
      trigger.focus();
      await user.keyboard("{Enter}");
      expect(location.hash).toBe("#" + title.toLowerCase());
      expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { level: 1, name: title }),
      );
    }
  });
});
