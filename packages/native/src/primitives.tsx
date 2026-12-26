import { sheetHeight } from "./sheet";
import React, { createContext, useContext, PropsWithChildren } from "react";
import {
  StyleSheet,
  useWindowDimensions,
  Text as RNText,
  TextProps,
  View,
  ViewProps,
  Pressable,
} from "react-native";
import { nativePalette, transitionFrame } from "./theme";
import { Theme, Role, typography } from "@luma/core";
import {
  Figtree_400Regular,
  Figtree_600SemiBold,
  Figtree_700Bold,
  useFonts,
} from "@expo-google-fonts/figtree";
import { ChevronRight, LoaderCircle, X } from "lucide-react-native";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  TextInput,
  TextInputProps,
  Modal,
  ScrollView,
  PanResponder,
} from "react-native";
import {
  ActionProps,
  ValueProps,
  ChoiceProps,
  cleanAmount,
  otp,
  Tone,
} from "@luma/core";
import { corners } from "./corners";
import { useState, useRef, useEffect } from "react";
export { corners, spacingCorners } from "./corners";
const ThemeContext = createContext<Theme>("Sage Light");
export const useTheme = () => useContext(ThemeContext);
const ColorsContext = createContext(nativePalette("Sage Light"));
export const useColors = () => useContext(ColorsContext);
function useThemeTransition(theme: Theme) {
  const reduced = useReducedMotion();
  const target = React.useMemo(() => nativePalette(theme), [theme]);
  const [colors, paint] = useState(target);
  const current = useRef(colors);
  React.useLayoutEffect(() => {
    const from = current.current;
    if (from === target) return;
    const start = performance.now();
    let frame: number;
    function tick() {
      const next = transitionFrame(
        from,
        target,
        performance.now() - start,
        reduced,
      );
      current.current = next;
      paint(next);
      if (next !== target) frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);
  return colors;
}
export function LumaProvider({
  theme,
  children,
}: PropsWithChildren<{ theme: Theme }>) {
  const [loaded, error] = useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
  });
  const colors = useThemeTransition(theme);
  if (error) throw error;
  return loaded ? (
    <ThemeContext.Provider value={theme}>
      <ColorsContext.Provider value={colors}>{children}</ColorsContext.Provider>
    </ThemeContext.Provider>
  ) : null;
}
export function textStyle(role: Role) {
  const { fontWeight, ...metrics } = typography(role, true);
  return {
    ...metrics,
    fontFamily: {
      400: "Figtree_400Regular",
      600: "Figtree_600SemiBold",
      700: "Figtree_700Bold",
    }[fontWeight],
  };
}
export function Text({
  kind = "body-md",
  style,
  ...props
}: TextProps & { kind?: Role }) {
  return (
    <RNText
      {...props}
      style={[
        textStyle(kind),
        { color: useColors().ink },
        kind.startsWith("metric") && { fontVariant: ["tabular-nums"] },
        style,
      ]}
    />
  );
}
export function Stack({
  gap = 12,
  style,
  ...props
}: ViewProps & { gap?: number }) {
  return <View {...props} style={[{ gap }, style]} />;
}
export function List({
  children,
  style,
  separatorInset = 16,
  ...props
}: ViewProps & { separatorInset?: number }) {
  const c = useColors();
  return (
    <View
      {...props}
      style={[
        { ...corners(), overflow: "hidden", backgroundColor: c.paper },
        style,
      ]}
    >
      {React.Children.toArray(children).map((child, index) => (
        <React.Fragment
          key={React.isValidElement(child) ? (child.key ?? index) : index}
        >
          {index > 0 && (
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                marginStart: separatorInset,
                marginEnd: 16,
                backgroundColor: c.edge,
              }}
            />
          )}
          {child}
        </React.Fragment>
      ))}
    </View>
  );
}
export function ListItem({
  title,
  onPress,
  children,
}: PropsWithChildren<{ title: string; onPress: () => void }>) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        paddingVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        backgroundColor: pressed ? c.soft : c.paper,
      })}
    >
      {children}
      <Text kind="body-md" style={{ flex: 1 }}>
        {title}
      </Text>
      <ChevronRight size={18} color={c.mute} />
    </Pressable>
  );
}

