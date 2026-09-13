import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/app/AppShell";
import { Symbol, type SymbolName } from "@/components/design/Symbol";

const activityIcons: Array<{ icon: SymbolName; tone: string; label: string }> = [
  { icon: "airplane", tone: "sky", label: "Рейсы" },
  { icon: "bed", tone: "violet", label: "Отели" },
  { icon: "car", tone: "mint", label: "Трансфер" },
  { icon: "map", tone: "pink", label: "Зиярат" },
  { icon: "message", tone: "amber", label: "Care" },
];

const services: Array<{ icon: SymbolName; tone: string; eyebrow: string; title: string; text: string }> = [
  { icon: "airplane", tone: "sky", eyebrow: "DIRECT FLIGHTS", title: "Опубликованные рейсы", text: "Выбирайте конкретный прямой рейс и даты — без ручного ожидания ответа." },
  { icon: "bed", tone: "violet", eyebrow: "PRIMARY HOTELS", title: "Мекка и Медина", text: "Отели уже привязаны к категории пакета и собираются в одну поездку." },
  { icon: "car", tone: "mint", eyebrow: "PRIVATE ROUTE", title: "Трансфер под Вас", text: "Malibu, Carnival или GMC Yukon. Haramain добавляется по маршруту." },
  { icon: "message", tone: "pink", eyebrow: "IUMRAH CARE", title: "Контекст поездки всегда рядом", text: "После бронирования Care видит именно Ваш пакет, даты и маршрут." },
];

