"use client";

import { useMemo, useState } from "react";
import type { Language, PackageCustomization, PackageServiceId } from "@/lib/domain";

const PENDING_KEY = "iumrah.booking.pending.v1";
const STORAGE_KEY = "iumrah.booking.v1";
const STORAGE_KEY_V2 = "iumrah.booking.v2";
const STORAGE_EVENT = "iumrah-booking-storage";

export type CheckoutDraft = {
  id: string;
  status: string;
  createdAt: string;
  planId: string;
  totalUsd: number;
  perPilgrimUsd: number;
  input: {
    startDate: string;
    endDate: string;
    from: string;
    originCode?: string;
    arrivalAirportCode?: "JED" | "MED";
    cabinClass?: "economy" | "business";
    preferredPlan?: string;
    stayPreference?: string;
    flexibleDays?: number;
    hotelPreference?: string;
    includeMadinah?: boolean;
    makkahNights?: number;
    madinahNights?: number;
    travelers: { adults: number; children: number; infants: number; rooms: number };
  };
  route: { originCode: string; outboundDestination: "JED" | "MED"; returnOrigin: "JED" | "MED" };
  stay: {
    totalDays: number;
    totalNights: number;
    makkahCheckIn: string;
    makkahCheckOut: string;
    makkahNights: number;
    madinahCheckIn: string | null;
    madinahCheckOut: string | null;
    madinahNights: number;
  };
  selection?: { flightId: string; makkahHotelId: string; madinahHotelId: string | null };
  customization: PackageCustomization;
  includedServices: PackageServiceId[];
  hotelNames: { makkah: string; madinah: string };
  flight: string;
  selectionDetails?: unknown;
};

type TravelerKind = "adult" | "child" | "infant";
type TravelerForm = {
  kind: TravelerKind;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: "male" | "female" | "";
  birthDate: string;
  placeOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  passportIssuingCountry: string;
};

type ContactForm = {
  email: string;
  phone: string;
  whatsapp: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelation: string;
  notes: string;
};

