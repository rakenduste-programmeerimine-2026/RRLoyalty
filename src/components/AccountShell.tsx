import Link from "next/link";
import type { ReactNode } from "react";
import { AccountMenu } from "./AccountMenu";
import { Icon } from "./Icon";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import "./AccountShell.css";

type AccountShellProps = {
  /** The open page's label in the account menu. Leave it out for a page outside the menu. */
  current?: string;
  /** The page's name in the breadcrumb, when it differs from `current` or the page is not in the menu. */
  title?: string;
  children: ReactNode;
};

/** The site header, the breadcrumb, the account menu, the page content beside it and the site footer. */
export function AccountShell({ current, title = current, children }: AccountShellProps) {
  return (
    <>
      <SiteHeader current={current} />
      <div className="account">
        <nav className="crumbs" aria-label="Asukoht">
          <Link href="/" aria-label="Avaleht"><Icon name="home" size={18} /></Link>
          {title && (
            <>
              <span aria-hidden="true">›</span>
              <span aria-current="page">{title}</span>
            </>
          )}
        </nav>
        <nav className="side" aria-label="Minu konto">
          <AccountMenu current={current} />
        </nav>
        <main className="main">{children}</main>
      </div>
      <SiteFooter />
    </>
  );
}
