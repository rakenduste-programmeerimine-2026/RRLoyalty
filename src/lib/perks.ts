// Perk redemption: one system for every perk a member holds.
// Rules: docs/program-rules.md (Perks, The rail and laps).
//
//   * Prize stops (100, 200, 300, 400): 3 days to choose a 5 € gift card or a
//     donation. With no choice by then, the gift card is given automatically.
//     The gift card lasts 60 days from the choice, or from the end of the 3
//     days when it was given automatically. A donation spends the perk at once.
//   * Stop 50 (a hot drink, shown as a QR code at the till), stop 150 and the
//     birthday card: a code, spent with "Märgi kasutatuks".
//   * Stops 250 and 350: spent with "Märgi kasutatuks".
//   * A perk lasts perkDaysFor() days from when it opened: 60, or 30 for 150 and 250.
//
// Perks are rows of their own, not part of the points: a lap reset or point
// expiry never touches them. Every function takes "now" from the caller, so
// /demo can skip ahead 3 days without touching the system clock.
//
// Double use: the store's writes are conditional (a choice is only set while
// there is none, redeemed_at only while it is empty), so two requests for the
// same perk can never both succeed.

import { DAY_MS } from "./calendar-day";
import { randomCodePart } from "./codes";
import { donationPlace } from "./donations";
import { PERK_DAYS } from "./points";
import { STOPS } from "./rail";

export type PrizeChoice = "gift_card" | "donation";
/**
 * Matches perks.choice in the database. "hot_drink" and "app_week" are only on
 * stop 50 perks spent before the final prototype dropped the app week.
 */
export type PerkChoice = PrizeChoice | "hot_drink" | "app_week";

export const GIFT_CARD_AMOUNT = 5;
export const GIFT_CARD_MIN_PURCHASE = 20;

/** The hot-drink stop, whose perk opens with a code for its QR code. */
export const HOT_DRINK_STOP = 50;

/** A perks row, with its gift card once one has been given. */
export type Perk = {
  id: number;
  memberId: string;
  source: "rail" | "birthday";
  stopAt: number | null;
  lap: number | null;
  openedAt: Date;
  expiresAt: Date;
  /** Prize stops only: the last moment to choose. */
  chooseBy: Date | null;
  choice: PerkChoice | null;
  /** Perks shown as a code: stop 50 (as a QR code), stop 150 and the birthday card. */
  code: string | null;
  /** Set by "Märgi kasutatuks", or by choosing a donation. */
  redeemedAt: Date | null;
  giftCard: { code: string; validUntil: Date } | null;
};

/**
 * prize: gift card or donation (100, 200, 300, 400)
 * code: shown as a code (50 as a QR code, 150, the birthday card)
 * direct: spent as it is (250, 350)
 */
export type PerkKind = "prize" | "code" | "direct";

/**
 * choosing: a prize stop within its 3 days, with no choice yet
 * unclaimed: a prize stop past its 3 days, waiting for its automatic gift card
 * available: can be spent
 * used: spent
 * expired: its 60 days are over
 */
export type PerkStatus = "choosing" | "unclaimed" | "available" | "used" | "expired";

/** Why a choice or redemption was refused. */
export type PerkRefusal =
  | "not_found"
  | "not_a_prize"
  | "already_chosen"
  | "choice_closed"
  | "choose_first"
  | "already_used"
  | "expired"
  | "invalid_choice"
  | "choose_place";

/** Saves a prize choice: the perk's choice, plus a gift_cards or donations row. */
export type PrizeWrite = {
  perkId: number;
  choice: PrizeChoice;
  /** When the choice was made, or the end of the 3 days for an automatic gift card. */
  at: Date;
  giftCard: { code: string; validUntil: Date } | null;
  /** The donation place's name, from DONATION_PLACES. Saved in donations.school. */
  place: string | null;
};

/** Turns an unused gift card into a donation: the perk is spent and the card removed. */
export type DonateCardWrite = {
  perkId: number;
  at: Date;
  /** The donation place's name, from DONATION_PLACES. Saved in donations.school. */
  place: string;
};

/** Spends a perk: sets redeemed_at. */
export type RedeemWrite = {
  perkId: number;
  at: Date;
};

const STOP_TYPES = new Map(STOPS.map((stop) => [stop.at, stop.type]));

const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS);

/** A gift card code like GUSTAV-7K2M-5EUR, also used for its QR code. */
export function giftCardCode(bytes?: Uint8Array): string {
  return `GUSTAV-${randomCodePart(4, bytes)}-${GIFT_CARD_AMOUNT}EUR`;
}

/** The code for stop 150, "Rahva Raamatu äpp: 1 kuu 5 € eest". */
export function appPerkCode(bytes?: Uint8Array): string {
  return `APP5-${randomCodePart(4, bytes)}`;
}

