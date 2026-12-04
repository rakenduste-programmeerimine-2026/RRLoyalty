import Link from "next/link";
import "./GiftCardTabs.css";

const TABS = [
  { label: "Kinkekaardid", href: "/konto/kinkekaardid" },
  { label: "Annetused", href: "/konto/annetused" },
] as const;

/**
 * "Kinkekaardid | Annetused" at the top of both pages (#95): both come from
 * the same 5 € prize choice, so Annetused sits under Kinkekaardid in the menu.
 */
export function GiftCardTabs({ current }: { current: (typeof TABS)[number]["label"] }) {
  return (
    <nav className="gift-card-tabs" aria-label="Kinkekaardid ja annetused">
      {TABS.map(({ label, href }) => (
        <Link key={href} href={href} aria-current={label === current ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
