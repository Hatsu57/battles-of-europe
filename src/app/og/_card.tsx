/**
 * Open Graph share card (1200×630), drawn with Satori via next/og.
 * Used by /og/home and /og/battle/[id].
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { LOCATOR_RECT, locatorPosition } from "@/lib/projection";
import { SITE_URL } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

const FONT_DIR = path.join(process.cwd(), "src", "app", "og", "_fonts");
const font = (file: string) => readFileSync(path.join(FONT_DIR, file));

type Fonts = NonNullable<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"]>;
let fonts: Fonts | undefined;
function loadFonts(): Fonts {
  fonts ??= [
    { name: "Cormorant", data: font("cormorant-garamond-latin-600-normal.woff"), weight: 600, style: "normal" },
    { name: "CormorantExt", data: font("cormorant-garamond-latin-ext-600-normal.woff"), weight: 600, style: "normal" },
    { name: "CormorantCyr", data: font("cormorant-garamond-cyrillic-600-normal.woff"), weight: 600, style: "normal" },
    { name: "Cormorant", data: font("cormorant-garamond-latin-500-italic.woff"), weight: 500, style: "italic" },
    { name: "CormorantExt", data: font("cormorant-garamond-latin-ext-500-italic.woff"), weight: 500, style: "italic" },
    { name: "Plex", data: font("ibm-plex-sans-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "PlexExt", data: font("ibm-plex-sans-latin-ext-400-normal.woff"), weight: 400, style: "normal" },
    { name: "PlexCyr", data: font("ibm-plex-sans-cyrillic-400-normal.woff"), weight: 400, style: "normal" },
    { name: "PlexGreek", data: font("ibm-plex-sans-greek-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Mono", data: font("ibm-plex-mono-latin-400-normal.woff"), weight: 400, style: "normal" },
  ];
  return fonts;
}

let locator: string | undefined;
function locatorSvg() {
  locator ??= "data:image/svg+xml;base64," + readFileSync(path.join(process.cwd(), "public", "geo", "locator.svg")).toString("base64");
  return locator;
}

const SERIF = "Cormorant, CormorantExt, CormorantCyr, Plex, PlexExt, PlexCyr, PlexGreek";
const SANS = "Plex, PlexExt, PlexCyr, PlexGreek";
const MONO = "Mono, Plex, PlexExt";
const GOLD = "#e3b45c";
const IVORY = "#f3ead6";
const PARCH = "#cfc3a8";
const MIST = "#8d97ab";

function clip(s: string | undefined, n: number) {
  if (!s) return s;
  return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
}

export interface CardData {
  eyebrow: string;
  title: string;
  lines: string[];
  result?: string;
  point?: { lat: number; lng: number };
  /** Draw many faint stars instead of one marked site (home card). */
  stars?: { lat: number; lng: number; major: boolean }[];
}

const host = SITE_URL.replace(/^https?:\/\//, "");

export function renderCard(d: CardData, init?: ResponseInit) {
  const title = clip(d.title, 70)!;
  const titleSize = title.length > 44 ? 64 : title.length > 28 ? 78 : 92;
  const MAP_W = 470;
  const MAP_H = Math.round((MAP_W * (LOCATOR_RECT[3] - LOCATOR_RECT[1])) / (LOCATOR_RECT[2] - LOCATOR_RECT[0]));
  const dot = d.point ? locatorPosition(d.point.lng, d.point.lat) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #070d1b 0%, #03050a 60%, #0a1222 100%)",
          color: IVORY,
          fontFamily: SANS,
          padding: "56px 60px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 40 }}>
          <div style={{ display: "flex", fontFamily: MONO, fontSize: 19, letterSpacing: 5, color: GOLD, textTransform: "uppercase" }}>
            {d.eyebrow}
          </div>
          <div style={{ display: "flex", width: 72, height: 2, background: GOLD, opacity: 0.6, marginTop: 22 }} />
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 600, fontSize: titleSize, lineHeight: 1.02, marginTop: 30, color: IVORY }}>
            {title}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, gap: 6 }}>
            {d.lines.filter(Boolean).map((l, i) => (
              <div key={i} style={{ display: "flex", fontSize: 27, color: i === 0 ? PARCH : MIST }}>
                {clip(l, 60)}
              </div>
            ))}
          </div>
          {d.result && (
            <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 34, color: GOLD, marginTop: 22 }}>
              {clip(d.result, 64)}
            </div>
          )}
          <div style={{ display: "flex", marginTop: "auto", paddingTop: 16, fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: MIST, whiteSpace: "nowrap" }}>
            {host.toUpperCase()}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            position: "relative",
            width: MAP_W,
            height: MAP_H,
            marginTop: 20,
            borderRadius: 4,
            border: "1px solid rgba(227,180,92,0.25)",
            background: "#03060d",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={locatorSvg()} width={MAP_W} height={MAP_H} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
          {d.stars?.map((s, i) => {
            const p = locatorPosition(s.lng, s.lat);
            if (p.left < 0 || p.left > 100 || p.top < 0 || p.top > 100) return null;
            const r = s.major ? 3 : 1.4;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: (p.left / 100) * MAP_W - r,
                  top: (p.top / 100) * MAP_H - r,
                  width: r * 2,
                  height: r * 2,
                  borderRadius: r,
                  background: s.major ? "#ffe2a3" : "rgba(227,180,92,0.55)",
                  boxShadow: s.major ? "0 0 8px 3px rgba(255,200,110,0.55)" : "none",
                }}
              />
            );
          })}
          {dot && (
            <div style={{ display: "flex", position: "absolute", left: (dot.left / 100) * MAP_W - 40, top: (dot.top / 100) * MAP_H - 40, width: 80, height: 80 }}>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  background: "radial-gradient(circle, rgba(255,205,120,0.55) 0%, rgba(255,190,90,0.15) 45%, rgba(0,0,0,0) 70%)",
                }}
              />
              <div style={{ position: "absolute", left: 33, top: 33, width: 14, height: 14, borderRadius: 7, background: "#fff6e0", boxShadow: "0 0 14px 5px rgba(255,210,122,0.85)" }} />
            </div>
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loadFonts(), ...init },
  );
}
