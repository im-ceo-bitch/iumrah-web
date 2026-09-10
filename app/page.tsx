import Link from "next/link";
import { SiteShell } from "@/components/design/SiteShell";
import { Symbol } from "@/components/design/Symbol";

const chips = [
  ["airplane", "Flights", "Sky"],
  ["bed", "Hotels", "Lilac"],
  ["car", "Transfers", "Peach"],
  ["map", "Ziyarat", "Mint"],
] as const;

export default function HomePage() {
  return (
    <SiteShell>
      <section className="hero section-pad">
        <div className="eyebrow"><span className="dot" /> Independent Umrah, beautifully organized</div>
        <h1>Your Umrah.<br /><span>Made simple.</span></h1>
        <p className="hero-copy">One calm place for the journey — without the visual noise, pressure, or complexity.</p>
        <div className="hero-actions">
          <Link href="/plan" className="primary-button">Plan my Umrah <Symbol name="chevron" /></Link>
          <Link href="/journey" className="secondary-button">See the experience</Link>
        </div>
        <div className="hero-stage">
          <div className="ambient ambient-one" />
          <div className="ambient ambient-two" />
          <div className="phone-card phone-main">
            <div className="phone-top"><span>9:41</span><span className="dynamic-island" /></div>
            <div className="phone-content">
              <div className="mini-label">Good evening</div>
              <h3>Abdulaziz</h3>
              <div className="trip-card">
                <span className="soft-label">Next journey</span>
                <strong>Madinah → Makkah</strong>
                <div className="trip-meta">12–19 October · 7 nights</div>
              </div>
              <div className="icon-grid">
                {chips.map(([icon, label, tone]) => (
                  <div className={`service-chip tone-${tone.toLowerCase()}`} key={label}>
                    <div className="service-icon"><Symbol name={icon} /></div>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="floating-card float-left"><span className="floating-icon"><Symbol name="heart" /></span><div><small>iumrah Care</small><strong>We’re with you.</strong></div></div>
          <div className="floating-card float-right"><span className="floating-icon"><Symbol name="sparkles" /></span><div><small>Smart package</small><strong>Ready in moments.</strong></div></div>
        </div>
      </section>
      <section className="statement section-pad">
        <span className="section-kicker">A different kind of travel product</span>
        <h2>Less booking engine.<br />More peace of mind.</h2>
        <p>We’re defining a visual language that feels native to Apple platforms: soft depth, confident whitespace, rounded geometry, quiet motion, and a small number of meaningful actions.</p>
      </section>
    </SiteShell>
  );
}