const labels = {
  ru: {
    eyebrow: "ДАННЫЕ ДЛЯ ОФОРМЛЕНИЯ",
    title: "Кто едет в эту Умру?",
    subtitle: "Заполните данные точно как в паспорте. После отправки iumrah проверит наличие рейса, отелей и остальных компонентов — оплаты на этом этапе нет.",
    trip: "ВАША ПОЕЗДКА",
    contactTitle: "Контакт для бронирования",
    contactSub: "На этот номер и email мы будем отправлять важные обновления по заявке.",
    traveler: "Паломник",
    adult: "Взрослый", child: "Ребёнок", infant: "Младенец",
    passportNote: "Имя и фамилию укажите латиницей точно как в загранпаспорте.",
    firstName: "Имя", middleName: "Отчество / второе имя", lastName: "Фамилия",
    gender: "Пол", male: "Мужской", female: "Женский", birthDate: "Дата рождения", placeOfBirth: "Место рождения",
    nationality: "Гражданство", residence: "Страна проживания",
    passport: "Номер паспорта", passportCountry: "Кем / какой страной выдан",
    issueDate: "Дата выдачи", expiryDate: "Действителен до",
    passportFile: "Фото или скан паспорта", passportFileSub: "Страница с фотографией · JPG, PNG, WEBP или PDF · до 6 МБ",
    chooseFile: "Прикрепить паспорт", replaceFile: "Заменить файл",
    email: "Email", phone: "Телефон", whatsapp: "WhatsApp", emergencyName: "Экстренный контакт",
    emergencyPhone: "Телефон экстренного контакта", emergencyRelation: "Кем приходится", notes: "Комментарий к поездке",
    optional: "необязательно", accuracy: "Подтверждаю, что данные соответствуют паспорту.",
    consent: "Разрешаю использовать эти данные и документы только для оформления и сопровождения моей поездки.",
    validity: "Для поездки в Саудовскую Аравию паспорт должен оставаться действительным минимум 6 месяцев с даты въезда.",
    submit: "Отправить на подтверждение", submitting: "Сохраняем данные…", noPay: "Сейчас без оплаты",
    errorRequired: "Проверьте обязательные поля и прикрепите паспорт каждого паломника.",
    errorExpiry: "У одного из паспортов срок действия меньше 6 месяцев от даты начала поездки.",
    errorUpload: "Не удалось сохранить заявку или документы. Попробуйте ещё раз.",
    fileTooLarge: "Файл больше 6 МБ.", invalidFile: "Используйте JPG, PNG, WEBP или PDF.",
  },
  uz: {
    eyebrow: "RASMIYLASHTIRISH MA’LUMOTLARI", title: "Bu Umraga kim boradi?",
    subtitle: "Ma’lumotlarni pasportdagidek aniq kiriting. Yuborgandan keyin iumrah parvoz, mehmonxona va qolgan qismlarning mavjudligini tekshiradi — bu bosqichda to‘lov yo‘q.",
    trip: "SAFARINGIZ", contactTitle: "Bron uchun aloqa", contactSub: "Muhim yangilanishlarni shu telefon va emailga yuboramiz.",
    traveler: "Ziyoratchi", adult: "Katta", child: "Bola", infant: "Chaqaloq", passportNote: "Ism va familiyani xorijiy pasportdagidek lotin yozuvida kiriting.",
    firstName: "Ism", middleName: "Otasining ismi / ikkinchi ism", lastName: "Familiya", gender: "Jins", male: "Erkak", female: "Ayol", birthDate: "Tug‘ilgan sana", placeOfBirth: "Tug‘ilgan joy",
    nationality: "Fuqarolik", residence: "Yashash davlati", passport: "Pasport raqami", passportCountry: "Pasport bergan davlat", issueDate: "Berilgan sana", expiryDate: "Amal qilish muddati",
    passportFile: "Pasport rasmi yoki skani", passportFileSub: "Rasmli sahifa · JPG, PNG, WEBP yoki PDF · 6 MB gacha", chooseFile: "Pasportni biriktirish", replaceFile: "Faylni almashtirish",
    email: "Email", phone: "Telefon", whatsapp: "WhatsApp", emergencyName: "Favqulodda aloqa", emergencyPhone: "Favqulodda aloqa telefoni", emergencyRelation: "Qarindoshligi", notes: "Safar bo‘yicha izoh", optional: "ixtiyoriy",
    accuracy: "Ma’lumotlar pasportga mosligini tasdiqlayman.", consent: "Ushbu ma’lumot va hujjatlardan faqat safarni rasmiylashtirish va kuzatish uchun foydalanishga roziman.",
    validity: "Saudiya Arabistoniga kirishda pasport kamida yana 6 oy amal qilishi kerak.", submit: "Tasdiqlashga yuborish", submitting: "Ma’lumotlar saqlanmoqda…", noPay: "Hozir to‘lov yo‘q",
    errorRequired: "Majburiy maydonlarni tekshiring va har bir ziyoratchining pasportini biriktiring.", errorExpiry: "Pasportlardan birining amal qilish muddati safar boshlanishidan 6 oydan kam.", errorUpload: "Ariza yoki hujjatlarni saqlab bo‘lmadi. Qayta urinib ko‘ring.", fileTooLarge: "Fayl 6 MB dan katta.", invalidFile: "JPG, PNG, WEBP yoki PDF ishlating.",
  },
  "uz-cyrl": {
    eyebrow: "РАСМИЙЛАШТИРИШ МАЪЛУМОТЛАРИ", title: "Бу Умрага ким боради?",
    subtitle: "Маълумотларни паспортдагидек аниқ киритинг. Юборгандан кейин iumrah парвоз, меҳмонхона ва қолган қисмларнинг мавжудлигини текширади — бу босқичда тўлов йўқ.",
    trip: "САФАРИНГИЗ", contactTitle: "Брон учун алоқа", contactSub: "Муҳим янгиланишларни шу телефон ва emailга юборамиз.",
    traveler: "Зиёратчи", adult: "Катта", child: "Бола", infant: "Чақалоқ", passportNote: "Исм ва фамилияни хорижий паспортдагидек лотин ёзувида киритинг.",
    firstName: "Исм", middleName: "Отасининг исми / иккинчи исм", lastName: "Фамилия", gender: "Жинс", male: "Эркак", female: "Аёл", birthDate: "Туғилган сана", placeOfBirth: "Туғилган жой",
    nationality: "Фуқаролик", residence: "Яшаш давлати", passport: "Паспорт рақами", passportCountry: "Паспорт берган давлат", issueDate: "Берилган сана", expiryDate: "Амал қилиш муддати",
    passportFile: "Паспорт расми ёки скани", passportFileSub: "Расмли саҳифа · JPG, PNG, WEBP ёки PDF · 6 MB гача", chooseFile: "Паспортни бириктириш", replaceFile: "Файлни алмаштириш",
    email: "Email", phone: "Телефон", whatsapp: "WhatsApp", emergencyName: "Фавқулодда алоқа", emergencyPhone: "Фавқулодда алоқа телефони", emergencyRelation: "Қариндошлиги", notes: "Сафар бўйича изоҳ", optional: "ихтиёрий",
    accuracy: "Маълумотлар паспортга мослигини тасдиқлайман.", consent: "Ушбу маълумот ва ҳужжатлардан фақат сафарни расмийлаштириш ва кузатиш учун фойдаланишга розиман.",
    validity: "Саудия Арабистонига киришда паспорт камида яна 6 ой амал қилиши керак.", submit: "Тасдиқлашга юбориш", submitting: "Маълумотлар сақланмоқда…", noPay: "Ҳозир тўлов йўқ",
    errorRequired: "Мажбурий майдонларни текширинг ва ҳар бир зиёратчининг паспортини бириктиринг.", errorExpiry: "Паспортлардан бирининг амал қилиш муддати сафар бошланишидан 6 ойдан кам.", errorUpload: "Ариза ёки ҳужжатларни сақлаб бўлмади. Қайта уриниб кўринг.", fileTooLarge: "Файл 6 MB дан катта.", invalidFile: "JPG, PNG, WEBP ёки PDF ишлатинг.",
  },
  en: {
    eyebrow: "BOOKING DETAILS", title: "Who is travelling?", subtitle: "Enter each traveller exactly as shown in the passport. After submission, iumrah checks flight, hotel and service availability — no payment is taken at this stage.",
    trip: "YOUR JOURNEY", contactTitle: "Booking contact", contactSub: "Important booking updates will be sent to this phone number and email.", traveler: "Traveller", adult: "Adult", child: "Child", infant: "Infant", passportNote: "Enter first and last names in Latin characters exactly as in the passport.",
    firstName: "First name", middleName: "Middle name", lastName: "Last name", gender: "Gender", male: "Male", female: "Female", birthDate: "Date of birth", placeOfBirth: "Place of birth", nationality: "Nationality", residence: "Country of residence", passport: "Passport number", passportCountry: "Issuing country", issueDate: "Issue date", expiryDate: "Expiry date",
    passportFile: "Passport photo or scan", passportFileSub: "Photo page · JPG, PNG, WEBP or PDF · up to 6 MB", chooseFile: "Attach passport", replaceFile: "Replace file", email: "Email", phone: "Phone", whatsapp: "WhatsApp", emergencyName: "Emergency contact", emergencyPhone: "Emergency phone", emergencyRelation: "Relationship", notes: "Trip note", optional: "optional",
    accuracy: "I confirm these details match the passport.", consent: "I allow these details and documents to be used only to arrange and support this journey.", validity: "For entry to Saudi Arabia, the passport should have at least 6 months validity remaining from the entry date.", submit: "Send for confirmation", submitting: "Saving details…", noPay: "No payment now", errorRequired: "Check the required fields and attach a passport for every traveller.", errorExpiry: "One passport has less than 6 months validity from the trip start date.", errorUpload: "We could not save the booking or documents. Please try again.", fileTooLarge: "The file is larger than 6 MB.", invalidFile: "Use JPG, PNG, WEBP or PDF.",
  },
} as const;

