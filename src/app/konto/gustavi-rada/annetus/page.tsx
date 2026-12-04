import Link from "next/link";
import { Suspense } from "react";
import { GustavScene } from "@/components/Gustav";
import { NotWiredButton } from "@/components/NotWiredButton";
import { Screen } from "@/components/Screen";
import { donationPlace } from "@/lib/donations";

type SearchParams = Promise<{ koht?: string | string[] }>;

const GENERIC = "Sinu 5 € läheb valitud annetuskohale.";

export default function Donation({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Screen
      title="Gustavi teekond"
      backTo="/konto/gustavi-rada"
      variant="card"
      centered
      footer={
        <>
          <Link className="btn btn--ghost" href="/konto/gustavi-rada">Tagasi teekonnale</Link>
          {/* Simulated in the prototype: it only shows the message (docs/program-rules.md). */}
          <NotWiredButton message="Link kopeeritud">Jaga sõpradega</NotWiredButton>
        </>
      }
    >
      <GustavScene pose="sleeping" label="Gustav raamatuvirnal" />
      <h1>Aitäh!</h1>
      <Suspense fallback={<p>{GENERIC}</p>}>
        <DonationTarget searchParams={searchParams} />
      </Suspense>
      <p className="muted small">Annetuste kokkuvõtte saad aasta lõpus e-kirjaga.</p>
    </Screen>
  );
}

// ?koht= is the place the member just chose (choosePrizeAction). searchParams
// is request data, so it is read inside the Suspense boundary.
async function DonationTarget({ searchParams }: { searchParams: SearchParams }) {
  const { koht } = await searchParams;
  const place = donationPlace(Array.isArray(koht) ? koht[0] : koht);
  return <p>{place ? `Sinu 5 € läheb: ${place.name}.` : GENERIC}</p>;
}
