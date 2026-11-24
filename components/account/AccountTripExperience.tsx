"use client";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { guestCopy } from "@/lib/guest-booking-copy";
import { TripActions } from "@/components/booking/TripActions";
import styles from "./AccountExperience.module.css";
export function AccountTripExperience({ id }: { id: string }) {
  const { locale } = useSiteLocale();
  return <main className={styles.page}><div className={styles.tripSection}><Link className={styles.manageTrip} href="/account">← {guestCopy(locale)[10]}</Link><TripActions key={id} id={id} accountAccess showSummary /></div></main>;
}
