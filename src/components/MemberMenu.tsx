"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { LogoutButton } from "./LogoutButton";

/**
 * "👤 Mari Maasikas ▾" in the header: a small menu with the member's pages and
 * "Logi välja", which asks first. Hidden on a phone, where the drawer has them.
 */
export function MemberMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // Close the menu on Escape or a click outside it. The logout dialog sits
  // inside the menu, so a click in the dialog keeps the menu open behind it.
  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Following a link in the menu closes it.
  const close = () => setOpen(false);

  return (
    <div className="member-menu" ref={menu}>
      <button
        type="button"
        className="site-user__link member-menu__toggle"
        aria-expanded={open}
        aria-controls="member-menu-list"
        onClick={() => setOpen(!open)}
      >
        <Icon name="user" />
        <span>{name}</span>
        <Icon name="down" size={14} />
      </button>
<div id="member-menu-list" className="member-menu__list" hidden={!open}>
        <Link href="/konto/andmed" onClick={close}>Andmed</Link>
        <Link href="/konto/gustavi-rada" onClick={close}>Gustavi teekond</Link>
        <Link href="/postkast" onClick={close}>Postkast</Link>
        <LogoutButton />
      </div>
    </div>
  );
}
