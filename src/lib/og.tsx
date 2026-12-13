import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const ogSize = { width: 1200, height: 630 };

const fontDir = path.join(process.cwd(), "src/fonts");

/** Tarjeta Open Graph: papel frío, tinta y una sola marca magenta. */
export async function renderOg({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const [regular, display] = await Promise.all([
    readFile(path.join(fontDir, "schibsted-grotesk-latin-400-normal.woff")),
    readFile(path.join(fontDir, "archivo-latin-800-normal.woff")),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0a1821",
        backgroundImage: "radial-gradient(circle at 85% 15%, rgba(255,77,141,0.35), transparent 45%)",
        color: "#eaf0ee",
        padding: "72px 80px",
        fontFamily: "Schibsted",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, color: "#93a6b1" }}>
        <svg width="44" height="44" viewBox="0 0 32 32">
          <path
            fill="#ff4d8d"
            fillRule="evenodd"
            d="M7 4h9c6.6 0 12 5.4 12 12s-5.4 12-12 12H7v-8.6l4.4-3.4L7 12.6V4Zm6.5 6.8V21.2h2.6a5.2 5.2 0 0 0 0-10.4h-2.6Z"
          />
        </svg>
        {kicker}
      </div>
      <div
        style={{
          display: "flex",
          fontFamily: "Archivo",
          fontSize: 76,
          fontWeight: 800,
          lineHeight: 1.02,
          letterSpacing: -2.5,
          maxWidth: 1040,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#93a6b1" }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ff4d8d" }} />
        {footer}
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Schibsted", data: regular, weight: 400, style: "normal" },
        { name: "Archivo", data: display, weight: 800, style: "normal" },
      ],
    },
  );
}
