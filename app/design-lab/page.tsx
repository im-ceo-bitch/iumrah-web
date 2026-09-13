import type { Metadata } from "next";
import Image from "next/image";
import { Symbol } from "@/components/design/Symbol";
import { BrandNav, IconTile, IumrahButton, IumrahFooter, SectionHeader } from "@/components/design-system";
import styles from "./design-lab.module.css";

export const metadata: Metadata = {
  title: "iumrah Design Lab",
  description: "Private visual system preview for iumrah Web.",
  robots: { index: false, follow: false },
};

export default function DesignLabPage() {
  return (
    <div className={styles.page}>
      <BrandNav />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}><i className={styles.kickerDot} /> iumrah design language · v0.1</p>
            <h1>Quiet. Useful. <span>Distinctly iumrah.</span></h1>
            <p className={styles.heroLead}>Не «туристический сайт» и не шаблон SaaS. Это визуальный фундамент продукта: системная типографика, Cupertino‑иконки, спокойные поверхности и интерфейс, который должен ощущаться собранным одной командой.</p>
            <div className={styles.heroActions}>
              <IumrahButton href="#cards">Смотреть карточки <Symbol name="chevron" size={16} /></IumrahButton>
              <IumrahButton href="#foundations" variant="secondary">Система дизайна</IumrahButton>
            </div>
          </div>

          <div className={styles.heroStage} aria-label="iumrah product interface preview">
            <div className={styles.stageAura} />
            <div className={styles.tripSurface}>
              <div className={styles.tripTop}>
                <span className={styles.tripMeta}>PRIVATE UMRAH</span>
                <span className={styles.tripStatus}><i /> Ready to plan</span>
              </div>
              <div className={styles.tripTitle}>
                <h3>Your Umrah</h3>
                <p>18–26 October · 2 pilgrims</p>
              </div>
              <div className={styles.tripPhoto}>
                <Image src="/iumrah/makkah-background.jpg" alt="Makkah" fill sizes="(max-width:760px) 90vw, 560px" priority />
              </div>
              <div className={styles.tripBottom}>
                <article className={styles.tripChip}><IconTile name="airplane" size={40} iconSize={18} background="#EAF2FF" color="#0A66E8" /><div><strong>Direct flight</strong><span>TAS → MED</span></div></article>
                <article className={styles.tripChip}><IconTile name="bed" size={40} iconSize={18} background="#F0ECFF" color="#7158E8" /><div><strong>2 hotels</strong><span>Makkah + Medina</span></div></article>
                <article className={styles.tripChip}><IconTile name="car" size={40} iconSize={18} background="#FFF0E2" color="#D77A18" /><div><strong>Private transfer</strong><span>Door to door</span></div></article>
                <article className={styles.tripChip}><IconTile name="message" size={40} iconSize={18} background="#E8F7F0" color="#23976B" /><div><strong>iumrah Care</strong><span>Trip context</span></div></article>
              </div>
            </div>
            <div className={styles.floatingCare}>
              <IconTile name="message" size={40} iconSize={18} background="#E8F7F0" color="#23976B" />
              <div><strong>Care is online</strong><span>Support knows your journey.</span></div>
            </div>
          </div>
        </section>

        <section className={styles.section} id="foundations">
          <SectionHeader eyebrow="Foundation" title="One visual language, before we build pages." body="Сначала фиксируем типографику, цвета, радиусы, иконографику и поведение компонентов. Новая страница не получает право изобретать собственный стиль." />
          <div className={styles.foundationGrid}>
            <article className={styles.paletteCard}>
              <span className={styles.cardLabel}>System palette</span>
              <div className={styles.swatches}>
                <div className={`${styles.swatch} ${styles.swatchBlack}`}>Ink<small>#0D0D0F</small></div>
                <div className={`${styles.swatch} ${styles.swatchBlue}`}>Flight<small>#0A84FF</small></div>
                <div className={`${styles.swatch} ${styles.swatchGreen}`}>Care<small>#30B77A</small></div>
                <div className={`${styles.swatch} ${styles.swatchOrange}`}>Transfer<small>#FF9F0A</small></div>
                <div className={`${styles.swatch} ${styles.swatchPurple}`}>Plan<small>#7B61FF</small></div>
              </div>
            </article>
            <article className={styles.typeCard}>
              <span className={styles.cardLabel}>Typography</span>
              <div className={styles.typeShowcase}>
                <p className={styles.typeDisplay}>Private Umrah, clearly planned.</p>
                <p className={styles.typeBody}>Native system typography. Big when it needs confidence, compact when it becomes product UI. No decorative font as a substitute for hierarchy.</p>
                <div className={styles.typeMeta}><span>System font</span><span>−5% display tracking</span><span>17px body</span><span>Four-level hierarchy</span></div>
              </div>
            </article>
          </div>
          <div className={styles.controlsGrid}>
            <article className={styles.buttonCard}>
              <span className={styles.cardLabel}>Actions</span>
              <div className={styles.buttonRow}>
                <IumrahButton>Continue</IumrahButton>
                <IumrahButton variant="secondary">View details</IumrahButton>
                <IumrahButton variant="quiet">Save for later</IumrahButton>
              </div>
            </article>
            <article className={styles.iconCard}>
              <span className={styles.cardLabel}>Cupertino category icons</span>
              <div className={styles.iconRow}>
                <IconTile name="airplane" background="#EAF2FF" color="#0A66E8" />
                <IconTile name="bed" background="#F0ECFF" color="#7158E8" />
                <IconTile name="car" background="#FFF0E2" color="#D77A18" />
                <IconTile name="message" background="#E8F7F0" color="#23976B" />
                <IconTile name="map" background="#F2F2F4" color="#5E5E65" />
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section} id="cards">
          <SectionHeader eyebrow="Cards" title="Different jobs. The same product character." body="Карточки не должны быть одинаковыми плитками из шаблона. Медиа, utility и feature‑поверхности имеют разную композицию, но одну геометрию и один ритм." />
          <div className={styles.bento}>
            <article className={styles.mediaCard}>
              <Image src="/iumrah/hotels-showcase.jpeg" alt="Hotel room near the holy cities" fill sizes="(max-width:980px) 100vw, 680px" />
              <div className={styles.mediaShade} />
              <div className={styles.mediaContent}><span>YOUR STAY</span><h3>Hotels selected around your journey, not around a brochure.</h3></div>
            </article>
            <article className={styles.whiteCard}>
              <div className={styles.cardTop}><IconTile name="airplane" background="#EAF2FF" color="#0A66E8" /><small>DIRECT FLIGHTS</small></div>
              <div><h3>Start from the flight that actually fits.</h3><p className={styles.cardText}>Fixed dates, route clarity and the rest of the package built around your choice.</p><span className={styles.cardLink}>Explore routes <Symbol name="chevron" size={14} /></span></div>
            </article>
            <article className={styles.tintCard}>
              <div className={styles.cardTop}><IconTile name="map" background="rgba(255,255,255,.72)" color="#4C67A8" /><small>ZIYARAT</small></div>
              <div><h3>A guide that belongs inside the trip.</h3><p className={styles.cardText}>Places, context and navigation presented as product UI — not a separate content portal.</p></div>
            </article>
          </div>
        </section>

        <section className={styles.section} id="product">
          <SectionHeader eyebrow="Product UI" title="The website should feel usable before it feels impressive." body="Эта сцена показывает плотный интерфейс: маршрут, категории и Care. Внутри продукта визуальный язык становится спокойнее и функциональнее, но не превращается в другой сайт." />
          <div className={styles.productStage}>
            <div className={styles.productGrid}>
              <article className={styles.routeCard}>
                <div className={styles.routeTitle}><strong>Your route</strong><span>18 OCT · DIRECT</span></div>
                <div className={styles.routeLine}>
                  <div className={styles.airport}><strong>TAS</strong><span>Tashkent</span></div>
                  <div className={styles.path}><span className={styles.pathIcon}><Symbol name="airplane" size={17} /></span></div>
                  <div className={`${styles.airport} ${styles.airportRight}`}><strong>MED</strong><span>Medina</span></div>
                </div>
                <div className={styles.routeRows}>
                  <div className={styles.routeRow}><IconTile name="calendar" size={40} iconSize={17} background="#F2F2F4" color="#58585F" /><div className={styles.routeRowText}><strong>Trip dates</strong><span>18–26 October 2026</span></div><span className={styles.routeRowEnd}>8 nights</span></div>
                  <div className={styles.routeRow}><IconTile name="bed" size={40} iconSize={17} background="#F0ECFF" color="#7158E8" /><div className={styles.routeRowText}><strong>Stay</strong><span>Medina + Makkah</span></div><span className={styles.routeRowEnd}>Comfort</span></div>
                  <div className={styles.routeRow}><IconTile name="car" size={40} iconSize={17} background="#FFF0E2" color="#D77A18" /><div className={styles.routeRowText}><strong>Transfer</strong><span>Airport, intercity, hotel</span></div><span className={styles.routeRowEnd}>Private</span></div>
                  <div className={styles.routeRow}><IconTile name="shield" size={40} iconSize={17} background="#E8F7F0" color="#23976B" /><div className={styles.routeRowText}><strong>Care</strong><span>Connected to this booking</span></div><span className={styles.routeRowEnd}>Included</span></div>
                </div>
              </article>
              <article className={styles.careCard}>
                <div className={styles.careHead}><strong><IconTile name="message" size={40} iconSize={17} background="#E8F7F0" color="#23976B" /> iumrah Care</strong><span className={styles.careStatus}>ONLINE</span></div>
                <div className={styles.messageBubble}>Your hotel check‑in is ready. I also have your Medina transfer details if you need them.</div>
                <div className={styles.replyBubble}>Show me the pickup point.</div>
              </article>
            </div>
          </div>
          <p className={styles.note}><strong>This route is intentionally private.</strong> `/design-lab` is not linked from the public navigation and is marked `noindex`. We approve this visual language first; only then do we redesign Home one section at a time.</p>
        </section>
      </main>
      <IumrahFooter />
    </div>
  );
}
