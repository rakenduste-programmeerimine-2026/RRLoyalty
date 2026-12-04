import { describe, expect, it } from "vitest";
import { DONATION_PLACES, donationPlace, donationsView, type DonationRow } from "./donations";

const row = (overrides: Partial<DonationRow>): DonationRow => ({
  id: 1,
  amount: 5,
  school: "[ANNETUSKOHT 1]",
  createdAt: new Date("2026-11-12T10:00:00Z"),
  stopAt: 100,
  ...overrides,
});

describe("donationsView", () => {
  it("adds up every donation and lists the newest first", () => {
    const view = donationsView([
      row({ id: 1, createdAt: new Date("2026-09-01T10:00:00Z"), stopAt: 100 }),
      row({ id: 2, createdAt: new Date("2026-11-12T10:00:00Z"), stopAt: 200 }),
      row({ id: 3, amount: 2.5, createdAt: new Date("2026-10-01T10:00:00Z"), stopAt: null }),
    ]);
    expect(view.total).toBe(12.5);
    expect(view.items.map((item) => [item.id, item.source])).toEqual([
      [2, "Gustavi teekond 200 p"],
      [3, "Gustavi teekond"],
      [1, "Gustavi teekond 100 p"],
    ]);
  });

  it("adds cents without floating-point errors", () => {
    expect(donationsView([row({ amount: 0.1 }), row({ id: 2, amount: 0.2 })]).total).toBe(0.3);
  });

  it("is empty for a member who hasn't donated", () => {
    expect(donationsView([])).toEqual({ total: 0, items: [] });
  });
});

describe("donation places", () => {
  it("offers 3 places with their own ids", () => {
    expect(DONATION_PLACES).toHaveLength(3);
    expect(new Set(DONATION_PLACES.map((place) => place.id)).size).toBe(3);
  });

  it("finds a place by its id and nothing for any other value", () => {
    expect(donationPlace("2")).toEqual(DONATION_PLACES[1]);
    for (const value of ["4", "", null, undefined, 2]) expect(donationPlace(value)).toBeUndefined();
  });
});
