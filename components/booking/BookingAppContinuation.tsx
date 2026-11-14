"use client";
import Image from "next/image";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { localizeGeneratorText } from "@/lib/generator-i18n";
import { Symbol } from "@/components/design/Symbol";
import styles from "@/components/generator/FinalPackageStep.module.css";
const APP_STORE_URL = "https://apps.apple.com/uz/app/iumrah-%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D1%83%D0%BC%D1%80%D0%B0/id6759577859?l=ru";
export function BookingAppContinuation({reference}: {reference: string}) {
  const {locale}=useSiteLocale();
  const comingSoon = { ru: "Скоро", en: "Coming soon", uz: "Tez kunda", "uz-Cyrl": "Тез кунда", tr: "Yakında", id: "Segera hadir", ms: "Akan datang" }[locale];
  return <section className={styles.mobileContinueCard}>
      <div className={styles.mobileContinueHead}>
        <Image src="/iumrah/booking-app-icon.png" alt="iumrah" width={132} height={132} className={styles.mobileAppIcon} priority />
        <div><span>{localizeGeneratorText("ПРОДОЛЖИТЬ В ПРИЛОЖЕНИИ", locale)}</span><h2>{localizeGeneratorText("Вся поездка — всегда с вами", locale)}</h2><p>{localizeGeneratorText("В приложении удобнее получать обновления и хранить всё, что относится к вашей Umrah.", locale)}</p></div>
      </div>
      <div className={styles.mobileBenefits}>
        <span><Symbol name="message" size={17} /> {localizeGeneratorText(" Статусы бронирования и уведомления", locale)}</span>
        <span><Symbol name="airplane" size={17} /> {localizeGeneratorText(" Изменения и статусы авиарейсов", locale)}</span>
        <span><Symbol name="documentText" size={17} /> {localizeGeneratorText(" Документы и номера подтверждений", locale)}</span>
        <span><Symbol name="person" size={17} /> {localizeGeneratorText(" Активация iumrah ID и единого аккаунта", locale)}</span>
      </div>
      <div className={styles.mobileSteps}>
        <span><b>1</b><em>{localizeGeneratorText("Установите iumrah", locale)}</em></span>
        <span><b>2</b><em>{localizeGeneratorText("Выберите «У меня есть бронирование»", locale)}</em></span>
        <span><b>3</b><em>{localizeGeneratorText("Вставьте номер ", locale)}{localizeGeneratorText(reference, locale)}</em></span>
      </div>
      <div className={styles.storeActions}>
        <a href={APP_STORE_URL} target="_blank" rel="noreferrer" className={styles.appStoreButton}><Symbol name="apple" size={26} /><span><small>{localizeGeneratorText("Загрузить в", locale)}</small><strong>App Store</strong></span></a>
        <button type="button" className={styles.googlePlayButton} disabled><Symbol name="arrowRight" size={18} /><span><small>Google Play</small><strong>{comingSoon}</strong></span></button>
      </div>
    </section>;
}