export function useReducedMotion() {
  const [reduce, set] = useState(true);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (live) set(v);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
export const springs = {
  smooth: { stiffness: 240, damping: 29 },
  snappy: { stiffness: 460, damping: 34 },
  playful: { stiffness: 360, damping: 21 },
  gentle: { stiffness: 150, damping: 24 },
};
export function useSpring(initial: number, preset: keyof typeof springs) {
  const value = useRef(new Animated.Value(initial)).current;
  const reduced = useReducedMotion();
  const target = useRef(initial);
  useEffect(() => {
    if (reduced) value.setValue(target.current);
  }, [reduced, value]);
  const move = (toValue: number, velocity = 0) => {
    target.current = toValue;
    if (reduced) value.setValue(toValue);
    else
      Animated.spring(value, {
        ...springs[preset],
        velocity,
        toValue,
        useNativeDriver: true,
      }).start();
  };
  return { value, move, reduced };
}
export function Button({
  children,
  variant = "primary",
  size = "medium",
  disabled,
  loading,
  selected,
  onPress,
}: ActionProps & {
  selected?: boolean;
  children: string;
  size?: "small" | "medium" | "large";
}) {
  const c = useColors(),
    { value, move } = useSpring(1, "snappy");
  const bg = {
    primary: c.brand,
    secondary: c.soft,
    quiet: "transparent",
    destructive: c.danger,
  }[variant];
  const color =
    variant === "quiet"
      ? c.brand
      : variant === "secondary"
        ? c.ink
        : variant === "destructive"
          ? c.paper
          : c.on;
  return (
    <Animated.View style={{ transform: [{ scale: value }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={children}
        accessibilityState={{
          selected,
          disabled: disabled || loading,
          busy: loading,
        }}
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={() => move(0.97)}
        onPressOut={() => move(1)}
        style={{
          ...corners(),
          minHeight: { small: 44, medium: 48, large: 56 }[size],
          paddingHorizontal: { small: 12, medium: 16, large: 20 }[size],
          paddingVertical: { small: 8, medium: 12, large: 16 }[size],
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.5 : 1,
          backgroundColor: bg,
        }}
      >
        <Text kind="label-lg" style={{ color, opacity: loading ? 0 : 1 }}>
          {children}
        </Text>
        {loading && (
          <View style={{ position: "absolute" }}>
            <LoadingIndicator color={color} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}
export function Switch({
  value,
  label,
  onChange,
  disabled,
}: {
  value: boolean;
  label: string;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const c = useColors(),
    spring = useSpring(value ? 20 : 0, "snappy");
  useEffect(() => spring.move(value ? 20 : 0), [value]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      onPress={() => onChange(!value)}
      disabled={disabled}
      style={{
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
        minHeight: 48,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text style={{ flex: 1 }}>{label}</Text>
      <View
        style={{
          ...corners(14),
          width: 48,
          height: 28,
          padding: 4,
          backgroundColor: value ? c.brand : c.line,
        }}
      >
        <Animated.View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: value ? c.on : c.paper,
            transform: [{ translateX: spring.value }],
          }}
        />
      </View>
    </Pressable>
  );
}
export function LoadingIndicator({ color }: { color?: string }) {
  const c = useColors(),
    reduced = useReducedMotion(),
    rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) {
      rotation.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [rotation, reduced]);
  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      style={{
        transform: [
          {
            rotate: rotation.interpolate({
              inputRange: [0, 1],
              outputRange: ["0deg", "360deg"],
            }),
          },
        ],
      }}
    >
      <LoaderCircle color={color ?? c.brand} size={20} />
    </Animated.View>
  );
}
export function Field({
  label,
  value,
  error,
  onChange,
  ...props
}: ValueProps &
  Pick<
    TextInputProps,
    | "autoFocus"
    | "onKeyPress"
    | "onSubmitEditing"
    | "submitBehavior"
    | "keyboardType"
    | "placeholder"
    | "maxLength"
    | "editable"
    | "multiline"
    | "secureTextEntry"
    | "autoCapitalize"
    | "autoComplete"
    | "textContentType"
  >) {
  const [focus, set] = useState(false),
    c = useColors();
  return (
    <Stack gap={6}>
      <Text kind="label-md">{label}</Text>
      <TextInput
        keyboardAppearance={c.dark ? "dark" : "light"}
        {...props}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        placeholderTextColor={c.mute}
        selectionColor={c.brand}
        style={{
          ...textStyle("body-md"),
          ...corners(),
          padding: 16,
          minHeight: props.multiline ? 132 : 52,
          textAlignVertical: props.multiline ? "top" : "center",
          color: c.ink,
          borderWidth: 1,
          borderColor: error ? c.danger : focus ? c.focus : c.edge,
        }}
      />
      {error && (
        <Text
          kind="caption"
          accessibilityRole="alert"
          style={{ color: c.danger }}
        >
          {error}
        </Text>
      )}
    </Stack>
  );
}
export const CurrencyField = (p: ValueProps) => (
  <Field
    {...p}
    keyboardType="decimal-pad"
    onChange={(v) => p.onChange(cleanAmount(v))}
  />
);
export const OTPField = (p: ValueProps) => (
  <Field
    {...p}
    keyboardType="number-pad"
    textContentType="oneTimeCode"
    onChange={(v) => p.onChange(otp(v))}
  />
);
export function Status({ tone, children }: PropsWithChildren<{ tone: Tone }>) {
  const c = useColors();
  return (
    <View
      style={{
        ...corners(),
        padding: 16,
        backgroundColor: c[`feedback-${tone}-tint`],
      }}
    >
      <Text style={{ color: c[tone] }}>{children}</Text>
    </View>
  );
}
export type TabsVariant = "segmented" | "underline" | "pill";
export function Tabs<T extends string>({
  options,
  value,
  onChange,
  variant = "segmented",
  renderIcon,
}: ChoiceProps<T> & {
  variant?: TabsVariant;
  renderIcon?: (option: T, color: string) => React.ReactNode;
}) {
  const c = useColors();
  return (
    <Stack
      gap={4}
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        ...(renderIcon
          ? { borderTopWidth: 1, borderColor: c.edge, paddingTop: 6 }
          : {}),
      }}
    >
      {options.map((v) => (
        <Pressable
          key={v}
          accessibilityRole="tab"
          accessibilityState={{ selected: v === value }}
          onPress={() => onChange(v)}
          style={{
            ...corners(variant === "pill" ? 24 : 14),
            minHeight: 44,
            padding: renderIcon ? 4 : 12,
            ...(renderIcon
              ? { flex: 1, alignItems: "center" as const, gap: 5 }
              : {}),
            backgroundColor:
              !renderIcon && v === value && variant !== "underline"
                ? variant === "pill"
                  ? c.brand
                  : c["background-selected"]
                : "transparent",
          }}
        >
          {renderIcon?.(v, v === value ? c.brand : c.mute)}
          <Text
            kind={renderIcon ? "caption" : "label-md"}
            style={{
              textAlign: "center",
              color: renderIcon
                ? v === value
                  ? c.brand
                  : c.mute
                : variant === "pill" && value === v
                  ? c.on
                  : c.ink,
            }}
          >
            {v}
          </Text>
          {variant === "underline" && v === value && (
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 8,
                right: 8,
                height: 3,
                borderRadius: 2,
                backgroundColor: c.brand,
              }}
            />
          )}
        </Pressable>
      ))}
    </Stack>
  );
}
type Overlay = PropsWithChildren<{
  visible: boolean;
  title: string;
  onClose: () => void;
}>;
function Backdrop({ onClose }: Pick<Overlay, "onClose">) {
  return (
    <Pressable
      testID="overlay-backdrop"
      accessible={false}
      importantForAccessibility="no"
      style={StyleSheet.absoluteFill}
      onPress={onClose}
    />
  );
}

function CloseIcon({ onClose }: Pick<Overlay, "onClose">) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close"
      onPress={onClose}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        ...corners(22),
        backgroundColor: pressed ? c.soft : "transparent",
      })}
    >
      <X color={c.ink} size={22} />
    </Pressable>
  );
}

