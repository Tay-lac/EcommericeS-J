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

const logo = await readFile(join(process.cwd(), "public/images/kawaii-dream-shop-logo.png"), "base64");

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
        background: "#FFF5FA",
        // Faint print-layer lines, the site's signature texture.
        backgroundImage: "repeating-linear-gradient(0deg, rgba(74,26,53,0.04) 0 2px, transparent 2px 9px)",
        color: "#4A1A35",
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
          background: "#FDD5EA",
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
          background: "#FCB7DD",
        }}
      />
      <img src={`data:image/png;base64,${logo}`} width={375} height={340} alt="" />
      <div style={{ display: "flex", textAlign: "center", maxWidth: 900 }}>
        3D printed mini furniture, display stands and personalized gifts from Las Cruces, NM
      </div>
    </div>,
    size,
  );
}