function kindList(draft: CheckoutDraft): TravelerKind[] {
  return [
    ...Array.from({ length: draft.input.travelers.adults }, () => "adult" as const),
    ...Array.from({ length: draft.input.travelers.children }, () => "child" as const),
    ...Array.from({ length: draft.input.travelers.infants }, () => "infant" as const),
  ];
}

function emptyTraveler(kind: TravelerKind): TravelerForm {
  return { kind, firstName: "", middleName: "", lastName: "", gender: "", birthDate: "", placeOfBirth: "", nationality: "", countryOfResidence: "", passportNumber: "", passportIssueDate: "", passportExpiryDate: "", passportIssuingCountry: "" };
}

function sixMonthsAfter(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCMonth(date.getUTCMonth() + 6);
  return date.toISOString().slice(0, 10);
}

function fileSize(value: number) {
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

export function BookingTravelerForm({ lang, draft }: { lang: Language; draft: CheckoutDraft }) {
  const t = labels[lang];
  const kinds = useMemo(() => kindList(draft), [draft]);
  const [travelers, setTravelers] = useState<TravelerForm[]>(() => kinds.map(emptyTraveler));
  const [files, setFiles] = useState<(File | null)[]>(() => kinds.map(() => null));
  const [contact, setContact] = useState<ContactForm>({ email: "", phone: "", whatsapp: "", emergencyName: "", emergencyPhone: "", emergencyRelation: "", notes: "" });
  const [accuracy, setAccuracy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const minExpiry = sixMonthsAfter(draft.input.startDate);
  const count = kinds.length;

  function updateTraveler(index: number, key: keyof TravelerForm, value: string) {
    setTravelers((current) => current.map((traveler, itemIndex) => itemIndex === index ? { ...traveler, [key]: value } : traveler));
  }

  function choosePassport(index: number, file: File | null) {
    if (!file) return;
    const allowed = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
    if (!allowed.has(file.type)) { setError(t.invalidFile); return; }
    if (file.size > 6 * 1024 * 1024) { setError(t.fileTooLarge); return; }
    setError("");
    setFiles((current) => current.map((value, itemIndex) => itemIndex === index ? file : value));
  }

  function valid() {
    if (!contact.email.trim() || !contact.phone.trim() || !contact.emergencyName.trim() || !contact.emergencyPhone.trim() || !accuracy || !consent) return false;
    if (!/^\S+@\S+\.\S+$/.test(contact.email.trim())) return false;
    return travelers.every((traveler, index) =>
      traveler.firstName.trim() && traveler.lastName.trim() && traveler.gender && traveler.birthDate && traveler.placeOfBirth.trim() && traveler.nationality.trim() && traveler.countryOfResidence.trim() && traveler.passportNumber.trim() && traveler.passportIssueDate && traveler.passportExpiryDate && traveler.passportIssuingCountry.trim() && files[index]
    );
  }

  async function submit() {
    if (submitting) return;
    if (!valid()) { setError(t.errorRequired); return; }
    if (minExpiry && travelers.some((traveler) => traveler.passportExpiryDate < minExpiry)) { setError(t.errorExpiry); return; }

    setSubmitting(true); setError("");
    try {
      const travelerDetails = {
        contact: {
          email: contact.email.trim(), phone: contact.phone.trim(), whatsapp: contact.whatsapp.trim(),
          emergencyName: contact.emergencyName.trim(), emergencyPhone: contact.emergencyPhone.trim(), emergencyRelation: contact.emergencyRelation.trim(), notes: contact.notes.trim(),
        },
        travelers: travelers.map((traveler, index) => ({
          index, kind: traveler.kind, firstName: traveler.firstName.trim(), middleName: traveler.middleName.trim(), lastName: traveler.lastName.trim(), gender: traveler.gender,
          birthDate: traveler.birthDate, placeOfBirth: traveler.placeOfBirth.trim(), nationality: traveler.nationality.trim(), countryOfResidence: traveler.countryOfResidence.trim(), passportNumber: traveler.passportNumber.trim().toUpperCase().replace(/\s+/g, ""),
          passportIssueDate: traveler.passportIssueDate, passportExpiryDate: traveler.passportExpiryDate, passportIssuingCountry: traveler.passportIssuingCountry.trim(),
        })),
        consentAt: new Date().toISOString(),
      };

      const payload = new FormData();
      payload.append("lang", lang);
      payload.append("booking", JSON.stringify({ ...draft, travelerDetails }));
      files.forEach((file, index) => { if (file) payload.append(`passport_${index}`, file, file.name); });

      const response = await fetch("/api/bookings", { method: "POST", body: payload });
      const data = await response.json() as { booking?: unknown; accessToken?: string };
      if (!response.ok || !data.booking || !data.accessToken) throw new Error("BOOKING_CREATE_FAILED");
      const booking = data.booking as { id?: string };
      if (!booking.id) throw new Error("BOOKING_ID_MISSING");

      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify({ id: booking.id, accessToken: data.accessToken, booking: data.booking }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.booking));
      localStorage.removeItem(PENDING_KEY);
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      setError(t.errorUpload);
      setSubmitting(false);
    }
  }

  return <main className="app-page booking-checkout-v14-page">
    <header className="booking-checkout-v14-intro">
      <p>{t.eyebrow}</p><h1>{t.title}</h1><span>{t.subtitle}</span>
    </header>

    <section className="booking-checkout-v14-trip">
      <small>{t.trip}</small>
      <div><strong>{draft.route.originCode} → {draft.route.outboundDestination}</strong><span>{draft.input.startDate} — {draft.input.endDate}</span></div>
      <div><strong>{count}</strong><span>{draft.input.hotelPreference ? `${draft.input.hotelPreference}★` : ""}</span></div>
    </section>

    <section className="booking-checkout-v14-section">
      <div className="booking-checkout-v14-section-head"><span>01</span><div><small>CONTACT</small><h2>{t.contactTitle}</h2><p>{t.contactSub}</p></div></div>
      <div className="booking-checkout-v14-fields two">
        <label><span>{t.email}</span><input type="email" autoComplete="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} /></label>
        <label><span>{t.phone}</span><input type="tel" autoComplete="tel" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} /></label>
        <label><span>{t.whatsapp} <em>{t.optional}</em></span><input type="tel" value={contact.whatsapp} onChange={(event) => setContact({ ...contact, whatsapp: event.target.value })} /></label>
        <label><span>{t.emergencyName}</span><input type="text" value={contact.emergencyName} onChange={(event) => setContact({ ...contact, emergencyName: event.target.value })} /></label>
        <label><span>{t.emergencyPhone}</span><input type="tel" value={contact.emergencyPhone} onChange={(event) => setContact({ ...contact, emergencyPhone: event.target.value })} /></label>
        <label><span>{t.emergencyRelation} <em>{t.optional}</em></span><input type="text" value={contact.emergencyRelation} onChange={(event) => setContact({ ...contact, emergencyRelation: event.target.value })} /></label>
      </div>
    </section>

    {travelers.map((traveler, index) => <section className="booking-checkout-v14-section traveler" key={`${traveler.kind}-${index}`}>
      <div className="booking-checkout-v14-section-head"><span>{String(index + 2).padStart(2, "0")}</span><div><small>{t.traveler.toUpperCase()} {index + 1}</small><h2>{t.traveler} {index + 1}</h2><p>{traveler.kind === "adult" ? t.adult : traveler.kind === "child" ? t.child : t.infant} · {t.passportNote}</p></div></div>
      <div className="booking-checkout-v14-fields three">
        <label><span>{t.lastName}</span><input type="text" autoCapitalize="characters" value={traveler.lastName} onChange={(event) => updateTraveler(index, "lastName", event.target.value)} /></label>
        <label><span>{t.firstName}</span><input type="text" autoCapitalize="characters" value={traveler.firstName} onChange={(event) => updateTraveler(index, "firstName", event.target.value)} /></label>
        <label><span>{t.middleName} <em>{t.optional}</em></span><input type="text" value={traveler.middleName} onChange={(event) => updateTraveler(index, "middleName", event.target.value)} /></label>
        <label><span>{t.birthDate}</span><input type="date" value={traveler.birthDate} onChange={(event) => updateTraveler(index, "birthDate", event.target.value)} /></label>
        <label><span>{t.placeOfBirth}</span><input type="text" value={traveler.placeOfBirth} onChange={(event) => updateTraveler(index, "placeOfBirth", event.target.value)} /></label>
        <label><span>{t.gender}</span><select value={traveler.gender} onChange={(event) => updateTraveler(index, "gender", event.target.value)}><option value="">—</option><option value="male">{t.male}</option><option value="female">{t.female}</option></select></label>
        <label><span>{t.nationality}</span><input type="text" value={traveler.nationality} onChange={(event) => updateTraveler(index, "nationality", event.target.value)} /></label>
        <label><span>{t.residence}</span><input type="text" value={traveler.countryOfResidence} onChange={(event) => updateTraveler(index, "countryOfResidence", event.target.value)} /></label>
        <label><span>{t.passport}</span><input type="text" autoCapitalize="characters" value={traveler.passportNumber} onChange={(event) => updateTraveler(index, "passportNumber", event.target.value)} /></label>
        <label><span>{t.passportCountry}</span><input type="text" value={traveler.passportIssuingCountry} onChange={(event) => updateTraveler(index, "passportIssuingCountry", event.target.value)} /></label>
        <label><span>{t.issueDate}</span><input type="date" value={traveler.passportIssueDate} onChange={(event) => updateTraveler(index, "passportIssueDate", event.target.value)} /></label>
        <label><span>{t.expiryDate}</span><input type="date" min={minExpiry} value={traveler.passportExpiryDate} onChange={(event) => updateTraveler(index, "passportExpiryDate", event.target.value)} /></label>
      </div>
      <div className="booking-checkout-v14-validity">{t.validity}</div>
      <label className={`booking-checkout-v14-upload${files[index] ? " attached" : ""}`}>
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => choosePassport(index, event.target.files?.[0] ?? null)} />
        <span><strong>{t.passportFile}</strong><small>{files[index] ? `${files[index]?.name} · ${fileSize(files[index]?.size ?? 0)}` : t.passportFileSub}</small></span>
        <b>{files[index] ? t.replaceFile : t.chooseFile}</b>
      </label>
    </section>)}

    <section className="booking-checkout-v14-section final">
      <div className="booking-checkout-v14-fields one"><label><span>{t.notes} <em>{t.optional}</em></span><textarea rows={4} value={contact.notes} onChange={(event) => setContact({ ...contact, notes: event.target.value })} /></label></div>
      <label className="booking-checkout-v14-check"><input type="checkbox" checked={accuracy} onChange={(event) => setAccuracy(event.target.checked)} /><span>{t.accuracy}</span></label>
      <label className="booking-checkout-v14-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>{t.consent}</span></label>
      {error ? <p className="booking-checkout-v14-error">{error}</p> : null}
      <button className="booking-checkout-v14-submit" type="button" onClick={() => void submit()} disabled={submitting}><span>{submitting ? t.submitting : t.submit}</span><small>{t.noPay}</small></button>
    </section>
  </main>;
}
