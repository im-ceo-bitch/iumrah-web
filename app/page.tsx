import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/app/AppShell";
import { Symbol } from "@/components/design/Symbol";

export default function HomePage() {
  return (
    <AppShell>
      <div className="native-home page-width">
        <header className="native-home-brand">
          <Image src="/iumrah-logo-wide.png" alt="iumrah" width={126} height={32} priority />
          <span>Private Umrah</span>
        </header>

        <section className="native-home-hero">
          <Image src="/iumrah/makkah-background.jpg" alt="Makkah" fill priority sizes="(max-width: 900px) 100vw, 760px" className="native-home-photo" />
          <div className="native-home-shade" />
          <div className="native-home-copy">
            <span>IUMRAH CONFIGURATOR</span>
            <h1>Ваша Умра.<br />Собрана для Вас.</h1>
            <p>Выберите прямые рейсы, отели и маршрут. Один приватный пакет — от первого шага до бронирования.</p>
            <Link href="/generator" className="native-home-cta">Собрать Умру <span>→</span></Link>
          </div>
        </section>

        <section className="native-home-itinerary">
          <div className="native-section-head"><div><span>FIXED DATES</span><h2>Опубликованные прямые рейсы</h2></div><Link href="/generator">Открыть</Link></div>
          <div className="native-flight-preview">
            <div className="native-flight-airline"><span className="native-airline-mark"><Symbol name="airplane" size={18} /></span><div><strong>Ташкент → Медина</strong><small>Вы выбираете конкретный рейс и дату</small></div></div>
            <div className="native-flight-line"><b>TAS</b><i /><span>✈</span><i /><b>MED</b></div>
          </div>
          <div className="native-flight-preview">
            <div className="native-flight-airline"><span className="native-airline-mark"><Symbol name="airplane" size={18} /></span><div><strong>Джидда → Ташкент</strong><small>Обратный рейс выбирается отдельно</small></div></div>
            <div className="native-flight-line"><b>JED</b><i /><span>✈</span><i /><b>TAS</b></div>
          </div>
        </section>

        <section className="native-home-grid">
          <article><span className="native-feature-icon blue"><Symbol name="bed" /></span><div><small>PRIMARY HOTELS</small><h3>Мекка и Медина</h3><p>Конкретные отели под выбранную категорию пакета.</p></div></article>
          <article><span className="native-feature-icon green"><Symbol name="car" /></span><div><small>TRANSFER</small><h3>Приватный маршрут</h3><p>Malibu, Carnival или GMC Yukon — с Haramain по желанию.</p></div></article>
          <article><span className="native-feature-icon violet"><Symbol name="message" /></span><div><small>IUMRAH CARE</small><h3>После бронирования</h3><p>Поддержка получает контекст именно Вашей поездки.</p></div></article>
        </section>
      </div>
    </AppShell>
  );
}
