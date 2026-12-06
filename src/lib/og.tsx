import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const ogSize = { width: 1200, height: 630 };

const fontDir = path.join(process.cwd(), "src/fonts");

/** Tarjeta Open Graph: papel frío, tinta y una sola marca magenta. */
export async function renderOg({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const [regular, bold] = await Promise.all([
    readFile(path.join(fontDir, "schibsted-grotesk-latin-400-normal.woff")),
    readFile(path.join(fontDir, "schibsted-grotesk-latin-700-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f2f4f1",
          color: "#14202b",
          padding: "72px 80px",
          fontFamily: "Schibsted",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, color: "#5b6670" }}>
          <svg width="44" height="44" viewBox="0 0 32 32">
            <path
              fill="#c2185b"
              fillRule="evenodd"
              d="M7 4h9c6.6 0 12 5.4 12 12s-5.4 12-12 12H7v-8.6l4.4-3.4L7 12.6V4Zm6.5 6.8V21.2h2.6a5.2 5.2 0 0 0 0-10.4h-2.6Z"
            />
          </svg>
          {kicker}
        </div>
        <div style={{ display: "flex", fontSize: 74, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2.5, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#5b6670" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#c2185b" }} />
          {footer}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Schibsted", data: regular, weight: 400, style: "normal" },
        { name: "Schibsted", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
