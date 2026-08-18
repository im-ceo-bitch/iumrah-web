/* eslint-disable @next/next/no-img-element */
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { Generator } from "@/components/Generator";
import { BedIcon, CheckIcon, MessageIcon, PlaneIcon, RouteIcon, ShieldCheckIcon, SparkIcon } from "@/components/Icons";

export function HomePage({ lang, text }: { lang: Language; text: Copy }) {
  return <main>
    <section className="hero-section">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="status-dot" />{text.eyebrow}</div>
          <h1>{text.titleA}<br/><span>{text.titleB}</span></h1>
          <p>{text.subtitle}</p>
          <div className="trust-row">
            <span><ShieldCheckIcon />{text.trustVerified}</span>
            <span><SparkIcon />{text.aiBuilder}</span>
          </div>
        </div>

        <div className="route-visual" aria-hidden="true">
          <div className="route-orbit orbit-a" />
          <div className="route-orbit orbit-b" />
          <div className="map-noise" />
          <div className="route-path route-path-a" />
          <div className="route-path route-path-b" />
          <div className="route-node route-node-origin"><span>TAS</span><small>Tashkent</small></div>
          <div className="route-node route-node-jed"><span>JED</span><small>Jeddah</small></div>
          <div className="route-node route-node-makkah"><span>MK</span><small>Makkah</small></div>
          <div className="route-node route-node-med"><span>MED</span><small>Madinah</small></div>
          <div className="map-chip chip-live"><span className="status-dot" />Live prices</div>
          <div className="map-chip chip-route"><RouteIcon />One journey</div>
          <div className="map-card">
            <span className="map-card-icon"><PlaneIcon /></span>
            <div><small>Route assembled</small><strong>TAS → JED · MED → TAS</strong></div>
            <CheckIcon />
          </div>
        </div>
      </div>

      <Generator lang={lang} text={text} />
    </section>

    <section className="service-ribbon" aria-label="Included services">
      <span><PlaneIcon />{text.serviceFlights}</span>
      <span><BedIcon />{text.serviceHotels}</span>
      <span><RouteIcon />{text.serviceTransfers}</span>
      <span><MessageIcon />{text.serviceGuide}</span>
      <span><SparkIcon />{text.serviceVoiceGuide}</span>
      <span><ShieldCheckIcon />{text.serviceCare}</span>
    </section>

    <section id="how" className="how-section">
      <div className="how-intro">
        <div><p className="section-label">IUMRAH EXPERIENCE</p><h2>{text.howTitle}</h2></div>
        <p>{text.howText}</p>
      </div>

      <div className="feature-grid">
        <article className="feature-card feature-search">
          <div className="feature-topline"><span className="feature-number">01</span><span className="verified-pill"><ShieldCheckIcon />Verified</span></div>
          <div className="feature-demo search-demo">
            <div className="demo-search"><span>Tashkent</span><small>→ Jeddah</small></div>
            <div className="demo-list"><span /><span /><span /></div>
          </div>
          <h3>{text.feature1}</h3><p>{text.feature1Text}</p>
        </article>

        <article className="feature-card feature-package">
          <div className="feature-topline"><span className="feature-number">02</span><span className="verified-pill warm"><SparkIcon />1 package</span></div>
          <div className="feature-demo package-demo">
            <div><PlaneIcon /><span>Flight</span><strong>✓</strong></div>
            <div><BedIcon /><span>Makkah + Madinah</span><strong>✓</strong></div>
            <div><RouteIcon /><span>Transfer + Guide</span><strong>✓</strong></div>
          </div>
          <h3>{text.feature2}</h3><p>{text.feature2Text}</p>
        </article>

        <article className="feature-card feature-care">
          <div className="feature-topline"><span className="feature-number">03</span><span className="verified-pill dark"><MessageIcon />Care</span></div>
          <div className="feature-demo care-demo">
            <div className="care-bubble">24/7</div>
            <div className="care-copy"><span>iumrah Care</span><small>Before • During • After</small></div>
          </div>
          <h3>{text.feature3}</h3><p>{text.feature3Text}</p>
        </article>
      </div>
    </section>

    <footer>
      <div className="footer-brand"><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><span>{text.footerTagline}</span></div>
      <div className="footer-meta"><span>iumrah.app</span><span>© 2026</span></div>
    </footer>
  </main>;
}
