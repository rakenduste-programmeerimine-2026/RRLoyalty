import { describe, expect, it } from "vitest";
import { walkMs } from "./gustav-walk";

describe("walkMs", () => {
  it("walks at about 60 px a second", () => {
    expect(walkMs(120)).toBe(2000);
    expect(walkMs(-120)).toBe(2000);
  });

  it("takes at least 0.9 s", () => {
    expect(walkMs(10)).toBe(900);
  });

  it("takes at most 7 s", () => {
    expect(walkMs(5000)).toBe(7000);
  });
});
