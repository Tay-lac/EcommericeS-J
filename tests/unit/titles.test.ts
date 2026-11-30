import { describe, expect, it } from "vitest";

import { displayTitle } from "@/lib/catalog/titles";

describe("displayTitle", () => {
  it.each([
    [
      "Smiski-Inspired Star Bean Bag Chair | 3D Printed Mini Display Seat",
      "Star Bean Bag Chair",
      "Fits Smiski figures",
    ],
    [
      "Collectible Display Shelf for TokiDoki figurines",
      "Collectible Display Shelf",
      "Fits Tokidoki figures",
    ],
    ["Teddy Bear Bean Bag Chair for Smiski", "Teddy Bear Bean Bag Chair", "Fits Smiski figures"],
    ["Heart Bean Bag Chair for Smiski 💗", "Heart Bean Bag Chair", "Fits Smiski figures"],
    [
      "🖤 Adios & Ciao Ciao Inspired Large Display Shelf 💀💜 | 3D Printed Collectible Organizer",
      "Large Display Shelf",
      "Adios & Ciao Ciao-inspired design",
    ],
    [
      "🖤💜 Dark Kawaii Unicorno-Inspired Display Shelf 💜🖤",
      "Dark Kawaii Display Shelf",
      "Fits Tokidoki Unicorno figures",
    ],
    ["💕✨ NEW Tokidoki-Inspired Display Shelf! ✨💕", "Display Shelf", "Fits Tokidoki figures"],
    [
      "🎀 Sonny Angel 3D Printed Display Shelf | Two Tier Collector Shelf 🎀",
      "Display Shelf",
      "Fits Sonny Angel figures",
    ],
    ["💜 Kuromi-Inspired Wall Display Shelf 🖤", "Wall Display Shelf", "Kuromi-inspired design"],
    [
      "Chococat-Inspired 3D Printed Candle Holder | 3-Wick Candle Display",
      "Candle Holder",
      "Chococat-inspired design",
    ],
    [
      "Strawberry Collectible Display Shelf | S&J Maker Co.",
      "Strawberry Collectible Display Shelf",
      undefined,
    ],
    ["Kids Gardening Pretend Play Set – 3D Printed Garden Kit", "Kids Gardening Pretend Play Set", undefined],
    ["3D Printed Pasta Play Set & Rotini Dispenser", "Pasta Play Set & Rotini Dispenser", undefined],
    ["Halloween potion play set", "Halloween potion play set", undefined],
  ])("%s", (raw, title, subtitle) => {
    expect(displayTitle(raw)).toEqual({ title, subtitle });
  });

  it("falls back to the original when cleaning leaves a single word", () => {
    expect(displayTitle("Smiski Chair")).toEqual({ title: "Smiski Chair", subtitle: "Fits Smiski figures" });
  });
});
