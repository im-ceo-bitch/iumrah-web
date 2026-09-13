import Link from "next/link";
import { AppShell } from "@/components/app/AppShell";
import { Symbol } from "@/components/design/Symbol";

export default function HomePage() {
  return (
    <AppShell>
      <div className="home-page page-width">
        <section className="home-hero">
          <div className="home-copy">
            <div className="flow-kicker"><span className="flow-dot" /> Independent Umrah</div>
            <h1>Ваша Умра.<br /><span>Собранная вокруг Вас.</span></h1>
            <p>Прямые рейсы, Primary Hotels и единая цена пакета — в одном спокойном flow.</p>
            <div className="home-actions">
              <Link href="/generator" className="home-primary-action">Собрать Умру <Symbol name="chevron" size={17} /></Link>
              <Link href="/booking" className="home-secondary-action">Моя бронь</Link>
            </div>
          </div>

          <div className="home-preview-card">
            <div className="preview-card-glow one" />
            <div className="preview-card-glow two" />
            <div className="preview-topline"><span>Fixed Dates</span><span className="preview-live"><i /> Published Direct</span></div>
            <div className="preview-route">
              <div><strong>TAS</strong><span>Ташкент</span></div>
              <div className="preview-route-mid"><span className="preview-plane"><Symbol name="airplane" size={18} /></span><div className="preview-line" /><small>MED · Makkah · JED</small></div>
              <div className="align-right"><strong>TAS</strong><span>Домой</span></div>
            </div>
            <div className="preview-stops">
              <article><span className="tone-violet"><Symbol name="bed" size={17} /></span><div><small>Медина</small><strong>Primary Hotel</strong></div></article>
              <article><span className="tone-peach"><Symbol name="bed" size={17} /></span><div><small>Мекка</small><strong>Primary Hotel</strong></div></article>
              <article><span className="tone-blue"><Symbol name="train" size={17} /></span><div><small>Межгород</small><strong>Haramain</strong></div></article>
            </div>
            <div className="preview-price"><div><small>Итоговая стоимость</small><strong>Рассчитывается автоматически</strong></div><span className="preview-shield"><Symbol name="shield" size={18} /></span></div>
          </div>
        </section>

        <section className="home-product-grid">
          <article className="home-feature-card feature-main">
            <span className="feature-icon tone-blue"><Symbol name="airplane" size={20} /></span>
            <div><span className="feature-label">Fixed Dates</span><h2>Выберите готовые прямые даты.</h2><p>Только опубликованные маршруты в Медину с возвращением из Джидды. Без поиска по сотне вариантов.</p></div>
            <Link href="/generator">Открыть генератор <Symbol name="chevron" size={15} /></Link>
          </article>
          <article className="home-feature-card"><span className="feature-icon tone-violet"><Symbol name="bed" size={20} /></span><div><span className="feature-label">Primary Hotels</span><h3>Отели без лишнего выбора.</h3><p>Категория пакета сама определяет уровень отеля, а iumrah проверяет актуальную стоимость.</p></div></article>
          <article className="home-feature-card"><span className="feature-icon tone-mint"><Symbol name="heart" size={20} /></span><div><span className="feature-label">iumrah Care</span><h3>Поддержка знает Вашу поездку.</h3><p>После бронирования чат автоматически привязывается к маршруту и booking ID.</p></div></article>
        </section>
      </div>
    </AppShell>
  );
}
