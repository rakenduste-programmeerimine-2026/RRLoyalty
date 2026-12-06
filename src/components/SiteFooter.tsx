import Image from "next/image";
import "./SiteFooter.css";

/** The dark site footer from the client's final prototype. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__row">
        <Image src="/assets/logo-horizontal-white.svg" width={211} height={45} alt="Rahva Raamat" />
        <p>✦ Igal raamatul on oma saladus.</p>
      </div>
    </footer>
  );
}
