import type { ReactNode } from "react";

/** The line icons from the prototype, drawn on a 24×24 grid in the current text colour. */
const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  bell: <><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z" /><path d="M10 19.5a2 2 0 0 0 4 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  bag: <><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" /><path d="M9 11V6a3 3 0 0 1 6 0v5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M15 18l-6-6 6-6" />,
  forward: <path d="M9 18l6-6-6-6" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  gift: <><rect x="3" y="8" width="18" height="13" rx="1" /><path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1zM12 8c2-4 6-4 6-1s-6 1-6 1z" /></>,
  check: <path d="M5 12l5 5 9-10" />,
  // From the client's final prototype: the breadcrumb and the account menu.
  home: <><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><path d="M9 22V12h6v10" /></>,
  paw: (
    <>
      <circle cx="7" cy="10" r="2" /><circle cx="11" cy="6" r="2" /><circle cx="16" cy="7" r="2" /><circle cx="19" cy="12" r="2" />
      <path d="M8.5 16.5c0-2.5 2-4.5 4.5-4.5s4 2 4 4-1.5 3.5-3.5 3.5c-1 0-1.5-.5-2.5-.5s-1.5.5-2 .5c-.9 0-.5-1.5-.5-3Z" />
    </>
  ),
  books: <><path d="M4 20V4" /><path d="M8 20V6" /><path d="M12 20V8l3-1 4 13" /><path d="M2 21h20" /></>,
  heart: <path d="M19 14c1.5-1.5 3-3.3 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
  basket: (
    <>
      <path d="m5 11 4-7" /><path d="m19 11-4-7" /><path d="M2 11h20" />
      <path d="m3.5 11 1.6 8.4A2 2 0 0 0 7 21h10a2 2 0 0 0 2-1.6l1.6-8.4" /><path d="M9 15v2" /><path d="M15 15v2" />
    </>
  ),
  phone: <><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" /></>,
  // The final prototype's site header.
  globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  tree: <><path d="M12 2 5 12h4l-5 7h16l-5-7h4Z" /><path d="M12 19v3" /></>,
  // The final prototype's "Kuidas punktid sinuni jõuavad" tiles (#100); the Wallet-kaart tile uses "phone".
  idcard: <><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="8" cy="12" r="2" /><path d="M14 10h4" /><path d="M14 14h4" /></>,
  hash: <><path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="M16 3l-2 18" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