/** The code for stop 50's hot drink, shown as a QR code at the till. */
export function hotDrinkCode(bytes?: Uint8Array): string {
  return `JOOK-${randomCodePart(4, bytes)}`;
}

/** The code a rail stop's perk opens with: stop 50's hot drink and stop 150's app month have one. */
export function openingCode(stopAt: number): string | null {
  if (stopAt === HOT_DRINK_STOP) return hotDrinkCode();
  return STOP_TYPES.get(stopAt) === "code_once" ? appPerkCode() : null;
}

export function perkKind(perk: Pick<Perk, "source" | "stopAt">): PerkKind {
  if (perk.source === "birthday" || perk.stopAt === HOT_DRINK_STOP) return "code";
  const type = perk.stopAt === null ? undefined : STOP_TYPES.get(perk.stopAt);
  if (type === "prize_choice") return "prize";
  if (type === "code_once") return "code";
  return "direct";
}

/** The end of the perk's validity: its gift card's, once it has one. */
export function perkValidUntil(perk: Pick<Perk, "expiresAt" | "giftCard">): Date {
  return perk.giftCard?.validUntil ?? perk.expiresAt;
}

export function perkStatus(perk: Perk, now: Date): PerkStatus {
  if (perk.redeemedAt) return "used";
  if (perkKind(perk) === "prize" && perk.choice === null) {
    return perk.chooseBy !== null && now < perk.chooseBy ? "choosing" : "unclaimed";
  }
  return now < perkValidUntil(perk) ? "available" : "expired";
}

/** The member's own prize choice, made before the 3 days are over. */
export function prizeChoiceWrite(
  perk: Perk,
  choice: PrizeChoice,
  now: Date,
  { placeId, code }: { placeId?: unknown; code: string },
): PrizeWrite | PerkRefusal {
  if (choice !== "gift_card" && choice !== "donation") return "invalid_choice";
  if (perkKind(perk) !== "prize") return "not_a_prize";
  if (perk.choice !== null || perk.redeemedAt) return "already_chosen";
  const status = perkStatus(perk, now);
  if (status !== "choosing") return "choice_closed";
  const place = choice === "donation" ? donationPlace(placeId) : undefined;
  if (choice === "donation" && !place) return "choose_place";

  return {
    perkId: perk.id,
    choice,
    at: now,
    giftCard: choice === "gift_card" ? { code, validUntil: addDays(now, PERK_DAYS) } : null,
    place: place?.name ?? null,
  };
}

/**
 * The automatic gift card for a prize with no choice once the 3 days are
 * over, or null when it isn't due. It is given at the end of the 3 days,
 * however late this runs, so its 60 days don't depend on when it was checked.
 */
export function autoGiftCardWrite(perk: Perk, now: Date, code: string): PrizeWrite | null {
  if (perkKind(perk) !== "prize" || perk.choice !== null || perk.redeemedAt || perk.chooseBy === null) return null;
  if (now < perk.chooseBy) return null;
  return {
    perkId: perk.id,
    choice: "gift_card",
    at: perk.chooseBy,
    giftCard: { code, validUntil: addDays(perk.chooseBy, PERK_DAYS) },
    place: null,
  };
}

/** "Märgi kasutatuks": spends any perk that is available. */
export function redeemWrite(perk: Perk, now: Date): RedeemWrite | PerkRefusal {
  const status = perkStatus(perk, now);
  if (status === "used") return "already_used";
  if (status === "choosing" || status === "unclaimed") return "choose_first";
  if (status === "expired") return "expired";
  return { perkId: perk.id, at: now };
}

/**
 * The member gives a prize-stop gift card they haven't used to a donation place instead.
 * The card must still be valid, so a used or expired one is refused.
 */
export function donateCardWrite(perk: Perk, now: Date, placeId: unknown): DonateCardWrite | PerkRefusal {
  if (perkKind(perk) !== "prize") return "not_a_prize";
  if (perk.redeemedAt) return perk.choice === "donation" ? "already_chosen" : "already_used";
  if (perk.choice !== "gift_card") return "choose_first";
  if (perkStatus(perk, now) !== "available") return "expired";
  const place = donationPlace(placeId);
  if (!place) return "choose_place";
  return { perkId: perk.id, at: now, place: place.name };
}

/** What perk redemption needs from the database. The Supabase version is in supabase-perk-store.ts. */
export interface PerkStore {
  /** The member's perk, or null when it doesn't exist or belongs to someone else. */
  perk(memberId: string, perkId: number): Promise<Perk | null>;
  /** The member's prize perks with no choice whose choose_by is at or before now. */
  unclaimedPrizes(memberId: string, now: Date): Promise<Perk[]>;
  /**
   * Saves a prize choice and its gift card or donation, all or nothing, and
   * only while the perk has no choice. Returns false when it already had one.
   * Throws GiftCardCodeTakenError when the gift card code is already in use.
   */
  givePrize(memberId: string, write: PrizeWrite): Promise<boolean>;
  /**
   * Turns the perk's unused, valid gift card into a donation, all or nothing. Returns false
   * when the perk was already spent, was not a gift card, or the card had expired.
   */
  donateGiftCard(memberId: string, write: DonateCardWrite): Promise<boolean>;
  /** Spends the perk, only while redeemed_at is empty. Returns false when it was already spent. */
  markRedeemed(memberId: string, write: RedeemWrite): Promise<boolean>;
}

