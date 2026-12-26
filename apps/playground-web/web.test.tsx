// @vitest-environment jsdom
import { expect, it, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Tabs, OTPField, LumaProvider, Switch } from "@luma/web";
import {
  themeNames,
  roleNames,
  typography,
  series,
  cleanAmount,
} from "@luma/core";
afterEach(cleanup);
it("ships the complete theme and role sets", () => {
  expect(themeNames).toHaveLength(8);
  expect(roleNames).toHaveLength(17);
  expect(typography("display", true).fontSize).toBe(34);
  expect(cleanAmount("$54.300")).toBe("54.30");
});
it("breaks the curve across missing measurements", () => {
  expect(
    series(
      [2, null, 4].map((value) => ({ value, label: "" })),
      100,
      50,
    ).path,
  ).toEqual("M0 25M100 0");
});
it("supports arrow navigation and keyboard activation", async () => {
  function Demo() {
    const [v, set] = useState("One"),
      [on, toggle] = useState(false);
    return (
      <LumaProvider>
        <Tabs options={["One", "Two"]} value={v} onChange={set} />
        <Switch checked={on} label="Enabled" onChange={toggle} />
      </LumaProvider>
    );
  }
  render(<Demo />);
  const user = userEvent.setup();
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(screen.getByText("Two"));
  expect(document.activeElement?.getAttribute("aria-pressed")).toBe("true");
  await user.tab();
  await user.keyboard(" ");
  expect((screen.getByRole("switch") as HTMLInputElement).checked).toBe(true);
});
it("accepts only six digits in a pasted code", async () => {
  function Demo() {
    const [v, set] = useState("");
    return <OTPField label="Code" value={v} onChange={set} />;
  }
  render(<Demo />);
  const user = userEvent.setup();
  await user.click(screen.getByLabelText("Code"));
  await user.paste("12-34567");
  expect(screen.getByDisplayValue("123456")).toBeTruthy();
});
import { colorGuide, palette } from "@luma/core";
it.each(themeNames)("maps every swatch and role in %s", (theme) => {
  const { ramps, groups } = colorGuide(theme);
  expect(ramps.flatMap((r) => r.swatches)).toHaveLength(22);
  expect(groups).toHaveLength(5);
  expect(groups.flatMap((g) => g.items)).toHaveLength(30);
  for (const role of groups.flatMap((g) => g.items)) {
    expect(role.color).toMatch(/^#[a-f0-9]{6}([a-f0-9]{2})?$/);
    expect(role.reference).toBeTruthy();
  }
  expect(palette(theme)["chart-primary"]).toBe(palette(theme).brand);
  expect(palette(theme).good).toBe(palette(theme).dark ? "#8be0b7" : "#116548");
});
