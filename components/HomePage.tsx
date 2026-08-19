/* eslint-disable @next/next/no-img-element */
import type { Language } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { Generator } from "@/components/Generator";
import { ArrowRightIcon, MessageIcon, PlaneIcon, SparkIcon } from "@/components/Icons";

export function HomePage({ lang, text }: { lang: Language; text: Copy }) {
  return <main className="home-page">
    <section className="home-hero">
      <div className="hero-ambient" aria-hidden="true" />
      <div className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1>{text.titleA}<br/><span>{text.titleB}</span></h1>
          <p>{text.subtitle}</p>
          <div className="hero-actions">
            <a className="hero-primary" href="#build">{text.navBuild}<ArrowRightIcon /></a>
            <a className="hero-secondary" href="#how">{text.navHow}</a>
          </div>
        </div>
        <div className="generator-stage">
          <Generator lang={lang} text={text} />
        </div>
      </div>
    </section>

    <section id="how" className="how-section">
      <div className="how-intro"><p className="eyebrow">{text.howEyebrow}</p><h2>{text.howTitle}</h2><p>{text.howText}</p></div>
      <div className="feature-grid">
        <article><span className="feature-icon blue"><SparkIcon /></span><h3>{text.feature1}</h3><p>{text.feature1Text}</p></article>
        <article><span className="feature-icon orange"><PlaneIcon /></span><h3>{text.feature2}</h3><p>{text.feature2Text}</p></article>
        <article><span className="feature-icon purple"><MessageIcon /></span><h3>{text.feature3}</h3><p>{text.feature3Text}</p></article>
      </div>
    </section>
    <footer><img src="/iumrah-logo-wide.png" alt="iumrah Project" /><span>iumrah.app</span></footer>
  </main>;
}
