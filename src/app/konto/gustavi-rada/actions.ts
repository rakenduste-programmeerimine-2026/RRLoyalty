"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMember } from "@/lib/auth";
import { getNow } from "@/lib/demo-now";
import { perkRefusalMessage } from "@/lib/perk-messages";
import type { PrizeChoice } from "@/lib/perks";
import { choosePrizeInSupabase, donateGiftCardInSupabase, redeemPerkInSupabase } from "@/lib/supabase-perk-store";
import { giftCardIdForPerk } from "@/lib/supabase-prize";

export type PerkActionState = { error?: string; done?: boolean } | undefined;

const isPrizeChoice = (value: unknown): value is PrizeChoice => value === "gift_card" || value === "donation";

/** "Kinnita valik" at a prize stop. On success it opens the gift card or the thank-you screen. */
export async function choosePrizeAction(perkId: number, _state: PerkActionState, formData: FormData): Promise<PerkActionState> {
  const member = await getMember("/konto/gustavi-rada/tasu");
  const choice = formData.get("prize");
  if (!isPrizeChoice(choice)) return { error: perkRefusalMessage("invalid_choice") };
  // One of DONATION_PLACES' ids for a donation; choosePrize refuses anything else.
  const placeId = formData.get("place");

  let target: string;
  try {
    // At the /demo date, so the 3 days to choose follow the demo clock.
    const result = await choosePrizeInSupabase(member.id, perkId, choice, placeId, await getNow());
    if (result.status !== "chosen") return { error: perkRefusalMessage(result.status) };
    const cardId = result.choice === "gift_card" ? await giftCardIdForPerk(perkId) : null;
    target = cardId
      ? `/konto/kinkekaardid/${cardId}`
      : result.choice === "gift_card"
        ? "/konto/kinkekaardid"
        : `/konto/gustavi-rada/annetus?koht=${encodeURIComponent(String(placeId))}`;
  } catch (error) {
    console.error("Could not save the prize choice", error);
    return { error: "Valikut ei õnnestunud salvestada. Proovi hetke pärast uuesti." };
  }

  revalidatePath("/konto", "layout");
  redirect(target);
}

/** "Kinnita annetus" on an unused prize-stop gift card: it becomes a donation to the chosen place. */
export async function donateGiftCardAction(perkId: number, _state: PerkActionState, formData: FormData): Promise<PerkActionState> {
  const member = await getMember("/konto/kinkekaardid");
  // One of DONATION_PLACES' ids; donateGiftCard refuses anything else.
  const placeId = formData.get("place");

  try {
    const result = await donateGiftCardInSupabase(member.id, perkId, placeId, await getNow());
    if (result.status !== "donated") return { error: perkRefusalMessage(result.status) };
  } catch (error) {
    console.error("Could not donate the gift card", error);
    return { error: "Annetust ei õnnestunud salvestada. Proovi hetke pärast uuesti." };
  }

  revalidatePath("/konto", "layout");
  redirect(`/konto/gustavi-rada/annetus?koht=${encodeURIComponent(String(placeId))}`);
}

/** "Märgi kasutatuks" (demo only). */
export async function redeemPerkAction(perkId: number): Promise<PerkActionState> {
  const member = await getMember("/konto/gustavi-rada");
  try {
    const result = await redeemPerkInSupabase(member.id, perkId, await getNow());
    if (result.status !== "redeemed") return { error: perkRefusalMessage(result.status) };
    revalidatePath("/konto", "layout");
    return { done: true };
  } catch (error) {
    console.error("Could not redeem the perk", error);
    return { error: "Hüve kasutamine ebaõnnestus. Proovi hetke pärast uuesti." };
  }
}
