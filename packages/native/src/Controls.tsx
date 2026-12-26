export type { DatePickerRange } from "./controlValues";
import {
  sliderValue,
  calendarWeeks,
  filterOptions,
  orderedDays,
  selectRange,
  toggleDay,
  rangeSummary,
  type DatePickerRange,
} from "./controlValues";
import React, { useState } from "react";
import {
  View,
  Pressable,
  TextInput,
  Keyboard,
  GestureResponderEvent,
  useWindowDimensions,
} from "react-native";
import { Check, Minus, Search, X, ChevronDown } from "lucide-react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { ChoiceProps, ValueProps, formatDate } from "@luma/core";
import {
  Stack,
  Text,
  Button,
  Dialog,
  useColors,
  corners,
  textStyle,
} from "./primitives";
import { SelectionMarker } from "./SelectionMarker";

type Toggle = {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
};
export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
  indeterminate,
  size = "default",
}: Toggle & { indeterminate?: boolean; size?: "small" | "default" }) {
  const c = useColors(),
    small = size === "small",
    side = small ? 18 : 24,
    mark = checked || indeterminate,
    Icon = indeterminate ? Minus : Check;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{
        checked: indeterminate ? "mixed" : checked,
        disabled,
      }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={{
        minWidth: 48,
        minHeight: 48,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View
        style={{
          width: side,
          height: side,
          flexShrink: 0,
          ...corners(small ? 4 : 6),
          borderWidth: small ? 1.5 : 2,
          borderColor: mark ? c.brand : c.line,
          backgroundColor: mark ? c.brand : c.paper,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {mark && <Icon color={c.on} size={small ? 14 : 18} strokeWidth={3} />}
      </View>
      <Text style={{ flex: 1 }}>{label}</Text>
    </Pressable>
  );
}
export function Chip({ label, checked, onChange, disabled }: Toggle) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: checked, disabled }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={{
        ...corners(),
        alignSelf: "flex-start",
        minHeight: 44,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: checked ? c["background-selected"] : c.soft,
        opacity: disabled ? 0.5 : 1,
        flexDirection: "row",
        gap: 8,
      }}
    >
      {checked && <Check color={c.brand} size={20} />}
      <Text kind="label-md">{label}</Text>
    </Pressable>
  );
}
type Group<T extends string> = ChoiceProps<T> & {
  label: string;
  disabled?: boolean;
};
export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: Group<T>) {
  const c = useColors();
  return (
    <Stack gap={4} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text kind="label-md">{label}</Text>
      {options.map((v) => (
        <Pressable
          key={v}
          disabled={disabled}
          accessibilityRole="radio"
          accessibilityState={{ checked: v === value, disabled }}
          onPress={() => onChange(v)}
          style={{
            flexDirection: "row",
            gap: 12,
            alignItems: "center",
            minHeight: 48,
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: v === value ? c.brand : c.line,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {v === value && (
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: c.brand,
                }}
              />
            )}
          </View>
          <Text style={{ flex: 1 }}>{v}</Text>
        </Pressable>
      ))}
    </Stack>
  );
}
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: Group<T>) {
  const c = useColors();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale >= 1.3;
  return (
    <Stack gap={8}>
      <Text kind="label-md">{label}</Text>
      <Stack
        gap={4}
        style={{
          ...corners(),
          padding: 4,
          backgroundColor: c.soft,
          flexDirection: stacked ? "column" : "row",
          flexWrap: stacked ? "nowrap" : "wrap",
        }}
      >
        {options.map((v) => (
          <Pressable
            key={v}
            accessibilityRole="button"
            accessibilityState={{ selected: v === value, disabled }}
            disabled={disabled}
            onPress={() => onChange(v)}
            style={{
              ...corners(14),
              flexGrow: stacked ? 0 : 1,
              flexBasis: stacked || fontScale > 1 ? "auto" : 0,
              maxWidth: "100%",
              minHeight: 44,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 8,
              paddingTop: 6,
              paddingBottom: 10,
              backgroundColor: v === value ? c["selection-fill"] : c.soft,
              ...(v === value && {
                shadowColor: c.shadow,
                shadowOffset: { width: 0, height: 1 },
                shadowRadius: 2,
                shadowOpacity: c.dark ? 0.24 : 0.1,
                elevation: 2,
              }),
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <Text
              kind="label-md"
              style={{
                textAlign: "center",
                color: v === value ? c["selection-content"] : c.ink,
              }}
            >
              {v}
            </Text>
            {v === value && <SelectionMarker />}
          </Pressable>
        ))}
      </Stack>
    </Stack>
  );
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  format = String,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  format?: (n: number) => string;
}) {
  const c = useColors(),
    [width, resize] = useState(0);
  const range = max - min,
    track = Math.max(0, width - 28);
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const offset = range > 0 ? (track * (clamp(value) - min)) / range : 0;
  function change(n: number) {
    if (!disabled && step > 0 && range > 0)
      onChange(sliderValue(n, min, max, step));
  }
  function drag(e: GestureResponderEvent) {
    if (track) change(min + ((e.nativeEvent.locationX - 14) * range) / track);
  }
  return (
    <Stack gap={4}>
      <Text kind="label-md">
        {label} · {format(value)}
      </Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        accessibilityValue={{ min, max, now: value, text: format(value) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          change(
            value + (e.nativeEvent.actionName === "increment" ? step : -step),
          )
        }
        onLayout={(e) => resize(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !disabled}
        onResponderGrant={drag}
        onResponderMove={drag}
        style={{
          height: 48,
          justifyContent: "center",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <View
          pointerEvents="none"
          style={{
            height: 6,
            borderRadius: 3,
            marginHorizontal: 14,
            backgroundColor: c.edge,
          }}
        >
          <View
            style={{
              height: 6,
              borderRadius: 3,
              width: offset,
              backgroundColor: c.brand,
            }}
          />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: offset,
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: c.brand,
            borderColor: c.paper,
            borderWidth: 2,
          }}
        />
      </View>
    </Stack>
  );
}
export function SearchField({
  label,
  value,
  onChange,
  autoFocus,
  placeholder = label,
}: Omit<ValueProps, "error"> & { autoFocus?: boolean; placeholder?: string }) {
  const c = useColors(),
    [focus, set] = useState(false);
  return (
    <Stack
      style={{
        flexDirection: "row",
        alignItems: "center",
        ...corners(),
        borderWidth: 1,
        borderColor: focus ? c.focus : c.edge,
        paddingLeft: 16,
        paddingRight: 4,
      }}
    >
      <Search color={c.mute} size={20} />
      <TextInput
        autoFocus={autoFocus}
        keyboardAppearance={c.dark ? "dark" : "light"}
        accessibilityLabel={label}
        accessibilityRole="search"
        value={value}
        onChangeText={onChange}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        placeholder={placeholder}
        placeholderTextColor={c.mute}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={Keyboard.dismiss}
        style={{
          flex: 1,
          minHeight: 48,
          color: c.ink,
          ...textStyle("body-md"),
        }}
      />
      {!!value && (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          onPress={() => onChange("")}
          style={{ padding: 12 }}
        >
          <X size={20} color={c.mute} />
        </Pressable>
      )}
    </Stack>
  );
}
export type DropdownProps<T extends string> = {
  label: string;
  accessibilityLabel?: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T | null) => void;
  searchable?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  disabledOptions?: readonly T[];
  placeholder?: string;
};
export function Dropdown<T extends string>({
  trigger,
  label,
  accessibilityLabel = label,
  options,
  value,
  onChange,
  searchable = true,
  disabled,
  clearable = true,
  disabledOptions = [],
  placeholder = "Choose an option",
}: DropdownProps<T> & { trigger?: React.ReactNode }) {
  const c = useColors(),
    [open, setOpen] = useState(false),
    [query, setQuery] = useState("");
  const matches = filterOptions(options, searchable ? query : "");
  function close() {
    Keyboard.dismiss();
    setOpen(false);
    setQuery("");
  }
  return (
    <Stack gap={8}>
      {trigger ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ text: value ?? placeholder }}
          accessibilityState={{ expanded: open, disabled }}
          disabled={disabled}
          onPress={() => setOpen(true)}
        >
          {trigger}
        </Pressable>
      ) : (
        <>
          <Text kind="label-md">{label}</Text>
          <Stack
            gap={0}
            style={{
              ...corners(),
              borderColor: c.edge,
              borderWidth: 1,
              flexDirection: "row",
              alignItems: "center",
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <Pressable
              accessibilityRole="combobox"
              accessibilityLabel={accessibilityLabel}
              accessibilityValue={{ text: value ?? placeholder }}
              accessibilityState={{ expanded: open, disabled }}
              disabled={disabled}
              onPress={() => setOpen(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                flex: 1,
                paddingHorizontal: 16,
                paddingVertical: 12,
              }}
            >
              <Text style={{ flex: 1, color: value ? c.ink : c.mute }}>
                {value ?? placeholder}
              </Text>
              <ChevronDown color={c.brand} size={20} />
            </Pressable>
            {clearable && value !== null && (
              <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={"Clear " + accessibilityLabel}
                onPress={() => onChange(null)}
                style={{ padding: 12 }}
              >
                <X size={20} color={c.mute} />
              </Pressable>
            )}
          </Stack>
        </>
      )}
      <Dialog visible={open} title={accessibilityLabel} onClose={close}>
        <Stack>
          {searchable && (
            <SearchField
              label={"Search " + accessibilityLabel}
              value={query}
              onChange={setQuery}
            />
          )}
          {!matches.length && (
            <Text accessibilityLiveRegion="polite">No matches found</Text>
          )}
          {matches.map((v) => {
            const blocked = disabledOptions.includes(v);
            return (
              <Pressable
                key={v}
                accessibilityRole="button"
                disabled={blocked}
                accessibilityState={{
                  selected: v === value,
                  disabled: blocked,
                }}
                onPress={() => {
                  onChange(v);
                  close();
                }}
                style={{
                  minHeight: 48,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Text style={{ flex: 1, color: blocked ? c.mute : c.ink }}>
                  {v}
                </Text>
                {blocked && (
                  <Text kind="caption" style={{ color: c.mute }}>
                    Unavailable
                  </Text>
                )}
                {v === value && <Check color={c.brand} size={20} />}
              </Pressable>
            );
          })}
        </Stack>
      </Dialog>
    </Stack>
  );
}
export function Select<T extends string>({ onChange, ...props }: Group<T>) {
  return (
    <Dropdown<T>
      {...props}
      searchable={false}
      clearable={false}
      onChange={(v) => {
        if (v !== null) onChange(v);
      }}
    />
  );
}
export type DatePickerProps = { label?: string } & (
  | {
      mode?: "single";
      value: Date | null;
      onChange: (date: Date) => void;
      onClear?: () => void;
    }
  | {
      mode: "multiple";
      value: readonly Date[];
      onChange: (dates: Date[]) => void;
    }
  | {
      mode: "range";
      value: Readonly<DatePickerRange>;
      onChange: (dates: DatePickerRange) => void;
    }
);
export function DatePicker(props: DatePickerProps) {
  const [cursor, set] = useState<Date | null>(null),
    c = useColors();
  const dates = orderedDays(
    props.mode === "multiple" || props.mode === "range"
      ? props.value
      : props.value
        ? [props.value]
        : [],
  );
  const [start, end] = dates;
  const range = props.mode === "range";
  const current = cursor ?? start ?? new Date();
  const year = current.getFullYear(),
    month = current.getMonth();
  const clear =
    props.mode === "multiple" || props.mode === "range"
      ? () => props.onChange([])
      : props.onClear;
  const summary = range
    ? rangeSummary(start, end)
    : props.mode === "multiple"
      ? dates.length + " selected"
      : start
        ? formatDate(start)
        : "Choose date";
  function choose(day: Date) {
    if (props.mode === "multiple") props.onChange(toggleDay(props.value, day));
    else if (props.mode === "range")
      props.onChange(selectRange(props.value, day));
    else {
      props.onChange(day);
      set(null);
    }
  }
  return (
    <Stack gap={12}>
      <Text kind="label-md">
        {props.label ??
          (range
            ? "Date range"
            : props.mode === "multiple"
              ? "Choose dates"
              : "Choose date")}
      </Text>
      {range && (
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Start date", "End date"].map((label, index) => (
            <Stack
              key={label}
              gap={4}
              style={{
                flex: 1,
                ...corners(14),
                padding: 12,
                backgroundColor: c.soft,
              }}
            >
              <Text kind="caption" style={{ color: c.mute }}>
                {label}
              </Text>
              <Text kind="label-md">
                {dates[index] ? formatDate(dates[index]) : "Choose date"}
              </Text>
            </Stack>
          ))}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: !!cursor }}
        accessibilityHint={cursor ? "Close calendar" : "Open calendar"}
        onPress={() => set(cursor ? null : current)}
        style={{
          ...corners(),
          backgroundColor: c.soft,
          minHeight: 48,
          padding: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Text
          kind="label-lg"
          accessibilityLiveRegion="polite"
          style={{ flex: 1 }}
        >
          {summary}
        </Text>
        <ChevronDown
          size={20}
          color={c.brand}
          style={{ transform: [{ rotate: cursor ? "180deg" : "0deg" }] }}
        />
      </Pressable>
      {cursor && (
        <Stack gap={4}>
          <Stack
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              onPress={() => set(new Date(year, month - 1, 1))}
              style={{ padding: 12 }}
            >
              <ChevronLeft color={c.brand} size={20} />
            </Pressable>
            <Text kind="heading-sm" style={{ flex: 1, textAlign: "center" }}>
              {cursor.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              onPress={() => set(new Date(year, month + 1, 1))}
              style={{ padding: 12 }}
            >
              <ChevronRight color={c.brand} size={20} />
            </Pressable>
          </Stack>
          <View style={{ flexDirection: "row" }}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <Text
                key={day}
                kind="caption"
                style={{ flex: 1, textAlign: "center", color: c.mute }}
              >
                {day}
              </Text>
            ))}
          </View>
          {calendarWeeks(year, month).map((days, week) => (
            <View key={week} style={{ flexDirection: "row" }}>
              {days.map((date, i) => {
                if (!date) return <View key={i} style={{ flex: 1 }} />;
                const n = date.getDate(),
                  endpoint = dates.some((d) => +d === +date),
                  inside =
                    range && !!start && !!end && date > start && date < end,
                  selected = endpoint || inside;
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    accessibilityLabel={formatDate(date)}
                    accessibilityState={{ selected }}
                    onPress={() => choose(date)}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: 44,
                      alignItems: "center",
                      justifyContent: "center",
                      ...corners(),
                      backgroundColor: endpoint
                        ? c.brand
                        : inside || pressed
                          ? c["background-selected"]
                          : c.paper,
                    })}
                  >
                    <Text style={{ color: endpoint ? c.on : c.ink }}>{n}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Stack>
      )}
      {props.mode === "multiple" && dates.length > 0 && (
        <Text kind="body-sm">{dates.map((d) => formatDate(d)).join(", ")}</Text>
      )}
      {clear && dates.length > 0 && (
        <Button variant="quiet" onPress={clear}>
          {range ? "Clear range" : "Clear"}
        </Button>
      )}
    </Stack>
  );
}

export function Pagination({
  page,
  pages,
  onChange,
  label = "Pagination",
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  label?: string;
}) {
  const total = Number.isFinite(pages) ? Math.max(0, Math.floor(pages)) : 0;
  if (!total) return null;
  const current = Number.isFinite(page)
    ? Math.min(total, Math.max(1, Math.floor(page)))
    : 1;
  return (
    <View
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Button
        variant="secondary"
        disabled={current === 1}
        onPress={() => onChange(current - 1)}
      >
        Previous
      </Button>
      <Text accessibilityLiveRegion="polite" kind="caption">
        Page {current} of {total}
      </Text>
      <Button
        variant="secondary"
        disabled={current === total}
        onPress={() => onChange(current + 1)}
      >
        Next
      </Button>
    </View>
  );
}
