import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Postly — Tek panelden tüm sosyal medyan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1d1d1f",
          padding: "72px",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>
          Postly
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5, maxWidth: 900 }}>
            Tek panelden tüm sosyal medyan.
          </div>
          <div style={{ fontSize: 30, color: "rgba(255,255,255,0.6)", maxWidth: 820 }}>
            İçeriği bir kez yükle, dokuz platforma yayınla. Planla, üret, ölç.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "rgba(255,255,255,0.4)" }}>
          postly.app
        </div>
      </div>
    ),
    size,
  );
}
