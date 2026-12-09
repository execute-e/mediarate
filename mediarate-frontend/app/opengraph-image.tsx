import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/src/shared/const/site";
import { ImageResponse } from "next/og";

// * the link preview for pages without their own picture (home, discover, auth).
// * generated once at build time, styled like the hero on the home page

export const alt = DEFAULT_OG_IMAGE.alt;
export const size = {
  width: DEFAULT_OG_IMAGE.width,
  height: DEFAULT_OG_IMAGE.height,
};
export const contentType = "image/png";

// * hex values of the oklch tokens in globals.css (satori does not read oklch)
const HERO = "#6130e7";
const BACKGROUND = "#f7f5ff";
const POP = "#fdd506";
const CORAL = "#ff5e63";
const RATING = "#f9c635";

const STAR_POINTS =
  "32,13 37.55,26.35 51.97,27.51 40.99,36.92 44.34,50.99 32,43.45 19.66,50.99 23.01,36.92 12.03,27.51 26.45,26.35";

// * the display font of the site. the build has network access (next/font needs it too),
// * if the download fails the card falls back to the default font
async function loadDisplayFont() {
  try {
    const css = await (
      await fetch(
        "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700",
      )
    ).text();
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
    )?.[1];
    if (!url) return null;

    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const font = await loadDisplayFont();
  const fontFamily = font ? "Space Grotesk" : "sans-serif";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        padding: 36,
        background: BACKGROUND,
        fontFamily,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: "0 96px 0 120px",
          borderRadius: 48,
          background: HERO,
          color: "#fff",
          overflow: "hidden",
        }}
      >
        {/* a sun and a coral half-circle */}
        <div
          style={{
            position: "absolute",
            top: -90,
            right: 300,
            width: 260,
            height: 260,
            borderRadius: 9999,
            background: POP,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -130,
            right: -100,
            width: 340,
            height: 340,
            borderRadius: 9999,
            background: CORAL,
          }}
        />

        {/* film-strip perforations along the left edge */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: 52,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            alignItems: "center",
            padding: "20px 0",
            borderRight: "2px dashed rgba(255,255,255,0.3)",
          }}
        >
          {Array.from({ length: 9 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 16,
                height: 24,
                borderRadius: 4,
                background: BACKGROUND,
              }}
            />
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 64 64">
            <polygon
              points={STAR_POINTS}
              fill={RATING}
              stroke={RATING}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ fontSize: 60, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontSize: 82,
            fontWeight: 700,
            lineHeight: 1.05,
          }}
        >
          Rate what you&nbsp;
          <div style={{ position: "relative", display: "flex" }}>
            <div
              style={{
                position: "absolute",
                left: -8,
                right: -8,
                bottom: 0,
                height: 24,
                borderRadius: 4,
                background: POP,
                opacity: 0.85,
              }}
            />
            <div style={{ position: "relative" }}>enjoy</div>
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            maxWidth: 940,
            fontSize: 30,
            lineHeight: 1.35,
            color: "rgba(255,255,255,0.82)",
          }}
        >
          {SITE_DESCRIPTION}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: font
        ? [{ name: "Space Grotesk", data: font, weight: 700, style: "normal" }]
        : undefined,
    },
  );
}
