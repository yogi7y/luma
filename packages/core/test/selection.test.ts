import { expect, it } from "vitest";
import { palette, themeNames } from "../src";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const v = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

it.each(themeNames)(
  "keeps selection outlines and labels readable in %s",
  (name) => {
    const c = palette(name);
    const fill = c["background-selected"];
    for (const surface of [c.floating, c.soft, fill]) {
      expect(
        contrast(c["selection-indicator"], surface),
        "Selection outline against " + surface,
      ).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(c["selection-content"], fill)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.mute, c.floating)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.ink, c.soft)).toBeGreaterThanOrEqual(4.5);
  },
);
