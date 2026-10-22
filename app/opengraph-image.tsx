import { ImageResponse } from "next/og";
import { company } from "@/lib/company";
import { ogImageAlt, siteDescription } from "@/lib/seo";

// Default share preview for every page; product pages use their own photo.
export const alt = ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "80px",
          background: "#232752", // --navy
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 40, color: "#a199e8" /* --purple-hover */ }}>
          SINDS 1980 · RIJNSBURG
        </div>
        <div style={{ marginTop: 24, fontSize: 96, fontWeight: 600 }}>
          {company.name}
        </div>
        <div style={{ marginTop: 24, fontSize: 48, color: "#d7d6e8" /* --nav-links */ }}>
          {siteDescription}
        </div>
      </div>
    ),
    size,
  );
}
