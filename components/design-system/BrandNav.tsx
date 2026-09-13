import Image from "next/image";
import Link from "next/link";
import { IumrahButton } from "./Button";
import styles from "./IumrahUI.module.css";

export function BrandNav() {
  return (
    <div className={styles.navWrap}>
      <nav className={styles.nav} aria-label="Design system preview navigation">
        <Link className={styles.brand} href="/design-lab" aria-label="iumrah design lab">
          <Image src="/iumrah-logo-wide.png" alt="iumrah" width={224} height={56} priority />
        </Link>
        <div className={styles.navLinks}>
          <a className={styles.navLink} href="#foundations">Foundation</a>
          <a className={styles.navLink} href="#cards">Cards</a>
          <a className={styles.navLink} href="#product">Product UI</a>
          <a className={styles.navLink} href="#footer">Footer</a>
        </div>
        <div className={styles.navAction}><IumrahButton href="#cards" small>Preview UI</IumrahButton></div>
      </nav>
    </div>
  );
}
