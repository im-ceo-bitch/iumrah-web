"use client";

import type { SiteLocale } from "@/lib/site-i18n";
import { TelegramConsentControl } from "./TelegramConsentControl";

type Props = {
  bookingId: string;
  bookingToken: string;
  locale: SiteLocale;
  bookingLabel?: string | null;
  compact?: boolean;
  disabled?: boolean;
  showDetailsLink?: boolean;
};

/** Existing booking connection now uses official Telegram Login consent, never /start. */
export function TelegramConnectCard({ bookingId, bookingToken, locale, bookingLabel, compact = false, disabled = false }: Props) {
  if (disabled) return null;
  return <div style={{ maxWidth: 680, margin: "0 auto" }}>
    {bookingLabel ? <p style={{ marginBottom: 12, fontWeight: 750 }}>iumrah · {bookingLabel}</p> : null}
    <TelegramConsentControl locale={locale} bookingId={bookingId} bookingToken={bookingToken} compact={compact} />
  </div>;
}
