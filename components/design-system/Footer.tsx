import Image from "next/image";
import Link from "next/link";
import styles from "./IumrahUI.module.css";

export function IumrahFooter() {
  return (
    <footer className={styles.footer} id="footer">
      <div className={styles.footerTop}>
        <div>
          <Image className={styles.footerLogo} src="/iumrah-logo-brand-white.png" alt="iumrah" width={252} height={64} />
          <p className={styles.footerStatement}>Your Umrah, <span>thoughtfully put together.</span></p>
        </div>
        <div className={styles.footerColumns}>
          <div className={styles.footerColumn}>
            <strong>Journey</strong>
            <Link href="/generator">Plan Umrah</Link>
            <Link href="/booking">Booking</Link>
            <Link href="/care">iumrah Care</Link>
          </div>
          <div className={styles.footerColumn}>
            <strong>iumrah</strong>
            <Link href="/">About</Link>
            <Link href="/support">Support</Link>
            <a href="#footer">Privacy</a>
          </div>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© 2026 iumrah. Built for the Guests of Allah.</span>
        <span className={styles.footerPill}><i className={styles.footerDot} /> Design system preview · v0.1</span>
      </div>
    </footer>
  );
}
