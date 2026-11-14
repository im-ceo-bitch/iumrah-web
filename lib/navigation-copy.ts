import type { SiteLocale } from "./site-i18n";

// Shared labels for the public navigation and footer. Route paths are unchanged.
const COPY = {
  ru: { build: "Собрать умру", configurator: "Конфигуратор пакета", support: "Поддержка", help: "Центр помощи и вопросы", language: "Язык", copyright: "Все права защищены." },
  en: { build: "Build Umrah", configurator: "Package configurator", support: "Support", help: "Help & FAQs", language: "Language", copyright: "All rights reserved." },
  uz: { build: "Umra tuzish", configurator: "Paket konfiguratori", support: "Yordam", help: "Yordam markazi va savollar", language: "Til", copyright: "Barcha huquqlar himoyalangan." },
  "uz-Cyrl": { build: "Умра тузиш", configurator: "Пакет конфигуратори", support: "Ёрдам", help: "Ёрдам маркази ва саволлар", language: "Тил", copyright: "Барча ҳуқуқлар ҳимояланган." },
  tr: { build: "Umre oluştur", configurator: "Paket oluşturucu", support: "Destek", help: "Yardım ve sık sorulan sorular", language: "Dil", copyright: "Tüm hakları saklıdır." },
  id: { build: "Rancang Umrah", configurator: "Konfigurator paket", support: "Bantuan", help: "Pusat bantuan dan FAQ", language: "Bahasa", copyright: "Hak cipta dilindungi." },
  ms: { build: "Bina Umrah", configurator: "Konfigurator pakej", support: "Bantuan", help: "Pusat bantuan dan soalan lazim", language: "Bahasa", copyright: "Hak cipta terpelihara." },
} satisfies Record<SiteLocale, Record<string, string>>;

export function navigationCopy(locale: SiteLocale) {
  return COPY[locale];
}
