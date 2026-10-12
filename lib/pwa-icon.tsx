import type { CSSProperties, ReactElement } from "react";
import {
  PWA_BACKGROUND_COLOR,
  PWA_CANVAS_COLOR,
  PWA_INK_COLOR,
} from "@/lib/pwa-brand";

type PwaIconMarkProps = {
  size: number;
  maskable?: boolean;
};

/**
 * Temporary AI Docent mark: ivory field, framed canvas, museum label.
 * Kept geometric so it stays readable at 192px and in Android adaptive masks.
 */
export function PwaIconMark({
  size,
  maskable = false,
}: PwaIconMarkProps): ReactElement {
  const content = Math.round(size * (maskable ? 0.62 : 0.54));
  const frameWidth = content;
  const frameHeight = Math.round(content * 0.78);
  const stroke = Math.max(4, Math.round(size * (maskable ? 0.038 : 0.042)));
  const labelWidth = Math.round(frameWidth * 0.56);
  const labelHeight = Math.max(6, Math.round(size * 0.034));
  const gap = Math.max(6, Math.round(size * 0.04));

  const root: CSSProperties = {
    width: size,
    height: size,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: PWA_BACKGROUND_COLOR,
  };

  const stack: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  };

  const frame: CSSProperties = {
    width: frameWidth,
    height: frameHeight,
    display: "flex",
    borderWidth: stroke,
    borderStyle: "solid",
    borderColor: PWA_INK_COLOR,
    background: PWA_CANVAS_COLOR,
  };

  const label: CSSProperties = {
    width: labelWidth,
    height: labelHeight,
    marginTop: gap,
    display: "flex",
    background: PWA_INK_COLOR,
  };

  return (
    <div style={root}>
      <div style={stack}>
        <div style={frame} />
        <div style={label} />
      </div>
    </div>
  );
}
