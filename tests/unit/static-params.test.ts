import { describe, expect, it } from "vitest";

import { handleParams, PLACEHOLDER_HANDLE } from "@/lib/catalog/static-params";

describe("handleParams", () => {
  it("maps handles to route params", () => {
    expect(handleParams(["a", "b"])).toEqual([{ handle: "a" }, { handle: "b" }]);
  });

  it("returns one placeholder when the store has none, so the build doesn't fail", () => {
    expect(handleParams([])).toEqual([{ handle: PLACEHOLDER_HANDLE }]);
  });
});
