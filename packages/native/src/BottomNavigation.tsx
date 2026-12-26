import React, { useEffect, useState, type ReactNode } from "react";
import { Animated, I18nManager, Pressable, View } from "react-native";
import type { ChoiceProps } from "@luma/core";
import { corners, Text, useColors, useSpring } from "./primitives";
import { SelectionMarker } from "./SelectionMarker";

export interface BottomNavigationProps<
  T extends string,
> extends ChoiceProps<T> {
  variant?: "labeled" | "icon-only";
  renderIcon: (option: T, color: string, selected: boolean) => ReactNode;
  action?: {
    label: string;
    /** Diameter in points: small 56, medium (default) 66. */
    size?: "small" | "medium";
    renderIcon: (color: string) => ReactNode;
    onPress: () => void;
  };
}

function Selection({ index, width }: { index: number; width: number }) {
  const c = useColors();
  const x = index * width * (I18nManager.isRTL ? -1 : 1);
  const slide = useSpring(x, "snappy");
  useEffect(() => slide.move(x), [x]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        start: 0,
        top: 0,
        bottom: 0,
        width,
        ...corners(30),
        backgroundColor: c["selection-fill"],
        transform: [{ translateX: slide.value }],
      }}
    >
      <SelectionMarker />
    </Animated.View>
  );
}

function Destination({
  label,
  selected,
  icon,
  labeled,
  onPress,
}: {
  label: string;
  selected: boolean;
  icon: ReactNode;
  labeled: boolean;
  onPress: () => void;
}) {
  const c = useColors();
  const press = useSpring(1, "snappy");
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={() => press.move(0.92)}
      onPressOut={() => press.move(1)}
      style={{
        flex: 1,
        justifyContent: "center",
        minHeight: labeled ? 60 : 52,
      }}
    >
      <Animated.View
        style={{
          alignItems: "center",
          gap: 2,
          paddingTop: 6,
          paddingBottom: 10,
          transform: [{ scale: press.value }],
        }}
      >
        {icon}
        {labeled && (
          <Text
            kind="label-sm"
            style={{
              color: selected ? c["selection-content"] : c.mute,
              textAlign: "center",
            }}
          >
            {label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

/** Place below the screen content, inside the host's safe area. */
export function BottomNavigation<T extends string>({
  options,
  value,
  onChange,
  renderIcon,
  variant = "labeled",
  action,
}: BottomNavigationProps<T>) {
  const c = useColors();
  const press = useSpring(1, "snappy");
  const [width, setWidth] = useState(0);
  const index = options.indexOf(value);
  const actionSize = action?.size === "small" ? 56 : 66;
  const itemWidth = width / options.length;
  const elevation = {
    shadowColor: c.shadow,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: c.dark ? 0.32 : 0.12,
    elevation: 5,
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View
        style={{
          ...corners(36),
          ...elevation,
          backgroundColor: c.floating,
          flex: 1,
          padding: 6,
        }}
      >
        <View
          style={{ flexDirection: "row" }}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          {width > 0 && index >= 0 && (
            <Selection key={itemWidth} width={itemWidth} index={index} />
          )}
          {options.map((option) => (
            <Destination
              key={option}
              label={option}
              selected={option === value}
              labeled={variant === "labeled"}
              icon={renderIcon(
                option,
                option === value ? c["selection-content"] : c.mute,
                option === value,
              )}
              onPress={() => onChange(option)}
            />
          ))}
        </View>
      </View>
      {action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          onPressIn={() => press.move(0.94)}
          onPressOut={() => press.move(1)}
        >
          <Animated.View
            style={{
              ...elevation,
              borderRadius: actionSize / 2,
              width: actionSize,
              height: actionSize,
              backgroundColor: c.brand,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ scale: press.value }],
            }}
          >
            {action.renderIcon(c.on)}
          </Animated.View>
        </Pressable>
      )}
    </View>
  );
}
