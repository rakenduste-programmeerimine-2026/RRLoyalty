import { describe, expect, it } from "vitest";
import { celebrationDates } from "./celebrations";

const today = "2026-12-08";
const mari = (month: number, day: number) => [{ name: "Mari", month, day }];

describe("celebrationDates", () => {
  it("shows the birthday as day and month", () => {
    expect(celebrationDates({ birthday: "2001-03-14", nameDays: [] }, today).birthday).toBe("14.03");
  });

  it("has no birthday when none is on file", () => {
    expect(celebrationDates({ birthday: null, nameDays: [] }, today).birthday).toBeNull();
  });

  it("shows a name day later this year, or today", () => {
    expect(celebrationDates({ birthday: null, nameDays: mari(12, 11) }, today).nameDay).toBe("11.12");
    expect(celebrationDates({ birthday: null, nameDays: mari(12, 8) }, today).nameDay).toBe("08.12");
  });

  it("shows next year's name day once this year's has passed", () => {
    expect(celebrationDates({ birthday: null, nameDays: mari(11, 19) }, today).nameDay).toBe("19.11");
  });

  it("shows the nearest of several name days", () => {
    const nameDays = [...mari(2, 2), ...mari(12, 20)];
    expect(celebrationDates({ birthday: null, nameDays }, today).nameDay).toBe("20.12");
  });

  it("has no name day when the name has none", () => {
    expect(celebrationDates({ birthday: "2001-03-14", nameDays: [] }, today).nameDay).toBeNull();
  });
});
