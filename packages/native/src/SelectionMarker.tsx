import React from "react";
import { View } from "react-native";
import { useColors } from "./primitives";

export function SelectionMarker() {
  const c = useColors();
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        alignSelf: "center",
        bottom: 4,
        width: 18,
        height: 3,
        borderRadius: 2,
        backgroundColor: c["selection-indicator"],
      }}
    />
  );
}
