import { describe, expect, it } from "vitest";

import {
  inSeason,
  isOutOfSeason,
  seasonalOrder,
  seasonalPicks,
  shelfCollections,
  shelfHandlesFor,
} from "@/lib/catalog/shelves";

// Noon in Las Cruces, so the date is the same in UTC and America/Denver.
const DEC = new Date("2026-12-05T19:00:00Z");
const OCT = new Date("2026-10-15T18:00:00Z");

const image = { url: "/a.jpg", altText: "", width: 1, height: 1 };
const product = (handle: string, collectionHandles: string[], availableForSale = true) => ({
  handle,
  collectionHandles,
  availableForSale,
  featuredImage: { ...image, url: `/${handle}.jpg` },
});

describe("shelfHandlesFor", () => {
  it("matches titles to shelves", () => {
    expect(shelfHandlesFor("Smiski-Inspired Star Bean Bag Chair", [])).toEqual(["for-smiski"]);
    expect(shelfHandlesFor("🎀 Sonny Angel 3D Printed Display Shelf", [])).toEqual(["for-sonny-angel"]);
    expect(shelfHandlesFor("🖤💜 Dark Kawaii Unicorno-Inspired Display Shelf", [])).toEqual(["for-tokidoki"]);
    expect(shelfHandlesFor("Chococat-Inspired 3D Printed Candle Holder", [])).toEqual([
      "kawaii-characters",
      "candle-holders",
    ]);
    expect(shelfHandlesFor("Halloween potion play set", [])).toEqual(["play-sets", "halloween"]);
    expect(shelfHandlesFor("Christmas Beanbag chair for trinkets", [])).toEqual(["holiday"]);
  });

  it("also accepts a shelf handle as a Shopify tag", () => {
    expect(shelfHandlesFor("Mystery Shelf", ["For-Smiski"])).toEqual(["for-smiski"]);
  });
});

describe("seasons", () => {
  it("knows when a season is on", () => {
    expect(inSeason({ from: [11, 1], to: [12, 31] }, DEC)).toBe(true);
    expect(inSeason({ from: [11, 1], to: [12, 31] }, OCT)).toBe(false);
    expect(inSeason({ from: [12, 20], to: [1, 5] }, new Date("2027-01-02T19:00:00Z"))).toBe(true);
    expect(inSeason(undefined, OCT)).toBe(true);
  });

  it("moves out-of-season pieces to the end, keeping the rest in order", () => {
    const list = [
      product("ghost", ["halloween"]),
      product("star", ["for-smiski"]),
      product("tree", ["holiday"]),
      product("potion", ["play-sets", "halloween"]),
      product("pasta", ["play-sets"]),
    ];
    expect(seasonalOrder(list, DEC).map((p) => p.handle)).toEqual([
      "star",
      "tree",
      "pasta",
      "ghost",
      "potion",
    ]);
    expect(isOutOfSeason(list[2]!, OCT)).toBe(true);
  });

  it("picks in-season, available pieces", () => {
    const list = [
      product("tree", ["holiday"]),
      product("sold", ["holiday"], false),
      product("ghost", ["halloween"]),
    ];
    expect(seasonalPicks(list, DEC).map((p) => p.handle)).toEqual(["tree"]);
    expect(seasonalPicks(list, OCT).map((p) => p.handle)).toEqual(["ghost"]);
  });
});

describe("shelfCollections", () => {
  const list = [
    product("star", ["for-smiski"]),
    product("ghost", ["halloween"]),
    product("tree", ["holiday"]),
  ];

  it("lists shelves with products, hiding out-of-season ones", () => {
    expect(shelfCollections(list, DEC).map((c) => c.handle)).toEqual(["holiday", "for-smiski"]);
    expect(shelfCollections(list, DEC)[1]?.image.url).toBe("/star.jpg");
  });

  it("still resolves an out-of-season shelf by handle", () => {
    expect(shelfCollections(list, DEC, { listOnly: false }).map((c) => c.handle)).toContain("halloween");
  });
});
