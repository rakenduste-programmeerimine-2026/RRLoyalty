import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "./AccountMenu";
import { CartCount } from "./CartCount";
import { HeaderBell, HeaderGreeting, HeaderMember, HeaderUnreadBell } from "./HeaderMember";
import { Icon } from "./Icon";
import { MobileMenu } from "./MobileMenu";
import { CATEGORY_LINKS, SALE_LINK, UTILITY_LINKS, shopPath } from "./shop-links";
import "./SiteHeader.css";

/** Where the logo leads: the member's rail, as in the prototype. */
const HOME = "/konto/gustavi-rada";

/** Epp Maria's two filled sparkles, in the prototype's blue. */
function Sparkles() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--blue-500)" aria-hidden="true">
      <path d="M12 2c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />
      <path d="M19 14c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3Z" />
    </svg>
  );
}

/**
 * The site header from the client's final prototype: the top link bar, the
 * logo row and the category row. `current` is the open account page, marked
 * in the mobile menu.
 */
export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="site-top">
      <div className="util-bar">
        <div className="site-wrap util-bar__row">
          <nav className="util-links" aria-label="Lisalingid">
            {/* Only Estonian exists, so the language is shown, not offered. */}
            <span className="util-links__lang">
              <Icon name="globe" size={18} />
              Eesti
            </span>
            {UTILITY_LINKS.map(({ slug, label }, i) => (
              <Link key={slug} href={shopPath(slug)}>
                {i === 0 && <Icon name="pin" size={18} />}
                {label}
              </Link>
            ))}
          </nav>
          <div className="util-links">
            <Link href="/konto/soovinimekiri">
              <Icon name="heart" />
              Minu soovid
            </Link>
            <Link className="util-links__sale" href={shopPath(SALE_LINK.slug)}>{SALE_LINK.label}</Link>
          </div>
        </div>
      </div>

      <div className="site-wrap site-top__row">
        <MobileMenu
          greeting={
            <Suspense fallback={null}>
              <HeaderGreeting />
            </Suspense>
          }
        >
          <AccountMenu current={current} />
        </MobileMenu>
        <Link className="site-top__logo" href={HOME} aria-label="Rahva Raamat – avaleht">
          <Image src="/assets/logo-horizontal.svg" width={211} height={45} alt="Rahva Raamat" priority />
        </Link>
        <div className="search" role="search">
          <label className="visually-hidden" htmlFor="site-search">Otsi</label>
          <input id="site-search" type="search" placeholder="Otsi raamatut, autorit, ISBNi, kategooriat, tooteid…" />
          <Icon name="search" />
        </div>
        <div className="site-user">
          {/* The member's parts stream in; the rest of the header stays in the static shell. */}
          <Suspense fallback={null}>
            <HeaderMember />
          </Suspense>
          <Suspense fallback={<HeaderBell />}>
            <HeaderUnreadBell />
          </Suspense>
          <CartCount />
        </div>
      </div>

      <div className="site-wrap">
        <nav className="cat-nav" aria-label="Kategooriad">
          {CATEGORY_LINKS.map(({ slug, label, menu }) => (
            <Link key={slug} href={shopPath(slug)} className={`cat-nav__${slug}`}>
              {slug === "joulud" && <Icon name="tree" size={16} />}
              {slug === "epp-maria" && <Sparkles />}
              {label}
              {menu && <Icon name="down" size={14} />}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
