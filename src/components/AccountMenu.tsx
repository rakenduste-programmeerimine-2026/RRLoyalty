import Link from "next/link";
import { Icon, type IconName } from "./Icon";
import "./AccountMenu.css";

/** The "Minu konto" pages, in the client's final prototype's order (#95). */
export const ACCOUNT_PAGES: readonly { label: string; href: string; icon: IconName }[] = [
  { label: "Gustavi teekond", href: "/konto/gustavi-rada", icon: "paw" },
  { label: "Andmed", href: "/konto/andmed", icon: "user" },
  { label: "Minu riiul", href: "/konto/minu-riiul", icon: "books" },
  { label: "Soovinimekiri", href: "/konto/soovinimekiri", icon: "heart" },
  { label: "Tellimused", href: "/konto/tellimused", icon: "basket" },
  { label: "Kinkekaardid", href: "/konto/kinkekaardid", icon: "gift" },
  { label: "Wallet-kaart", href: "/konto/wallet-kaart", icon: "phone" },
];

/** The list of account pages, used beside the page and in the mobile menu. `current` is a page's label. */
export function AccountMenu({ current }: { current?: string }) {
  return (
    <ul className="account-menu">
      {ACCOUNT_PAGES.map(({ label, href, icon }) => (
        <li key={href}>
          <Link href={href} aria-current={label === current ? "page" : undefined}>
            <Icon name={icon} />
            <span>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
