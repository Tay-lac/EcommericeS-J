import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";

/*
 * The preview card shown when someone shares the site on Instagram, iMessage,
 * Facebook or Slack. Generated once at build time from the logo and brand
 * colors, so there's no image file to keep up to date. Product pages override
 * it with the product's own photo (see generateMetadata there).
 */

export const alt = `${siteConfig.name}: ${siteConfig.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The logo's letters are outlined paths, so it renders without loading a font.
const logo = await readFile(join(process.cwd(), "public/images/sj-logo-stacked.svg"), "base64");

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#FFF4F7",
        // Faint print-layer lines, the site's signature texture.
        backgroundImage: "repeating-linear-gradient(0deg, rgba(168,50,90,0.04) 0 2px, transparent 2px 9px)",
        color: "#3F2A33",
        fontSize: 34,
        gap: 36,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -140,
          right: -120,
          width: 460,
          height: 460,
          borderRadius: 9999,
          background: "#FDD3DF",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -170,
          left: -110,
          width: 420,
          height: 420,
          borderRadius: 9999,
          background: "#C9D6BE",
        }}
      />
      <img src={`data:image/svg+xml;base64,${logo}`} height={260} alt="" />
      <div style={{ display: "flex", textAlign: "center", maxWidth: 900 }}>
        3D printed mini furniture, display stands and personalized gifts from Las Cruces, NM
      </div>
    </div>,
    size,
  );
}
