import { describe, expect, it } from "vitest";
import { demoPoints } from "./demo-slider";

describe("demoPoints", () => {
  it("reads whole points from 0 to 400", () => {
    expect(demoPoints("0")).toBe(0);
    expect(demoPoints("52")).toBe(52);
    expect(demoPoints("400")).toBe(400);
  });

  it("takes the first value when ?p= is given twice", () => {
    expect(demoPoints(["30", "40"])).toBe(30);
  });

  it("ignores anything else, so the real points show", () => {
    for (const value of [undefined, "", "401", "1000", "-1", "1.5", "abc", "5e1", " 52"]) {
      expect(demoPoints(value)).toBeNull();
    }
  });
});
