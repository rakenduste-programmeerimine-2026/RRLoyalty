import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AccountShell } from "@/components/AccountShell";
import { LoadError } from "@/components/EmptyState";
import { Gustav } from "@/components/Gustav";
import { Rail } from "@/components/Rail";
import { getMember } from "@/lib/auth";
import { getNow } from "@/lib/demo-now";
import { HOT_DRINK_STOP } from "@/lib/perks";
import { qrSvg } from "@/lib/qr";
import { nextStop, STOPS } from "@/lib/rail";
import { formatDate, formatDayMonth, historyLabel, type RailView } from "@/lib/rail-account";
import { loadRailFromSupabase } from "@/lib/supabase-rail-store";
import { StopDetail } from "./StopDetail";
import "./rail-page.css";

export const metadata: Metadata = { title: "Gustavi teekond · Minu konto" };

const PATH = "/konto/gustavi-rada";
const HISTORY_ROWS = 5;

export default function GustavRailPage() {
  return (
    <AccountShell current="Gustavi teekond">
      <section className="hero">
        <div className="hero__text">
          <p className="kicker">Püsikliendiprogramm</p>
          <h1>Gustavi teekond</h1>
          <p className="lead">
            Iga 1 € toob ühe punkti – kauplustes, e-poes, Literaadis ja äpis. Iga 50 punkti järel ootab Gustav sind
            teekonnal väikese üllatusega.
          </p>
        </div>
        {/* Placeholder until gustav-kingid.svg lands with #93. */}
        <Gustav pose="reaching" alt="Gustav istub ja sirutab käpa üles" className="hero__img" />
      </section>
      <Suspense fallback={<p className="muted" role="status">Laen sinu punkte…</p>}>
        <RailContent />
      </Suspense>
    </AccountShell>
  );
}

async function RailContent() {
  // Points expire by the clock, so this part renders at request time, never prerendered.
  await connection();
  const member = await getMember(PATH);

  let view: RailView;
  try {
    view = await loadRailFromSupabase(member.id, HISTORY_ROWS, await getNow());
  } catch (error) {
    console.error("Could not load the Gustavi teekond page", error);
    return <LoadError what="Sinu punkte" retry={PATH} />;
  }

  // Until the rail can choose a stop (#97), show the last stop reached, or the first one.
  const reached = STOPS.filter((stop) => stop.at <= view.lapPoints);
  const stopAt = (reached.at(-1) ?? STOPS[0]).at;
  const perk = view.perks.find((candidate) => candidate.stopAt === stopAt);
  const qr = perk?.code && stopAt === HOT_DRINK_STOP ? await qrSvg(perk.code) : null;

  return (
    <>
      <Stats view={view} />
      <Rail points={view.lapPoints} />
      <StopDetail stopAt={stopAt} points={view.lapPoints} perk={perk} qrSvg={qr} />
      <div className="rail-panels">
        <section className="history" aria-labelledby="history-title">
          <div className="history__head">
            <h2 id="history-title">Viimased punktid</h2>
            <Link className="textlink" href="/konto/tellimused">Vaata kõiki</Link>
          </div>
          {view.history.length === 0 ? (
            <p className="muted small">Sul pole veel punkte. Esimene ost viib Gustavi teekonnale.</p>
          ) : (
            <ul>
              {view.history.map((row, index) => (
                <li key={`${row.at.toISOString()}-${index}`}>
                  <time dateTime={row.at.toISOString()}>{formatDayMonth(row.at)}</time>
                  <span>{historyLabel(row)}</span>
                  <b>{row.points >= 0 ? `+${row.points}` : `−${-row.points}`} p</b>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title">Kuidas Gustavi teekond töötab?</h2>
          <p>
            Kogud punkte iga ostuga (1 € = 1 punkt). Igal peatusel avaneb hüve, mille kohta saad ka kirja oma
            postkasti. Kui sa 3 päeva jooksul tasu ei vali, saad automaatselt kinkekaardi. Punktid kehtivad 6 kuud
            viimasest ostust.
          </p>
        </section>
      </div>
    </>
  );
}

/** The four cards under the hero. */
function Stats({ view }: { view: RailView }) {
  const next = nextStop(view.lapPoints);
  return (
    <section className="stats" aria-label="Kokkuvõte">
      <div className="stat stat--dark">
        <b>{view.lapPoints}</b>
        <span>punkti sel ringil</span>
      </div>
      <div className="stat">
        {next ? (
          <>
            <b>{next.at - view.lapPoints} p</b>
            <span>järgmise peatuseni ({next.at} p)</span>
          </>
        ) : (
          <>
            <b className="stat__sm">Ring on läbitud</b>
            <span>vali oma tasu</span>
          </>
        )}
      </div>
      <div className="stat">
        <b>{view.perks.length}</b>
        <span>avatud hüve</span>
      </div>
      <ValidUntil view={view} />
    </section>
  );
}

function ValidUntil({ view }: { view: RailView }) {
  if (view.validUntil === null) {
    return <div className="stat"><b className="stat__sm">6 kuud</b><span>punktid kehtivad viimasest ostust</span></div>;
  }
  if (view.expired) {
    return <div className="stat"><b className="stat__sm">{formatDate(view.validUntil)}</b><span>punktid aegusid</span></div>;
  }
  return <div className="stat"><b className="stat__sm">{formatDate(view.validUntil)}</b><span>punktid kehtivad kuni</span></div>;
}
