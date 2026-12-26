// @vitest-environment jsdom
import React, { type ReactNode, type CSSProperties } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Checkbox } from "../src/Controls";

vi.mock("react-native", () => ({
  View: "div",
  Text: "span",
  Pressable: ({
    accessibilityRole,
    accessibilityState,
    children,
    disabled,
    onPress,
    style,
  }: {
    accessibilityRole: string;
    accessibilityState: { checked: boolean | "mixed"; disabled?: boolean };
    children: ReactNode;
    disabled?: boolean;
    onPress: () => void;
    style: CSSProperties;
  }) => (
    <button
      role={accessibilityRole}
      aria-checked={accessibilityState.checked}
      aria-disabled={accessibilityState.disabled}
      disabled={disabled}
      onClick={onPress}
      style={style}
    >
      {children}
    </button>
  ),
}));
vi.mock("lucide-react-native", () => ({
  Check: ({ size, strokeWidth }: { size: number; strokeWidth: number }) => (
    <svg data-testid="check" width={size} strokeWidth={strokeWidth} />
  ),
  Minus: ({ size }: { size: number }) => (
    <svg data-testid="minus" width={size} />
  ),
}));
vi.mock("@expo-google-fonts/figtree", () => ({}));

afterEach(cleanup);

it.each([
  [undefined, 24, 18, 6, 2],
  ["default", 24, 18, 6, 2],
  ["small", 18, 14, 4, 1.5],
] as const)(
  "sizes the %s checkbox without shrinking its target",
  (size, side, icon, radius, border) => {
    const onChange = vi.fn();
    const props = { label: "Daily digest", onChange, size };
    const view = render(<Checkbox {...props} checked />);
    const target = screen.getByRole("checkbox", {
      name: "Daily digest",
      checked: true,
    });
    expect(target.style.minWidth).toBe("48px");
    expect(target.style.minHeight).toBe("48px");
    expect(target.style.flexShrink).toBe("0");
    const check = screen.getByTestId("check");
    expect(check.getAttribute("width")).toBe(String(icon));
    expect(check.getAttribute("stroke-width")).toBe("3");
    const box = check.parentElement!.style;
    expect(box.width).toBe(side + "px");
    expect(box.height).toBe(side + "px");
    expect(box.borderRadius).toBe(radius + "px");
    expect(box.borderWidth).toBe(border + "px");
    expect(box.flexShrink).toBe("0");
    fireEvent.click(target);
    expect(onChange).toHaveBeenCalledWith(false);
    view.rerender(<Checkbox {...props} checked={false} />);
    expect(target.getAttribute("aria-checked")).toBe("false");
    expect(screen.queryByTestId("check")).toBeNull();
    fireEvent.click(screen.getByText("Daily digest"));
    expect(onChange).toHaveBeenLastCalledWith(true);
  },
);

it("keeps mixed state accessible and blocks disabled presses", () => {
  const onChange = vi.fn();
  const props = {
    label: "Select all",
    onChange,
    checked: false,
    indeterminate: true,
  };
  const view = render(<Checkbox {...props} size="small" disabled />);
  const target = screen.getByRole("checkbox", { name: "Select all" });
  expect(target.getAttribute("aria-checked")).toBe("mixed");
  expect(target.getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByTestId("minus").getAttribute("width")).toBe("14");
  fireEvent.click(target);
  expect(onChange).not.toHaveBeenCalled();
  view.rerender(<Checkbox {...props} />);
  expect(screen.getByTestId("minus").getAttribute("width")).toBe("18");
  fireEvent.click(target);
  expect(onChange).toHaveBeenCalledWith(true);
});
