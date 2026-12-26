import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Clipboard,
  FlatList,
  Keyboard,
  Pressable,
  View,
  Text as NativeText,
} from "react-native";
import { CodeXml } from "lucide-react-native";
import {
  Button,
  SidePanel,
  Dropdown,
  Stack,
  Text,
  corners,
  useColors,
} from "@luma/native";
import { examples, files } from "./sources.generated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const syntax =
  /("[^"\n]*"|'[^'\n]*'|\/\/[^\n]*|<\/?[A-Za-z.]+|\b(?:return|const|let|export|import|function|if|else|true|false|from|type|async|await)\b)/g;
function CodeBlock({ code }: { code: string }) {
  const c = useColors();
  const chunks = React.useMemo(
    () => code.match(/(?:[^\n]*\n|[^\n]+$){1,24}/g) ?? [],
    [code],
  );
  return (
    <FlatList
      style={{ flex: 1 }}
      initialNumToRender={2}
      data={chunks}
      keyExtractor={(_, i) => String(i)}
      renderItem={({ item }) => (
        <Text selectable kind="code-sm">
          {item.split(syntax).map((part, i) =>
            i % 2 ? (
              <NativeText
                key={i}
                style={{
                  color: part.startsWith("/")
                    ? c.mute
                    : /^["']/.test(part)
                      ? c.good
                      : c.brand,
                }}
              >
                {part}
              </NativeText>
            ) : (
              part
            ),
          )}
        </Text>
      )}
    />
  );
}
export function ViewCode({ name, inline }: { name: string; inline?: boolean }) {
  const c = useColors(),
    insets = useSafeAreaInsets(),
    options = examples[name];
  const [file, choose] = useState(options[0]),
    [visible, show] = useState(false),
    [status, notify] = useState(""),
    [keyboard, typing] = useState(false);
  const button = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    const a = Keyboard.addListener("keyboardDidShow", () => typing(true)),
      b = Keyboard.addListener("keyboardDidHide", () => typing(false));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => notify(""), 2600);
      return () => clearTimeout(timer);
    }
  }, [status]);
  function restore() {
    if (button.current) {
      button.current.focus();
      AccessibilityInfo.sendAccessibilityEvent(button.current, "focus");
    }
  }
  return (
    <>
      {!keyboard && (
        <Pressable
          ref={button}
          focusable
          accessibilityRole="button"
          accessibilityLabel={"View code for " + name}
          onPress={() => {
            Keyboard.dismiss();
            show(true);
          }}
          style={{
            position: "absolute",
            right: inline ? 0 : 16,
            bottom: inline ? 0 : 16,
            width: 46,
            height: 46,
            ...corners(18),
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: c.edge,
            backgroundColor: c.paper,
            shadowColor: c.shadow,
            shadowRadius: 8,
            shadowOpacity: 0.1,
            shadowOffset: { width: 0, height: 3 },
            elevation: 4,
          }}
        >
          <CodeXml size={20} color={c.brand} />
        </Pressable>
      )}
      <SidePanel
        title="View code"
        visible={visible}
        onClose={() => show(false)}
        onDismiss={restore}
        topInset={insets.top}
        bottomInset={insets.bottom}
      >
        {visible && (
          <Stack style={{ flex: 1 }}>
            <Dropdown
              label="Source file"
              options={options}
              value={file}
              searchable={false}
              clearable={false}
              onChange={(v) => {
                if (v) choose(v);
                notify("");
              }}
            />
            <Button
              variant="secondary"
              onPress={() => {
                try {
                  Clipboard.setString(files[file]);
                  notify("Copied");
                } catch {
                  notify("Select and copy the code manually.");
                }
              }}
            >
              Copy code
            </Button>
            {status && <Text accessibilityLiveRegion="polite">{status}</Text>}
            <CodeBlock key={file} code={files[file]} />
          </Stack>
        )}
      </SidePanel>
    </>
  );
}