export default function HomePage() {
  return (
    <AppShell>
      <div className="web-home">
        <section className="web-hero page-width">
          <div className="web-hero-copy">
            <div className="web-badge"><span className="web-badge-dot" /> Private Umrah · born in Makkah</div>
            <h1>Ваша Умра.<br /><span>В одном месте.</span></h1>
            <p>Соберите индивидуальную Умру за несколько минут. Прямые рейсы, отели, приватный трансфер и iumrah Care — в одном прозрачном пакете.</p>
            <div className="web-hero-actions">
              <Link href="/generator" className="web-primary-button">Собрать свою Умру <Symbol name="chevron" size={16} /></Link>
              <a href="#how-it-works" className="web-secondary-button">Как это работает</a>
            </div>
            <div className="web-trust-row">
              <span><Symbol name="shield" size={15} /> Серверная цена пакета</span>
              <span><Symbol name="heart" size={15} /> Поддержка во время поездки</span>
            </div>
          </div>

          <div className="web-hero-stage" aria-label="Предпросмотр iumrah">
            <div className="web-ambient web-ambient-one" />
            <div className="web-ambient web-ambient-two" />
            <div className="web-orbit-icon orbit-a"><Symbol name="airplane" size={25} /></div>
            <div className="web-orbit-icon orbit-b"><Symbol name="bed" size={24} /></div>
            <div className="web-orbit-icon orbit-c"><Symbol name="car" size={23} /></div>
            <div className="web-orbit-icon orbit-d"><Symbol name="map" size={23} /></div>
            <div className="web-device">
              <div className="web-device-top"><span>9:41</span><i /><span className="web-device-status">●●●</span></div>
              <div className="web-trip-cover">
                <Image src="/iumrah/makkah-background.jpg" alt="Makkah" fill priority sizes="360px" className="web-trip-cover-image" />
                <div className="web-trip-cover-overlay" />
                <div className="web-trip-cover-copy"><small>YOUR PRIVATE UMRAH</small><strong>Мекка & Медина</strong><span>8 дней · 2 паломника</span></div>
              </div>
              <div className="web-device-calendar">
                <div><small>SEP</small><b>15</b></div><div><small>TUE</small><b>16</b></div><div className="is-current"><small>WED</small><b>17</b></div><div><small>THU</small><b>18</b></div><div><small>FRI</small><b>19</b></div>
              </div>
              <div className="web-itinerary">
                <div className="web-itinerary-date">СР, 17 СЕНТЯБРЯ</div>
                <div className="web-itinerary-row"><span className="web-itinerary-icon tone-sky"><Symbol name="airplane" size={18} /></span><div><small>Прямой рейс</small><strong>Ташкент → Медина</strong><em>Centrum Air · 05:40</em></div><b>MED</b></div>
                <div className="web-itinerary-line" />
                <div className="web-itinerary-row"><span className="web-itinerary-icon tone-violet"><Symbol name="bed" size={18} /></span><div><small>Заселение</small><strong>Primary Hotel Medina</strong><em>4 ночи · завтрак</em></div><b>14:00</b></div>
                <div className="web-itinerary-line" />
                <div className="web-itinerary-row"><span className="web-itinerary-icon tone-mint"><Symbol name="car" size={18} /></span><div><small>Приватный трансфер</small><strong>Аэропорт → отель</strong><em>Встреча включена</em></div><b>15:10</b></div>
              </div>
              <div className="web-device-homebar" />
            </div>
          </div>
        </section>

        <section className="web-activity-strip page-width" aria-label="Сервисы iumrah">
          <div className="web-activity-icons">
            {activityIcons.map((item) => <span key={item.label} className={`web-activity-icon tone-${item.tone}`} title={item.label}><Symbol name={item.icon} size={28} /></span>)}
          </div>
          <h2>Вся поездка.<br />В одном пакете.</h2>
          <p>Больше не нужно собирать Умру из WhatsApp, заметок и десятка отдельных бронирований.</p>
        </section>

        <section className="web-builder page-width" id="how-it-works">
          <div className="web-section-heading">
            <span>IUMRAH CONFIGURATOR</span>
            <h2>Вы выбираете.<br /><em>iumrah собирает.</em></h2>
            <p>Начните с города вылета и опубликованных дат. Затем выберите уровень проживания и маршрут.</p>
          </div>
          <div className="web-builder-board">
            <div className="web-builder-toolbar">
              <div><span className="web-builder-logo"><Symbol name="sparkles" size={17} /></span><div><small>PRIVATE UMRAH</small><strong>Новый пакет</strong></div></div>
              <span className="web-live-pill"><i /> LIVE</span>
            </div>
            <div className="web-builder-grid">
              <article className="web-builder-card is-large">
                <span className="web-builder-card-icon tone-sky"><Symbol name="airplane" size={19} /></span>
                <small>РЕЙСЫ</small><h3>Ташкент → Медина</h3><p>Прямой опубликованный рейс</p>
                <div className="web-route-rail"><b>TAS</b><i /><span><Symbol name="airplane" size={15} /></span><i /><b>MED</b></div>
              </article>
              <article className="web-builder-card">
                <span className="web-builder-card-icon tone-violet"><Symbol name="bed" size={19} /></span>
                <small>ПРОЖИВАНИЕ</small><h3>Comfort</h3><p>4★ · завтрак включён</p>
              </article>
              <article className="web-builder-card">
                <span className="web-builder-card-icon tone-mint"><Symbol name="person" size={19} /></span>
                <small>ПАЛОМНИКИ</small><h3>2 взрослых</h3><p>Приватная поездка</p>
              </article>
            </div>
            <div className="web-package-result">
              <div><small>ГОТОВЫЙ ПАКЕТ</small><strong>Всё собрано вместе.</strong><span>Рейс · отели · трансфер · Care</span></div>
              <Link href="/generator">Открыть конфигуратор <Symbol name="chevron" size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="web-services page-width">
          <div className="web-section-heading compact"><span>EVERY DETAIL</span><h2>Всё, что важно<br />во время Умры.</h2></div>
          <div className="web-service-grid">
            {services.map((item) => (
              <article className="web-service-card" key={item.title}>
                <span className={`web-service-icon tone-${item.tone}`}><Symbol name={item.icon} size={22} /></span>
                <small>{item.eyebrow}</small><h3>{item.title}</h3><p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="web-journey page-width">
          <div className="web-journey-visual">
            <Image src="/iumrah/hotels-showcase.jpeg" alt="Hotel in Makkah" fill sizes="(max-width: 900px) 100vw, 55vw" className="web-journey-image" />
            <div className="web-journey-shade" />
            <div className="web-journey-floating-card card-top"><span className="tone-violet"><Symbol name="bed" size={18} /></span><div><small>МЕККА</small><strong>Primary Hotel</strong><em>Выбран для Вашего пакета</em></div></div>
            <div className="web-journey-floating-card card-bottom"><span className="tone-mint"><Symbol name="car" size={18} /></span><div><small>МАРШРУТ</small><strong>Private Transfer</strong><em>Поездка уже связана</em></div></div>
          </div>
          <div className="web-journey-copy">
            <span>ONE JOURNEY</span><h2>Не набор услуг.<br /><em>Одна поездка.</em></h2>
            <p>Каждая часть пакета знает о другой: даты рейса, ночи в отелях, межгородской маршрут и поддержка собираются в единую логику поездки.</p>
            <div className="web-journey-points">
              <div><span><Symbol name="calendar" size={17} /></span><p><strong>Один таймлайн</strong><small>Все даты и перемещения в правильном порядке.</small></p></div>
              <div><span><Symbol name="shield" size={17} /></span><p><strong>Одна цена пакета</strong><small>Финальная стоимость проверяется сервером.</small></p></div>
              <div><span><Symbol name="message" size={17} /></span><p><strong>Один Care</strong><small>Поддержка понимает контекст Вашей поездки.</small></p></div>
            </div>
          </div>
        </section>

        <section className="web-care page-width">
          <div className="web-care-copy">
            <span className="web-care-orb"><Symbol name="heart" size={25} /></span>
            <small>IUMRAH CARE</small><h2>Поддержка,<br />которая уже знает Ваш маршрут.</h2>
            <p>Не нужно каждый раз объяснять, какой у Вас отель или когда трансфер. После бронирования Care работает в контексте именно Вашей поездки.</p>
            <Link href="/support" className="web-dark-link">Открыть iumrah Care <Symbol name="chevron" size={15} /></Link>
          </div>
          <div className="web-care-chat">
            <div className="web-chat-top"><div><span className="web-care-avatar"><Symbol name="heart" size={18} /></span><p><strong>iumrah Care</strong><small><i /> Online</small></p></div><span>•••</span></div>
            <div className="web-chat-day">Сегодня</div>
            <div className="web-chat-message care"><span>Assalamu alaikum.</span><p>Ваш трансфер в Медине подтверждён. Водитель увидит данные рейса и будет ждать в зоне прибытия.</p><small>18:42</small></div>
            <div className="web-chat-message user"><p>Спасибо. Отель тоже уже видит бронирование?</p><small>18:44</small></div>
            <div className="web-chat-composer"><span>Сообщение</span><b><Symbol name="chevron" size={15} /></b></div>
          </div>
        </section>

        <section className="web-trust page-width">
          <div className="web-trust-card">
            <span className="web-trust-icon"><Symbol name="shield" size={26} /></span>
            <div><small>DESIGNED FOR INDEPENDENT UMRAH</small><h2>Прозрачность вместо посредников.</h2><p>iumrah создаёт инфраструктуру для индивидуальной Умры: понятный пакет, проверяемая цена и связанный маршрут — без необходимости собирать всё вручную.</p></div>
            <div className="web-trust-stats"><span><strong>1</strong><small>пакет</small></span><span><strong>1</strong><small>маршрут</small></span><span><strong>24/7</strong><small>Care</small></span></div>
          </div>
        </section>

        <section className="web-final-cta page-width">
          <div className="web-final-glow" />
          <span className="web-final-symbol"><Symbol name="sparkles" size={24} /></span>
          <small>YOUR UMRAH STARTS HERE</small>
          <h2>Соберите свою Умру.<br />Остальное свяжет iumrah.</h2>
          <p>Начните с опубликованных прямых рейсов и получите персональный пакет.</p>
          <Link href="/generator" className="web-primary-button is-light">Начать конфигуратор <Symbol name="chevron" size={16} /></Link>
        </section>

        <footer className="web-footer page-width">
          <div><Image src="/iumrah-logo-wide.png" alt="iumrah" width={115} height={29} /><p>Private Umrah platform.</p></div>
          <nav><Link href="/generator">Configurator</Link><Link href="/booking">Booking</Link><Link href="/support">Care</Link></nav>
          <span>Born in Makkah · Built for the Guests of Allah</span>
        </footer>
      </div>
    </AppShell>
  );
}
