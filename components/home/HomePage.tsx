"use client";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol } from "@/components/design/Symbol";
import { HomeJourneySearch } from "./HomeJourneySearch";
import { HomeWhySection, HomeMissionSection, HomeBenefitsIncludedSection } from "./HomeBrandSections";
import { HomeRecentActivity } from "./HomeRecentActivity";
import { ReadyPackagesSection } from "./ReadyPackagesSection";
import styles from "./HomeV7.module.css";
/** iOS V7 Home 2.0 hierarchy. Search animation is deliberately left untouched. */
export function HomePage(){
 const {locale}=useSiteLocale();
 const smart=locale==="ru"?"Умный подбор Умры":locale==="en"?"Smart Umrah planning":locale==="uz"?"Aqlli Umra tanlovi":"Ақлли Умра танлови";
 const subtitle=locale==="ru"?"Выберите условия — iumrah соберёт поездку с подтверждённой стоимостью.":locale==="en"?"Choose your preferences and review a supplier-verified package.":locale==="uz"?"Shartlarni tanlang va tasdiqlangan paketni ko‘ring.":"Шартларни танланг ва тасдиқланган пакетни кўринг.";
 return <main className={styles.home} data-ios-home="v7-profile-19">
  <HomeJourneySearch/>
  <div className={styles.smartEntry}><div><Symbol name="sparkles" size={21}/><div><strong>{smart}</strong><p>{subtitle}</p></div></div><Link href="/smart">{locale==="ru"?"Подобрать":"Start"}<Symbol name="arrowRight" size={17}/></Link></div>
  <HomeWhySection/>
  <HomeMissionSection/>
  <HomeRecentActivity/>
  <ReadyPackagesSection showsFallback={false}/>
  <HomeBenefitsIncludedSection/>
  <section className={styles.slogan}><span>iumrah</span><h2>{locale==="ru"?"Ближе к своим близким. Ближе к поклонению.":locale==="en"?"Closer to your loved ones. Closer to worship.":locale==="uz"?"Yaqinlaringizga yaqinroq. Ibodatga yaqinroq.":"Яқинларингизга яқинроқ. Ибодатга яқинроқ."}</h2><Link href="/generator">{locale==="ru"?"Создать индивидуальную Умру":"Plan my Umrah"}<Symbol name="arrowRight" size={18}/></Link></section>
 </main>;
}