export function Dialog({ visible, title, onClose, children }: Overlay) {
  const c = useColors();
  const spaciousText = useWindowDimensions().fontScale >= 2;
  const heading = (
    <Text
      accessibilityRole="header"
      kind={spaciousText ? "heading-sm" : "heading-lg"}
    >
      {title}
    </Text>
  );
  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
        style={{
          flex: 1,
          justifyContent: "center",
          padding: spaciousText ? 12 : 24,
          backgroundColor: c["overlay-scrim"],
        }}
      >
        <Backdrop onClose={onClose} />
        <Stack
          style={{
            ...corners(24),
            backgroundColor: c.paper,
            padding: spaciousText ? 12 : 24,
            maxHeight: spaciousText ? "90%" : "85%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
            }}
          >
            {!spaciousText && <View style={{ flex: 1 }}>{heading}</View>}
            <CloseIcon onClose={onClose} />
          </View>
          <ScrollView
            contentContainerStyle={{ gap: 8 }}
            keyboardShouldPersistTaps="handled"
          >
            {spaciousText && heading}
            {children}
          </ScrollView>
        </Stack>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Canvas({
  visible,
  title,
  onClose,
  children,
  onDismiss,
  bottomInset = 0,
  topInset = 0,
}: Overlay & {
  onDismiss?: () => void;
  bottomInset?: number;
  topInset?: number;
}) {
  const heading = useRef<React.ComponentRef<typeof View>>(null);
  const { fontScale, width } = useWindowDimensions();
  const stacked = fontScale >= 2 || (width < 340 && fontScale >= 1.5);
  const wasVisible = useRef(false);
  useEffect(() => {
    if (Platform.OS !== "ios" && wasVisible.current && !visible) onDismiss?.();
    wasVisible.current = visible;
  }, [visible, onDismiss]);
  const c = useColors(),
    { value, move, reduced } = useSpring(0, "smooth");
  const [expanded, set] = useState(false);
  const start = useRef(0);
  const { height } = useWindowDimensions();
  const [size, resize] = useState(height);
  const [chrome, measure] = useState(0),
    [content, extent] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null),
    position = useRef(0);
  const fitted = sheetHeight(size, topInset, chrome, content, expanded);
  const settle = (full: boolean, velocity = 0) => {
    set(full);
    move(0, velocity);
  };
  useEffect(() => {
    if (!visible) {
      set(false);
      value.setValue(0);
      position.current = 0;
      extent(0);
      measure(0);
    }
  }, [visible, value]);
  React.useLayoutEffect(() => {
    const max = Math.max(0, content + chrome - fitted);
    if (position.current > max) {
      position.current = max;
      scroll.current?.scrollTo({ y: max, animated: false });
    }
  }, [fitted, chrome, content]);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !reduced && Math.abs(g.dy) > 4,
    onPanResponderGrant: () => value.stopAnimation((n) => (start.current = n)),
    onPanResponderMove: (_, g) =>
      value.setValue(Math.max(0, start.current + g.dy)),
    onPanResponderRelease: (_, g) => {
      if (!expanded && g.dy > fitted * 0.23) onClose();
      else
        settle(
          Math.abs(g.vy) > 0.4
            ? g.vy < 0
            : g.dy < -24 || (expanded && g.dy < 24),
          g.vy * 1000,
        );
    },
    onPanResponderTerminate: () => settle(expanded),
  });
  const titleView = (
    <View
      ref={heading}
      accessible
      accessibilityRole="header"
      accessibilityLabel={title}
    >
      <Text
        kind={stacked ? "heading-sm" : "heading-md"}
        style={{ textAlign: "center" }}
      >
        {title}
      </Text>
    </View>
  );
  return (
    <Modal
      visible={visible}
      transparent
      onRequestClose={onClose}
      onDismiss={Platform.OS === "ios" ? onDismiss : undefined}
      onShow={() => {
        if (heading.current)
          AccessibilityInfo.sendAccessibilityEvent(heading.current, "focus");
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: c["overlay-scrim"] }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          onLayout={(e) => resize(e.nativeEvent.layout.height)}
          style={{ flex: 1, justifyContent: "flex-end" }}
        >
          <Backdrop onClose={onClose} />
          <Animated.View
            style={{
              maxHeight: fitted,
              height: expanded ? fitted : undefined,
              ...corners(28),
              backgroundColor: c.paper,
              paddingHorizontal: 20,
              transform: [{ translateY: value }],
            }}
          >
            <View onLayout={(e) => measure(e.nativeEvent.layout.height)}>
              <View
                {...pan.panHandlers}
                style={{ alignItems: "center", paddingTop: 6 }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Resize sheet"
                  accessibilityState={{ expanded }}
                  onPress={() => settle(!expanded)}
                  style={{
                    width: 84,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: c.edge,
                    }}
                  />
                </Pressable>
                {!stacked && titleView}
              </View>
              <View style={{ position: "absolute", top: 6, right: 0 }}>
                <CloseIcon onClose={onClose} />
              </View>
            </View>
            <ScrollView
              ref={scroll}
              style={{ flexGrow: expanded ? 1 : 0, flexShrink: 1 }}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={(_, height) => extent(height)}
              onScroll={(e) => {
                position.current = e.nativeEvent.contentOffset.y;
              }}
              scrollEventThrottle={32}
              contentContainerStyle={{
                paddingTop: 20,
                gap: stacked ? 16 : 0,
                paddingBottom: Math.max(24, bottomInset + 16),
              }}
            >
              {stacked && titleView}
              {children}
            </ScrollView>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ScreenHeader({
  title,
  titleIcon,
  leading,
  trailing,
  onTitlePress,
  large = false,
  actionWidth = 48,
}: {
  title: string;
  titleIcon?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onTitlePress?: () => void;
  large?: boolean;
  actionWidth?: number;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked =
    fontScale >= 2 || width - 2 * actionWidth - 48 < 110 * fontScale;
  const titleText = (
    <Text
      accessibilityRole={onTitlePress ? undefined : "header"}
      kind={large ? "display" : stacked ? "heading-sm" : "heading-md"}
      style={{ textAlign: "center" }}
    >
      {title}
    </Text>
  );
  const heading = titleIcon ? (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
      }}
    >
      {titleIcon}
      <View style={{ flexShrink: 1 }}>{titleText}</View>
    </View>
  ) : (
    titleText
  );
  const control = onTitlePress ? (
    <Pressable
      accessible
      focusable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint="Opens usage details"
      onPress={onTitlePress}
      style={{
        minHeight: 48,
        paddingVertical: 8,
        justifyContent: "center",
      }}
    >
      {heading}
    </Pressable>
  ) : (
    heading
  );
  if (stacked && (leading || trailing))
    return (
      <View style={{ flexDirection: "column", paddingHorizontal: 8 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            minHeight: 48,
          }}
        >
          <View
            style={{
              width: actionWidth,
              alignItems: actionWidth === 48 ? "center" : "flex-start",
            }}
          >
            {leading}
          </View>
          <View
            style={{
              width: actionWidth,
              alignItems: actionWidth === 48 ? "center" : "flex-end",
            }}
          >
            {trailing}
          </View>
        </View>
        {control}
      </View>
    );
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        minHeight: 52,
      }}
    >
      <View
        style={{
          width: actionWidth,
          alignItems: actionWidth === 48 ? "center" : "flex-start",
        }}
      >
        {leading}
      </View>
      <View style={{ flex: 1, paddingHorizontal: 4 }}>{control}</View>
      <View
        style={{
          width: actionWidth,
          alignItems: actionWidth === 48 ? "center" : "flex-end",
        }}
      >
        {trailing}
      </View>
    </View>
  );
}
export function Card({ style, ...props }: ViewProps) {
  const c = useColors();
  return (
    <Stack
      {...props}
      style={[{ ...corners(), padding: 16, backgroundColor: c.soft }, style]}
    />
  );
}

