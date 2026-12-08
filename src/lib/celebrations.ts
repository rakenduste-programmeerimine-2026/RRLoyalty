// The dates on the "Sinu tähtpäevad" cards of Gustavi teekond (#100). Pure:
// the profile and today are passed in, so /demo's date works too.
// Rules: docs/program-rules.md (Name day and birthday).

import type { NameDay } from "./name-day";
import { nextNameDay } from "./profile";

export type CelebrationDates = {
  /** "14.03", or null when the member has no birthday on file. */
  birthday: string | null;
  /** The next name day from today, today included, as "19.11"; null when the name has none. */
  nameDay: string | null;
};

/** "2026-03-14" → "14.03": day and month only, as on the prototype's cards. */
const dayMonth = (day: string) => `${day.slice(8, 10)}.${day.slice(5, 7)}`;

export function celebrationDates(
  { birthday, nameDays }: { birthday: string | null; nameDays: NameDay[] },
  today: string,
): CelebrationDates {
  const nameDay = nextNameDay(nameDays, today);
  return {
    birthday: birthday ? dayMonth(birthday) : null,
    nameDay: nameDay ? dayMonth(nameDay) : null,
  };
}
