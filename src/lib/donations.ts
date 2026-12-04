// The donation places, and what the "Annetused" page shows. Pure: rows are passed in.
// Rules: docs/program-rules.md (Perks: a donation goes to one of 3 places the member picks).

export type DonationPlace = { id: string; name: string; description: string };

/**
 * The places a member can donate to. Placeholders from the client's final
 * prototype until the client names them: then change only this list. The
 * chosen place's name is saved in donations.school.
 */
export const DONATION_PLACES: readonly DonationPlace[] = [
  { id: "1", name: "[ANNETUSKOHT 1]", description: "[Lühikirjeldus]" },
  { id: "2", name: "[ANNETUSKOHT 2]", description: "[Lühikirjeldus]" },
  { id: "3", name: "[ANNETUSKOHT 3]", description: "[Lühikirjeldus]" },
];

/** The place with this id, or undefined for anything else (a form value can be anything). */
export function donationPlace(id: unknown): DonationPlace | undefined {
  return DONATION_PLACES.find((place) => place.id === id);
}

/** A donations row with the rail stop of its perk. */
export type DonationRow = {
  id: number;
  amount: number;
  school: string;
  createdAt: Date;
  stopAt: number | null;
};

export type DonationView = {
  id: number;
  amount: number;
  school: string;
  createdAt: Date;
  source: string;
};

export type DonationsView = {
  /** Every donation ever made, in euros. */
  total: number;
  /** Newest first. */
  items: DonationView[];
};

export function donationsView(rows: DonationRow[]): DonationsView {
  const totalCents = rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
  return {
    total: totalCents / 100,
    items: [...rows]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((row) => ({
        id: row.id,
        amount: row.amount,
        school: row.school,
        createdAt: row.createdAt,
        source: row.stopAt ? `Gustavi teekond ${row.stopAt} p` : "Gustavi teekond",
      })),
  };
}
