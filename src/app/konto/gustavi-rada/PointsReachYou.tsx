import Image from "next/image";
import { Icon, type IconName } from "@/components/Icon";
import { WalletAddButton } from "./WalletAddButton";
import "./dates-and-ids.css";

const WAYS: { icon: IconName; title: string; text: string }[] = [
  { icon: "idcard", title: "ID-kaart", text: "Ulata kassas ID-kaart." },
  { icon: "hash", title: "Isikukood", text: "Ütle või sisesta isikukood." },
  { icon: "phone", title: "Wallet-kaart", text: "Näita telefonist klubikaarti." },
];

/** "Kuidas punktid sinuni jõuavad" (#100): the three ways the till recognises a member. */
export function PointsReachYou() {
  return (
    <section className="ids" aria-labelledby="ids-title">
      <div className="ids__text">
        <h2 id="ids-title">Kuidas punktid sinuni jõuavad</h2>
        <p>Kaarti pole vaja meeles pidada – kassas tunneme su ära ühel kolmest viisist.</p>
        <ul className="ids__ways">
          {WAYS.map(({ icon, title, text }) => (
            <li key={title}>
              <Icon name={icon} size={24} />
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <WalletAddButton />
      </div>
      <Image className="ids__cat" src="/assets/gustav-6.svg" alt="Gustav jalutab" width={245} height={176} />
    </section>
  );
}