/** gift_cards.code is unique: the random code is already taken. */
export class GiftCardCodeTakenError extends Error {
  constructor(code: string) {
    super(`Gift card code ${code} is already in use`);
    this.name = "GiftCardCodeTakenError";
  }
}

const CODE_ATTEMPTS = 5;

/** Saves a prize write, drawing a fresh gift card code if the first one is taken. */
async function givePrizeWithFreshCode(store: PerkStore, memberId: string, write: PrizeWrite, newCode: () => string) {
  for (let attempt = 1; ; attempt++) {
    try {
      return { saved: await store.givePrize(memberId, write), write };
    } catch (error) {
      if (!(error instanceof GiftCardCodeTakenError) || !write.giftCard || attempt >= CODE_ATTEMPTS) throw error;
      write = { ...write, giftCard: { ...write.giftCard, code: newCode() } };
    }
  }
}

export type ChoosePrizeResult =
  | { status: "chosen"; choice: PrizeChoice; giftCard: PrizeWrite["giftCard"]; place: string | null }
  | { status: PerkRefusal };

/**
 * The member chooses a gift card or a donation at a prize stop; a donation
 * also needs placeId, one of DONATION_PLACES. Safe to send twice: the second is refused.
 */
export async function choosePrize(
  store: PerkStore,
  { memberId, perkId, choice, placeId, now, newCode = giftCardCode }: {
    memberId: string;
    perkId: number;
    choice: PrizeChoice;
    placeId?: unknown;
    now: Date;
    newCode?: () => string;
  },
): Promise<ChoosePrizeResult> {
  const perk = await store.perk(memberId, perkId);
  if (!perk) return { status: "not_found" };

  const write = prizeChoiceWrite(perk, choice, now, { placeId, code: newCode() });
  if (typeof write === "string") return { status: write };

  const { saved, write: written } = await givePrizeWithFreshCode(store, memberId, write, newCode);
  if (!saved) return { status: "already_chosen" };
  return { status: "chosen", choice: written.choice, giftCard: written.giftCard, place: written.place };
}

export type AutoGiftCard = { perkId: number; code: string; validUntil: Date };

/**
 * Gives the gift card for every prize the member didn't choose within 3 days
 * of `now`. Safe to run again, and alongside the member's own choice: each
 * perk gets one outcome. Pass the /demo date to skip ahead.
 */
export async function settleUnclaimedPrizes(
  store: PerkStore,
  { memberId, now, newCode = giftCardCode }: { memberId: string; now: Date; newCode?: () => string },
): Promise<AutoGiftCard[]> {
  const given: AutoGiftCard[] = [];
  for (const perk of await store.unclaimedPrizes(memberId, now)) {
    const write = autoGiftCardWrite(perk, now, newCode());
    if (!write) continue;
    const { saved, write: written } = await givePrizeWithFreshCode(store, memberId, write, newCode);
    if (saved && written.giftCard) given.push({ perkId: perk.id, ...written.giftCard });
  }
  return given;
}

export type RedeemResult = { status: "redeemed"; perkId: number } | { status: PerkRefusal };

/** "Märgi kasutatuks" (demo only). A perk can be spent once: a second request is refused. */
export async function redeemPerk(
  store: PerkStore,
  { memberId, perkId, now }: { memberId: string; perkId: number; now: Date },
): Promise<RedeemResult> {
  const perk = await store.perk(memberId, perkId);
  if (!perk) return { status: "not_found" };

  const write = redeemWrite(perk, now);
  if (typeof write === "string") return { status: write };

  if (!(await store.markRedeemed(memberId, write))) return { status: "already_used" };
  return { status: "redeemed", perkId: write.perkId };
}

export type DonateCardResult = { status: "donated"; place: string } | { status: PerkRefusal };

/** "Anneta 5 €" on a gift card. Safe to send twice: the second is refused. */
export async function donateGiftCard(
  store: PerkStore,
  { memberId, perkId, placeId, now }: { memberId: string; perkId: number; placeId: unknown; now: Date },
): Promise<DonateCardResult> {
  const perk = await store.perk(memberId, perkId);
  if (!perk) return { status: "not_found" };

  const write = donateCardWrite(perk, now, placeId);
  if (typeof write === "string") return { status: write };

  if (!(await store.donateGiftCard(memberId, write))) return { status: "already_used" };
  return { status: "donated", place: write.place };
}
