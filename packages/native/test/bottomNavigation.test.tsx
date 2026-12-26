// @vitest-environment jsdom
import React, { type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { palette } from "@luma/core";
import { BottomNavigation } from "../src/BottomNavigation";
import { LumaProvider } from "../src/primitives";

const motion = vi.hoisted(() => ({
  spring: vi.fn((_value: unknown, _config: { toValue: number }) => ({
    start() {},
  })),
  setValue: vi.fn(),
  reduced: true,
}));

vi.mock("react-native", () => ({
  I18nManager: { isRTL: false },
  View: ({
    children,
    onLayout,
  }: {
    children: ReactNode;
    onLayout?: (event: { nativeEvent: { layout: { width: number } } }) => void;
  }) => {
    React.useLayoutEffect(() => {
      onLayout?.({ nativeEvent: { layout: { width: 240 } } });
    }, []);
    return <div>{children}</div>;
  },
  Text: "span",
  Pressable: ({
    children,
    onPress,
    onPressIn,
    onPressOut,
    accessibilityLabel,
    accessibilityState,
    accessibilityRole,
  }: {
    children: ReactNode;
    onPress: () => void;
    onPressIn: () => void;
    onPressOut: () => void;
    accessibilityLabel: string;
    accessibilityState?: { selected: boolean };
    accessibilityRole: string;
  }) => (
    <button
      role={accessibilityRole}
      aria-label={accessibilityLabel}
      aria-selected={accessibilityState?.selected}
      onClick={onPress}
      onMouseDown={onPressIn}
      onMouseUp={onPressOut}
    >
      {children}
    </button>
  ),
  Animated: {
    View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    Value: class {
      setValue = motion.setValue;
    },
    spring: motion.spring,
  },
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => motion.reduced,
    addEventListener: () => ({ remove() {} }),
  },
}));
vi.mock("lucide-react-native", () => ({}));
vi.mock("@expo-google-fonts/figtree", () => ({
  Figtree_400Regular: 1,
  Figtree_600SemiBold: 2,
  Figtree_700Bold: 3,
  useFonts: () => [true, null],
}));

afterEach(() => {
  cleanup();
  motion.reduced = true;
  vi.clearAllMocks();
});

for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it(
    "keeps actions separate from navigation and honors reduced motion in " +
      theme,
    () => {
      const onChange = vi.fn(),
        onPress = vi.fn();
      const props = {
        options: ["Today", "Next", "Inbox"],
        onChange,
        renderIcon: (name: string, color: string) => (
          <i data-testid={name} data-color={color} />
        ),
        action: {
          label: "Add task",
          renderIcon: (color: string) => (
            <i data-testid="add" data-color={color} />
          ),
          onPress,
        },
      };
      const view = render(
        <LumaProvider theme={theme}>
          <BottomNavigation {...props} value="Today" />
        </LumaProvider>,
      );
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(screen.getByText("Today")).toBeTruthy();
      expect(screen.getByTestId("Today").dataset.color).toBe(
        palette(theme)["selection-content"],
      );
      expect(screen.getByTestId("add").dataset.color).toBe(palette(theme).on);
      fireEvent.click(screen.getByRole("button", { name: "Add task" }));
      expect(onPress).toHaveBeenCalledOnce();
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("tab", { name: "Inbox" }));
      expect(onChange).toHaveBeenCalledWith("Inbox");
      expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
        "Today",
      );
      view.rerender(
        <LumaProvider theme={theme}>
          <BottomNavigation {...props} value="Inbox" />
        </LumaProvider>,
      );
      expect(screen.getByRole("tab", { selected: true }).textContent).toBe(
        "Inbox",
      );
      expect(motion.setValue).toHaveBeenLastCalledWith(160);
      expect(motion.spring).not.toHaveBeenCalled();
    },
  );
}
it("keeps all four icon-only destinations named without an action", () => {
  const onChange = vi.fn();
  render(
    <BottomNavigation
      variant="icon-only"
      options={["Home", "Saved", "Activity", "Profile"]}
      value="Saved"
      onChange={onChange}
      renderIcon={() => <i />}
    />,
  );
  expect(screen.queryByText("Saved")).toBeNull();
  expect(screen.getAllByRole("tab")).toHaveLength(4);
  expect(screen.queryByRole("button")).toBeNull();
  expect(
    screen.getByRole("tab", { name: "Saved", selected: true }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Profile" }));
  expect(onChange).toHaveBeenCalledWith("Profile");
});

it("retargets the same selection spring and releases both press effects", async () => {
  motion.reduced = false;
  const nav = (value: string) => (
    <BottomNavigation
      options={["Home", "Saved", "Activity", "Profile"]}
      value={value}
      onChange={() => {}}
      renderIcon={() => <i />}
      action={{ label: "Add", renderIcon: () => <i />, onPress: () => {} }}
    />
  );
  const view = render(nav("Home"));
  await act(async () => {
    await Promise.resolve();
  });
  view.rerender(nav("Profile"));
  view.rerender(nav("Saved"));
  const first = motion.spring.mock.calls[0];
  expect(first).toEqual([
    expect.anything(),
    expect.objectContaining({ toValue: 180, useNativeDriver: true }),
  ]);
  expect(motion.spring).toHaveBeenLastCalledWith(
    first[0],
    expect.objectContaining({ toValue: 60 }),
  );
  for (const target of [
    screen.getByRole("tab", { name: "Activity" }),
    screen.getByRole("button", { name: "Add" }),
  ]) {
    fireEvent.mouseDown(target);
    const press = motion.spring.mock.lastCall!;
    expect(press[1].toValue).toBeLessThan(1);
    fireEvent.mouseUp(target);
    expect(motion.spring).toHaveBeenLastCalledWith(
      press[0],
      expect.objectContaining({ toValue: 1 }),
    );
  }
});
