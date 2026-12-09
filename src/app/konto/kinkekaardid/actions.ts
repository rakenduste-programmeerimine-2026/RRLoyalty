"use server";

import { revalidatePath } from "next/cache";
import { getMember } from "@/lib/auth";
import { getNow } from "@/lib/demo-now";
import { cardState } from "@/lib/gift-cards";
import { addGiftCardToWallet, loadGiftCard } from "@/lib/supabase-gift-cards";

export type WalletActionState = { error?: string; done?: boolean };

/** "Lisa walletisse": the card then shows in Wallet-kaart. Simulated: no real wallet pass is made. */
export async function addToWalletAction(giftCardId: number): Promise<WalletActionState> {
  const member = await getMember(`/konto/kinkekaardid/${giftCardId}`);
  try {
    const card = await loadGiftCard(giftCardId);
    if (!card) return { error: "Seda kinkekaarti ei leitud." };
    if (cardState(card, await getNow()) !== "active") return { error: "Seda kinkekaarti ei saa enam kasutada." };
    await addGiftCardToWallet(member.id, giftCardId, await getNow());
  } catch (error) {
    console.error("Could not add the gift card to the wallet", error);
    return { error: "Walletisse lisamine ebaõnnestus. Proovi hetke pärast uuesti." };
  }
  revalidatePath("/konto", "layout");
  return { done: true };
}