export function SidePanel({
  visible,
  title,
  onClose,
  children,
  onDismiss,
  topInset = 0,
  bottomInset = 0,
}: Overlay & {
  onDismiss?: () => void;
  topInset?: number;
  bottomInset?: number;
}) {
  const c = useColors(),
    { width } = useWindowDimensions(),
    panelWidth = Math.min(600, width);
  const { value, move } = useSpring(panelWidth, "smooth");
  const heading = useRef<React.ComponentRef<typeof View>>(null),
    previous = useRef(false);
  useEffect(() => {
    if (!visible && previous.current) {
      value.setValue(panelWidth);
      if (Platform.OS !== "ios") onDismiss?.();
    }
    previous.current = visible;
  }, [visible, panelWidth, value, onDismiss]);
  return (
    <Modal
      visible={visible}
      transparent
      onRequestClose={onClose}
      onDismiss={Platform.OS === "ios" ? onDismiss : undefined}
      onShow={() => {
        move(0);
        if (heading.current)
          AccessibilityInfo.sendAccessibilityEvent(heading.current, "focus");
      }}
    >
      <View
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
        style={{
          flex: 1,
          backgroundColor: c["overlay-scrim"],
          alignItems: "flex-end",
        }}
      >
        <Animated.View
          style={{
            flex: 1,
            width: panelWidth,
            backgroundColor: c.paper,
            paddingHorizontal: 20,
            paddingTop: topInset + 8,
            paddingBottom: bottomInset + 12,
            gap: 16,
            transform: [{ translateX: value }],
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel={title}
              ref={heading}
            >
              <Text kind="heading-md">{title}</Text>
            </View>
            <Button variant="quiet" onPress={onClose}>
              Close
            </Button>
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}
