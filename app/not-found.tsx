"use client";

import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import type { SiteLocale } from "@/lib/site-i18n";
import { AppShell } from "@/components/app/AppShell";
import { ButtonLink, PageContainer, PageHeader, Section } from "@/components/ui";

const NOT_FOUND: Record<SiteLocale, [string, string, string]> = {
  "ru": [
    "Страница не найдена.",
    "Ссылка устарела или страница была перемещена. Вернитесь на главную и продолжите оттуда.",
    "На главную"
  ],
  "en": [
    "Page not found.",
    "This link may be outdated or the page has moved. Return to the homepage to continue.",
    "Go home"
  ],
  "uz": [
    "Sahifa topilmadi.",
    "Havola eskirgan yoki sahifa ko‘chirilgan. Davom etish uchun bosh sahifaga qayting.",
    "Bosh sahifaga"
  ],
  "uz-Cyrl": [
    "Саҳифа топилмади.",
    "Ҳавола эскирган ёки саҳифа кўчирилган. Давом этиш учун бош саҳифага қайтинг.",
    "Бош саҳифага"
  ],
  "tr": [
    "Sayfa bulunamadı.",
    "Bağlantı güncel olmayabilir veya sayfa taşınmış olabilir. Devam etmek için ana sayfaya dönün.",
    "Ana sayfa"
  ],
  "id": [
    "Halaman tidak ditemukan.",
    "Tautan mungkin sudah kedaluwarsa atau halaman telah dipindahkan. Kembali ke beranda untuk melanjutkan.",
    "Ke beranda"
  ],
  "ms": [
    "Halaman tidak ditemui.",
    "Pautan mungkin sudah lapuk atau halaman telah dipindahkan. Kembali ke laman utama untuk meneruskan.",
    "Ke laman utama"
  ]
};

export default function NotFound() {
  const { locale } = useSiteLocale();
  const [title, description, home] = NOT_FOUND[locale];
  return (
    <AppShell>
      <PageContainer size="reading">
        <Section>
          <PageHeader
            align="center"
            kicker="404"
            title={title}
            description={description}
            actions={<ButtonLink href="/">{home}</ButtonLink>}
          />
        </Section>
      </PageContainer>
    </AppShell>
  );
}
