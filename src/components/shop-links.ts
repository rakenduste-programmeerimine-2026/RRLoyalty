/**
 * The site's links to the rest of Rahva Raamat, as in the client's final prototype.
 * They open a placeholder: the shop itself is outside the loyalty prototype.
 */

/** The top link bar, left side. */
export const UTILITY_LINKS = [
  { slug: "raamatupoed", label: "Raamatupoed" },
  { slug: "restoran-literaat", label: "Restoran Literaat" },
  { slug: "sundmused", label: "Sündmused" },
  { slug: "blogi", label: "Blogi" },
] as const;

/** The red "Allahindlused" at the right end of the top link bar. */
export const SALE_LINK = { slug: "allahindlused", label: "Allahindlused" } as const;

/** The category row under the logo. `menu` marks the ones with a ▾ in the prototype. */
export const CATEGORY_LINKS = [
  { slug: "joulud", label: "JÕULUD", menu: false },
  { slug: "epp-maria", label: "Epp Maria", menu: false },
  { slug: "raamatud", label: "Raamatud", menu: true },
  { slug: "kingitused-ja-kodu", label: "Kingitused ja kodu", menu: true },
  { slug: "mangud-ja-manguasjad", label: "Mängud ja mänguasjad", menu: true },
  { slug: "audioraamatud", label: "Audioraamatud", menu: true },
  { slug: "e-raamatud", label: "E-raamatud", menu: false },
  { slug: "kool-ja-kontor", label: "Kool ja kontor", menu: true },
  { slug: "muud", label: "Muud", menu: true },
] as const;

/** Every placeholder section, for the /pood/[osa] page. */
export const SHOP_LINKS: readonly { slug: string; label: string }[] = [
  ...CATEGORY_LINKS,
  ...UTILITY_LINKS,
  SALE_LINK,
];

export const shopPath = (slug: string) => `/pood/${slug}`;
