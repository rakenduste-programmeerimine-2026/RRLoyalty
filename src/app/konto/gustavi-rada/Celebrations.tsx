import Link from "next/link";
import { connection } from "next/server";
import { LoadError } from "@/components/EmptyState";
import { getMember } from "@/lib/auth";
import { celebrationDates, type CelebrationDates } from "@/lib/celebrations";
import { getNow } from "@/lib/demo-now";
import { todayInEstonia } from "@/lib/namesakes";
import { loadProfile } from "@/lib/supabase-profile";
import "./dates-and-ids.css";

const PATH = "/konto/gustavi-rada";

/**
 * "Sinu tähtpäevad" (#100): the birthday and name day with their real dates.
 * It loads the profile on its own, so a failure here leaves the rest of the page.
 */
export async function Celebrations() {
  // The name day is the next one from today (or /demo's date), so this renders per request.
  await connection();
  await getMember(PATH);

  let dates: CelebrationDates;
  try {
    const profile = await loadProfile();
    dates = celebrationDates(
      { birthday: profile?.birthday ?? null, nameDays: profile?.nameDays ?? [] },
      todayInEstonia(await getNow()),
    );
  } catch (error) {
    console.error("Could not load the dates for Sinu tähtpäevad", error);
    return <LoadError what="Sinu tähtpäevi" retry={PATH} />;
  }

  return (
    <section className="dates-section" aria-labelledby="dates-title">
      <h2 id="dates-title">Sinu tähtpäevad</h2>
      <div className="dates">
        <div className="date-card date-card--birthday">
          <p className="date-card__kicker">{dates.birthday ? `Sünnipäev · ${dates.birthday}` : "Sünnipäev"}</p>
          <h3>5 € kinkekaart sünnipäevaks</h3>
          <p>Sinu sünnipäeval kingib Gustav sulle 5 € kinkekaardi. See kehtib 60 päeva.</p>
          {!dates.birthday && <Link className="textlink" href="/konto/andmed">Lisa oma sünnipäev Andmetes</Link>}
        </div>
        <div className="date-card date-card--name-day">
          <p className="date-card__kicker">{dates.nameDay ? `Nimepäev · ${dates.nameDay}` : "Nimepäev"}</p>
          <h3>−10% nimekaimude raamatutelt</h3>
          {dates.nameDay ? (
            <>
              <p>Nimepäeval saad −10% raamatutelt, mille autor kannab sinuga sama nime.</p>
              <Link className="textlink" href="/nimekaimud">Vaata sinu nimekaimude raamatuid</Link>
            </>
          ) : (
            <p>Sinu nimel pole meie kalendris nimepäeva.</p>
          )}
        </div>
      </div>
    </section>
  );
}
