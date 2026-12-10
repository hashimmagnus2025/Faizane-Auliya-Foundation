import { ImageResponse } from "next/og";
import { foundation } from "@/content/site";

export const runtime = "edge";
export const alt = `${foundation.name} — Welfare & Education in Nashik`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Branded social share card (generated, not a photograph). Uses only the
 * foundation's own name/location and brand colours — no fabricated imagery.
 */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#123D32",
          padding: 72,
          color: "#F8F6EF",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              border: "2px solid #D5AF70",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: 20,
                background: "#D5AF70",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#D5AF70",
            }}
          >
            Nashik, Maharashtra
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, fontWeight: 600 }}>
            {foundation.name}
          </div>
          <div style={{ fontSize: 32, color: "#CDDED7", maxWidth: 900 }}>
            Education, healthcare and welfare for families in Nashik.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#9DBDB0" }}>
          <span>Serving since {foundation.servicesSince}</span>
          <span>fafnashik.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
