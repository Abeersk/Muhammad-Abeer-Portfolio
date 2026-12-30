import { ImageResponse } from "next/og";

import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";

export const alt = `${profile.name} — ${profile.role} portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Short labels drawn from the confirmed keywords in `data/site.ts`. */
const focusAreas = [
  "Agentic AI",
  "MCP",
  "RAG",
  "Next.js",
  "FastAPI",
] as const;

/**
 * Default Open Graph / Twitter card image. Brand palette, MA monogram, and
 * confirmed profile copy only; no fabricated metrics, credentials, or URLs.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#070a14",
          backgroundImage:
            "linear-gradient(135deg, #070a14 0%, #10172e 52%, #1d1740 100%)",
          color: "#f3f4f6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "112px",
              height: "112px",
              borderRadius: "28px",
              backgroundImage:
                "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 52%, #06b6d4 100%)",
              color: "#ffffff",
              fontSize: "48px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
            }}
          >
            {profile.initials}
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(139, 92, 246, 0.4)",
              backgroundColor: "rgba(13, 19, 34, 0.8)",
              color: "#c4b5fd",
              fontSize: "22px",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#a5b4fc",
              fontSize: "26px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {profile.role}
          </div>
          <div
            style={{
              marginTop: "18px",
              color: "#ffffff",
              fontSize: "82px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              marginTop: "24px",
              color: "#d1d5db",
              fontSize: "28px",
              lineHeight: 1.35,
            }}
          >
            {siteConfig.ogDescription}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "28px",
          }}
        >
          {focusAreas.map((area) => (
            <div
              key={area}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "12px",
                border: "1px solid rgba(148, 163, 184, 0.28)",
                backgroundColor: "rgba(15, 23, 42, 0.72)",
                color: "#e0e7ff",
                fontSize: "24px",
                fontWeight: 600,
              }}
            >
              {area}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
