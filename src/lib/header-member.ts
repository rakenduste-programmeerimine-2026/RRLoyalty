// The signed-in member's name for the header and the mobile menu.

import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";

export type HeaderMemberName = {
  /** "Mari", for "Tere, Mari!" in the mobile menu. */
  firstName: string;
  /** "Mari Maasikas", beside the account icon in the header. */
  fullName: string;
};

/**
 * Null when nobody is signed in, or when Supabase can't be reached: the header
 * then shows "Logi sisse". Never redirects, because the header also appears
 * on public pages. Cached per request, so the header and the menu share one read.
 */
export const headerMemberName = cache(async (): Promise<HeaderMemberName | null> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    // RLS lets a member read their own members row.
    const { data: row } = await supabase
      .from("members")
      .select("first_name, last_name")
      .eq("id", data.user.id)
      .maybeSingle<{ first_name: string; last_name: string | null }>();
    const firstName = row?.first_name ?? data.user.email?.split("@")[0] ?? "Minu konto";
    const fullName = row?.last_name ? `${firstName} ${row.last_name}` : firstName;
    return { firstName, fullName };
  } catch (error) {
    console.error("Could not read the signed-in member for the header", error);
    return null;
  }
});
