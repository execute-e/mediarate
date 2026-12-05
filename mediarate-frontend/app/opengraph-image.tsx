import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/src/shared/const/site";
import { ImageResponse } from "next/og";

// * the link preview for pages without their own picture (home, discover, auth).
// * generated once at build time

export const alt = DEFAULT_OG_IMAGE.alt;
export const size = {
  width: DEFAULT_OG_IMAGE.width,
  height: DEFAULT_OG_IMAGE.height,
};
export const contentType = "image/png";

// * the dark theme colors from globals.css
const BACKGROUND = "#1b2230";
const FOREGROUND = "#eef1f5";
const MUTED = "#9aa3b2";
const BRAND = "#007e57";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: BACKGROUND,
          color: FOREGROUND,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="112" height="112" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill={BRAND} />
            <polygon
              points="32,13 37.55,26.35 51.97,27.51 40.99,36.92 44.34,50.99 32,43.45 19.66,50.99 23.01,36.92 12.03,27.51 26.45,26.35"
              fill="#fff"
              stroke="#fff"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ fontSize: 96 }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 64 }}>
          Rate what you watch
        </div>
        <div style={{ marginTop: 20, fontSize: 36, color: MUTED, maxWidth: 900 }}>
          {SITE_DESCRIPTION}
        </div>
      </div>
    ),
    size,
  );
}
