"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchCuratedRecommendations, quoteReadyForBooking, savePackageDraft, type PackageTier, type WebPackageDraft } from "@/lib/web-package";
import { assembleSmartPublished, assembleSmartDataPair, replaceSmartHotel, type SmartAssemblyPhase } from "@/lib/smart/assemble-ios-v7";
import { replaceSmartFlight, replaceSmartDataFlight, repriceSmartSelection, SMART_VEHICLE_CAPACITY, type SmartVehicle } from "@/lib/smart/transactional-edits";
import { planServerPublishedSmartFlights, type SmartFlightCandidate } from "@/lib/smart-plan";
import { IOS_SMART_DURATIONS, IOS_SMART_CHILD_AGES, smartTodayKey, IOS_SMART_MAX_TRAVELERS, fetchSmartPlan, smartPartyCounts, validSmartParty, validSmartPreferences, type SmartParty, type SmartPreferences, type SmartPlanResponse } from "@/lib/smart/ios-v7-contract";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { readSmartDraft, writeSmartDraft, clearSmartDraft } from "@/lib/smart/resume-draft";
import { Symbol } from "@/components/design/Symbol";
import styles from "./SmartConfigurator.module.css";
import { smartScreenCopy } from "@/lib/smart/ios-copy";
import { ConfiguratorAirportPicker } from "@/components/generator/ConfiguratorAirportPicker";
import { FinalPackageStep } from "@/components/generator/FinalPackageStep";

// The same sequence used by SmartConfiguratorFlow in the iOS source:
// welcome → origin → month → duration → route → firstCity → party → category → assembly.
type Step = "welcome" | "origin" | "month" | "duration" | "route" | "firstCity" | "party" | "category" | "assembly";
const STEPS: Step[] = ["welcome", "origin", "month", "duration", "route", "firstCity", "party", "category", "assembly"];
const origins = ["TAS", "SKD", "FEG", "NMA", "BHK", "UGC", "KSQ", "TMJ", "AZN"];
const cityNames:Record<string,string>={TAS:"Tashkent",SKD:"Samarkand",FEG:"Fergana",NMA:"Namangan",BHK:"Bukhara",UGC:"Urgench",KSQ:"Karshi",TMJ:"Termez",AZN:"Andijan"};
const tierOptions: PackageTier[] = ["economy", "standard", "comfort", "luxury"];
const getMonth = () => smartTodayKey().slice(0,7);
const langs = {
  ru: {title:"Smart Configurator",subtitle:"Умный подбор поездки по вашим условиям. Девять шагов, один проверенный расчёт.",welcome:"Организуем вашу индивидуальную Умру",welcomeBody:"Вы выбираете условия путешествия, а iumrah находит подтверждённые прямые рейсы. Отели, номера и итоговую стоимость вы проверите на следующем этапе.",origin:"Откуда вы вылетаете?",month:"В каком месяце хотите совершить Умру?",duration:"Сколько дней продлится поездка?",route:"Какие города вы хотите посетить?",firstCity:"В каком городе начать путешествие?",party:"Кто путешествует вместе с вами?",category:"Какой уровень размещения вам подходит?",assembly:"Ваши подходящие маршруты",back:"Назад",next:"Продолжить",start:"Начать подбор",search:"Найти варианты",loading:"Ищем опубликованные прямые рейсы…",empty:"Подтверждённых вариантов на эти условия пока нет. Измените месяц или маршрут.",error:"Не удалось проверить расписание. Повторите поиск.",select:"Выбрать и продолжить",reprice:"Окончательная цена будет рассчитана сервером после выбора отелей, номеров и услуг.",makkah:"Только Мекка",both:"Мекка и Медина",med:"Начать с Медины",jed:"Начать с Джидды",adults:"Взрослые",children:"Дети",infants:"Младенцы",rooms:"Номера",days:"дней",out:"Туда",return:"Обратно",all:"Показать другие маршруты",tiers:["Эконом","Стандарт","Комфорт","Люкс"],tierHints:["Практичные отели","Больше удобства","Повышенный комфорт","Премиальные отели"],step:"ШАГ",complete:"Подбор маршрута"},
  en: {title:"Smart Configurator",subtitle:"Build an individual Umrah in nine guided steps with one verified quote.",welcome:"Plan your personal Umrah",welcomeBody:"Choose what matters to your family. Iumrah matches published nonstop flights. You can then select hotels, rooms and services before a server-verified quote.",origin:"Where will you depart from?",month:"Which month works for you?",duration:"How long is your trip?",route:"Which cities do you want to visit?",firstCity:"Which city comes first?",party:"Who's travelling?",category:"Choose your hotel category",assembly:"Matching routes",back:"Back",next:"Continue",start:"Get started",search:"Find routes",loading:"Checking published nonstop flights…",empty:"No confirmed routes matched. Change your dates or route.",error:"Could not check the flight schedule. Please retry.",select:"Select and continue",reprice:"Your final price is calculated on the server after selecting hotels, rooms and services.",makkah:"Makkah only",both:"Makkah and Madinah",med:"Start in Madinah",jed:"Start in Jeddah",adults:"Adults",children:"Children",infants:"Infants",rooms:"Rooms",days:"days",out:"Outbound",return:"Return",all:"Other routes",tiers:["Economy","Standard","Comfort","Luxury"],tierHints:["Essential stays","Thoughtful comfort","More comfortable stays","Premium hotels"],step:"STEP",complete:"Flight assembly"},
  uz: {title:"Smart Configurator",subtitle:"To‘qqiz bosqichda shaxsiy Umra va yagona tasdiqlangan narx.",welcome:"Shaxsiy Umrangizni rejalashtiring",welcomeBody:"Shartlaringizni tanlang. Iumrah tasdiqlangan to‘g‘ridan-to‘g‘ri reyslarni izlaydi; mehmonxona va xizmatlar keyingi bosqichda tanlanadi.",origin:"Qayerdan uchasiz?",month:"Qaysi oyda?",duration:"Safaringiz necha kun davom etadi?",route:"Qaysi shaharlarga borasiz?",firstCity:"Safarni qayerdan boshlaysiz?",party:"Kimlar birga safar qiladi?",category:"Mehmonxona darajasini tanlang",assembly:"Mos yo‘nalishlar",back:"Orqaga",next:"Davom etish",start:"Boshlash",search:"Variantlarni topish",loading:"To‘g‘ridan-to‘g‘ri reyslar tekshirilmoqda…",empty:"Mos tasdiqlangan reys yo‘q. Oy yoki yo‘nalishni o‘zgartiring.",error:"Reyslarni tekshirib bo‘lmadi. Qayta urinib ko‘ring.",select:"Tanlash",reprice:"Yakuniy narx mehmonxona, xona va xizmat tanlangach serverda hisoblanadi.",makkah:"Faqat Makka",both:"Makka va Madina",med:"Madinadan boshlash",jed:"Jiddadan boshlash",adults:"Kattalar",children:"Bolalar",infants:"Chaqaloqlar",rooms:"Xonalar",days:"kun",out:"Borish",return:"Qaytish",all:"Boshqa yo‘nalishlar",tiers:["Ekonom","Standart","Komfort","Lyuks"],tierHints:["Asosiy xizmatlar","Qulay joylashuv","Yuqori qulaylik","Premium mehmonxonalar"],step:"BOSQICH",complete:"Yo‘nalishni tanlash"},
  "uz-Cyrl": {title:"Smart Configurator",subtitle:"Тўққиз босқичда шахсий Умра ва ягона тасдиқланган нарх.",welcome:"Шахсий Умрангизни режалаштиринг",welcomeBody:"Шартларни танланг. Iumrah тасдиқланган тўғридан-тўғри рейсларни излайди; меҳмонхона ва хизматлар кейинги босқичда танланади.",origin:"Қаердан учасиз?",month:"Қайси ойда?",duration:"Сафарингиз неча кун давом этади?",route:"Қайси шаҳарларга борасиз?",firstCity:"Сафарни қаердан бошлайсиз?",party:"Кимлар бирга сафар қилади?",category:"Меҳмонхона даражасини танланг",assembly:"Мос йўналишлар",back:"Орқага",next:"Давом этиш",start:"Бошлаш",search:"Вариантларни топиш",loading:"Тўғридан-тўғри рейслар текширилмоқда…",empty:"Мос тасдиқланган рейс йўқ. Ой ёки йўналишни ўзгартиринг.",error:"Рейсларни текшириб бўлмади. Қайта уриниб кўринг.",select:"Танлаш",reprice:"Якуний нарх меҳмонхона, хона ва хизмат танлангач серверда ҳисобланади.",makkah:"Фақат Макка",both:"Макка ва Мадина",med:"Мадинадан бошлаш",jed:"Жиддадан бошлаш",adults:"Катталар",children:"Болалар",infants:"Чақалоқлар",rooms:"Хоналар",days:"кун",out:"Бориш",return:"Қайтиш",all:"Бошқа йўналишлар",tiers:["Эконом","Стандарт","Комфорт","Люкс"],tierHints:["Асосий хизматлар","Қулай жойлашув","Юқори қулайлик","Премиум меҳмонхоналар"],step:"БОСҚИЧ",complete:"Йўналишни танлаш"},
} as const;
export function SmartConfigurator() {
  const { locale } = useSiteLocale();
  const t = langs[locale as keyof typeof langs] ?? langs.en;
  const router = useRouter();
  const [step, setStep] = useState<Step>("welcome");
  const [showReview,setShowReview]=useState(false);
  const [origin, setOrigin] = useState("TAS");
  const [month, setMonth] = useState(getMonth);
  const [duration, setDuration] = useState(7);
  const [scope, setScope] = useState<"makkah"|"both">("both");
  const [firstCity, setFirstCity] = useState<"MED"|"JED">("MED");
  const [tier, setTier] = useState<PackageTier>("standard");
  const [party, setParty] = useState<SmartParty>({adults:2,childAges:[]});
  const [results, setResults] = useState<SmartFlightCandidate[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "assembling" | "ready">("idle");
  const [assemblyPhase, setAssemblyPhase] = useState<SmartAssemblyPhase>("flights");
  const [assembled, setAssembled] = useState<WebPackageDraft|null>(null);
  const [planError, setPlanError] = useState("");
  const [replacementCity,setReplacementCity]=useState<"makkah"|"madinah"|null>(null);
  const [replacementError,setReplacementError]=useState("");
  const [replacementKind,setReplacementKind]=useState<"flights"|"transfer"|null>(null);
  const [flightEditOpen,setFlightEditOpen]=useState(false);
  const [transferEditOpen,setTransferEditOpen]=useState(false);
  const [dataAlternatives,setDataAlternatives]=useState<NonNullable<SmartPlanResponse["dataPairs"]>>([]);
  const [dataAlternativesLoading,setDataAlternativesLoading]=useState(false);
  const excludedHotels=useRef<Record<"makkah"|"madinah",string[]>>({makkah:[],madinah:[]});
  const requestRef = useRef<AbortController|null>(null);
  const [preferencesRestored, setPreferencesRestored] = useState(false);
  const leaveWithoutSaving = useRef(false);
  // A HomeSmartDraft restores preferences and the last unfinished step only.
  // The server quote and offer IDs are never restored from the local browser.
  useEffect(() => {
    let mounted = true;
    const timer = window.setTimeout(() => {
      if (!mounted) return;
      const saved = readSmartDraft(window.localStorage, smartTodayKey());
      if (saved) {
        setOrigin(saved.origin); setMonth(saved.month); setDuration(saved.duration);
        setScope(saved.scope); setFirstCity(saved.firstCity); setTier(saved.tier);
        setParty(saved.party); setStep(saved.scope === "makkah" && saved.step === "firstCity" ? "party" : saved.step as Step);
      }
      setPreferencesRestored(true);
    }, 0);
    return () => { mounted = false; window.clearTimeout(timer); };
  }, []);
  useEffect(() => {
    if (!preferencesRestored || leaveWithoutSaving.current) return;
    const timer = window.setTimeout(() => {
      if (leaveWithoutSaving.current) return;
      writeSmartDraft(window.localStorage, {
        step: step === "assembly" ? "category" : step,
        origin, month, duration, scope, firstCity, tier, party,
      }, smartTodayKey());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [preferencesRestored, origin, month, duration, scope, firstCity, tier, party, step]);
  useEffect(() => () => requestRef.current?.abort(), []);
  const steps = useMemo(() => STEPS.filter(item => item !== "firstCity" || scope === "both"), [scope]);
  const index = steps.indexOf(step);
  const effectiveParty = smartPartyCounts(party);
  const preferences: SmartPreferences = {origin,month,durationDays:duration,scope,firstCity,party};
  const hasValidPreferences = validSmartPreferences(preferences,smartTodayKey());
  const updateAdults = (delta:number) => setParty(p => ({...p,adults:Math.max(1,Math.min(IOS_SMART_MAX_TRAVELERS-p.childAges.length,p.adults+delta))}));
  const updateChildren = (delta:number) => setParty(p => ({...p,childAges:delta>0 && p.adults+p.childAges.length<IOS_SMART_MAX_TRAVELERS ? [...p.childAges,-1] : delta<0 ? p.childAges.slice(0,-1) : p.childAges}));
  const updateChildAge = (i:number,age:number) => setParty(p => ({...p,childAges:p.childAges.map((value,index)=>index===i?age:value)}));
  async function search() {
    if (status === "loading" || status === "assembling") return;
    requestRef.current?.abort();
    const ctrl = new AbortController(); requestRef.current=ctrl;
    setStep("assembly"); setStatus("loading"); setResults(null);setAssembled(null);setPlanError("");setReplacementError("");
    setFlightEditOpen(false);setTransferEditOpen(false);setDataAlternatives([]);excludedHotels.current={makkah:[],madinah:[]};
    try {
      // Match iOS SmartConfiguratorStore: server ranks published candidates,
      // the client verifies exact IDs, nonstop segments and source dates.
      const plan = await fetchSmartPlan(preferences,"published",ctrl.signal);
      if (ctrl.signal.aborted)return;
      const rows = (plan.published?.length ?? 0) > 0 ? await fetchCuratedRecommendations(origin) : [];
      if (ctrl.signal.aborted)return;
      const candidates = planServerPublishedSmartFlights(rows,plan.published??[],preferences,smartTodayKey());
      if (candidates.length) {
        setResults(candidates);
        // iOS SmartConfiguratorStore immediately assembles a full supplier-verified
        // journey, rather than handing off an unpriced flight to another flow.
        let lastError:unknown;
        for(const candidate of candidates){
          if(ctrl.signal.aborted)return;
          setStatus("assembling");
          try{
            const ready=await assembleSmartPublished(candidate,preferences,tier,setAssemblyPhase,ctrl.signal);
            if(ctrl.signal.aborted)return;
            setAssembled(ready);setStatus("ready");
            if(quoteReadyForBooking(ready)){savePackageDraft(ready);leaveWithoutSaving.current=true;clearSmartDraft(window.localStorage);setShowReview(true);window.scrollTo({top:0});}return;
          }catch(error){
            if(ctrl.signal.aborted)return;
            lastError=error;
          }
        }
        setPlanError(lastError instanceof Error?lastError.message:"SMART_QUOTE_UNAVAILABLE");
        setStatus("error");return;
      }
      if (party.childAges.length) {
        // iOS explicitly refuses to copy adult-only Data API fares for a
        // child/infant booking; don't display them as a verified package.
        setPlanError("SMART_AVIASALES_PARTY_FARE_UNAVAILABLE");setResults([]);setStatus("error");return;
      }
      // Identical adult-only fallback as iOS V7. Backend will re-resolve the
      // exact aviasales:pair identity from the live provider before pricing.
      const cached=await fetchSmartPlan(preferences,"data",ctrl.signal);
      if(ctrl.signal.aborted)return;
      setDataAlternatives(cached.dataPairs??[]);
      let lastFallbackError:unknown;
      for(const pair of cached.dataPairs??[]){
        if(ctrl.signal.aborted)return;
        try{
          setStatus("assembling");
          const ready=await assembleSmartDataPair(pair,preferences,tier,setAssemblyPhase,ctrl.signal);
          if(ctrl.signal.aborted)return;
          setAssembled(ready);setStatus("ready");
            if(quoteReadyForBooking(ready)){savePackageDraft(ready);leaveWithoutSaving.current=true;clearSmartDraft(window.localStorage);setShowReview(true);window.scrollTo({top:0});}return;
        }catch(error){if(ctrl.signal.aborted)return;lastFallbackError=error;}
      }
      setResults([]);
      if(lastFallbackError){setPlanError(lastFallbackError instanceof Error?lastFallbackError.message:"SMART_QUOTE_UNAVAILABLE");setStatus("error");}
      else setStatus("idle");
    } catch(error) {
      if (ctrl.signal.aborted) return;
      setPlanError(error instanceof Error?error.message:"SMART_PLAN_UNAVAILABLE");setStatus("error");
    }
  }
  function next() {
    if (step === "category") {if(hasValidPreferences)void search();return;}
    if (step === "party" && !validSmartParty(party))return;
    setStep(steps[Math.min(index + 1, steps.length-1)]);
  }
  function back() {
    if (step==="assembly") {requestRef.current?.abort();setResults(null);setAssembled(null);setStatus("idle");setPlanError("");setReplacementKind(null);setReplacementCity(null);setDataAlternativesLoading(false);setFlightEditOpen(false);setTransferEditOpen(false);}
    if (index > 0) setStep(steps[index - 1]); else router.push("/");
  }
  async function choose(candidate:SmartFlightCandidate) {
    if(status==="assembling"||status==="loading"||!hasValidPreferences)return;
    requestRef.current?.abort();
    const ctrl=new AbortController();requestRef.current=ctrl;
    setPlanError("");setAssembled(null);setStatus("assembling");
    try{
      const ready=await assembleSmartPublished(candidate,preferences,tier,setAssemblyPhase,ctrl.signal);
      if(ctrl.signal.aborted)return;
      setAssembled(ready);setStatus("ready");
    }catch(error){if(!ctrl.signal.aborted){setPlanError(error instanceof Error?error.message:"SMART_QUOTE_UNAVAILABLE");setStatus("error");}}
  }
  async function replaceHotel(city:"makkah"|"madinah"){
    if(!assembled||status!=="ready"||replacementCity)return;
    const original=assembled;
    const excluded=[...new Set([...excludedHotels.current[city],city==="makkah"?original.makkahHotel.id:original.madinahHotel.id])];
    const ctrl=new AbortController();requestRef.current?.abort();requestRef.current=ctrl;
    setReplacementCity(city);setReplacementError("");
    try{
      const next=await replaceSmartHotel(original,preferences,city,excluded,setAssemblyPhase,ctrl.signal);
      if(ctrl.signal.aborted)return;
      excludedHotels.current[city]=excluded;
      setAssembled(next);
    }catch(error){if(!ctrl.signal.aborted)setReplacementError(error instanceof Error?error.message:"SMART_QUOTE_UNAVAILABLE");}
    finally{if(!ctrl.signal.aborted)setReplacementCity(null);}
  }
  async function changeFlight(candidate:SmartFlightCandidate){
    if(!assembled || status!=="ready" || replacementKind || replacementCity)return;
    const previous=assembled;
    requestRef.current?.abort();
    const ctrl=new AbortController();requestRef.current=ctrl;
    setReplacementKind("flights");setReplacementError("");
    try {
      const next=await replaceSmartFlight(previous,candidate,preferences,setAssemblyPhase,ctrl.signal);
      if(ctrl.signal.aborted)return;
      setAssembled(next);setFlightEditOpen(false);setTransferEditOpen(false);
      excludedHotels.current={makkah:[],madinah:[]};
    }catch(error){if(!ctrl.signal.aborted)setReplacementError(error instanceof Error?error.message:"SMART_QUOTE_UNAVAILABLE");}
    finally{if(!ctrl.signal.aborted)setReplacementKind(null);}
  }
  async function loadDataAlternatives(){
    if(party.childAges.length || dataAlternativesLoading || replacementKind || replacementCity)return;
    const ctrl=new AbortController();requestRef.current?.abort();requestRef.current=ctrl;
    setDataAlternativesLoading(true);setReplacementError("");
    try{
      const plan=await fetchSmartPlan(preferences,"data",ctrl.signal);
      if(ctrl.signal.aborted)return;
      setDataAlternatives(plan.dataPairs??[]);
    }catch(error){if(!ctrl.signal.aborted)setReplacementError(error instanceof Error?error.message:"SMART_PLAN_UNAVAILABLE");}
    finally{setDataAlternativesLoading(false);}
  }
  async function changeDataFlight(pair:NonNullable<SmartPlanResponse["dataPairs"]>[number]){
    if(!assembled||status!=="ready"||replacementKind||replacementCity||party.childAges.length)return;
    const previous=assembled;
    requestRef.current?.abort();
    const ctrl=new AbortController();requestRef.current=ctrl;
    setReplacementKind("flights");setReplacementError("");
    try{
      const next=await replaceSmartDataFlight(previous,pair,preferences,setAssemblyPhase,ctrl.signal);
      if(ctrl.signal.aborted)return;
      setAssembled(next);setFlightEditOpen(false);setTransferEditOpen(false);
      excludedHotels.current={makkah:[],madinah:[]};
    }catch(error){if(!ctrl.signal.aborted)setReplacementError(error instanceof Error?error.message:"SMART_QUOTE_UNAVAILABLE");}
    finally{if(!ctrl.signal.aborted)setReplacementKind(null);}
  }
  async function changeTransfer(vehicle:SmartVehicle){
    if(!assembled || status!=="ready" || replacementKind || replacementCity)return;
    const previous=assembled;
    requestRef.current?.abort();
    const ctrl=new AbortController();requestRef.current=ctrl;
    setReplacementKind("transfer");setReplacementError("");
    try {
      const next=await repriceSmartSelection(previous,{transferVehicle:vehicle},setAssemblyPhase,ctrl.signal);
      if(ctrl.signal.aborted)return;
      setAssembled(next);setTransferEditOpen(false);
    }catch(error){if(!ctrl.signal.aborted)setReplacementError(error instanceof Error?error.message:"SMART_QUOTE_UNAVAILABLE");}
    finally{if(!ctrl.signal.aborted)setReplacementKind(null);}
  }
  function review(){
    if(!assembled||status!=="ready"||replacementCity||replacementKind||flightEditOpen||transferEditOpen)return;
    if(!quoteReadyForBooking(assembled)){setAssembled(null);setStatus("error");setPlanError("SMART_QUOTE_EXPIRED");return;}
    savePackageDraft(assembled);
    leaveWithoutSaving.current = true;
    clearSmartDraft(window.localStorage);
    setShowReview(true);window.scrollTo({top:0});
  }
  const stageNames:Record<SmartAssemblyPhase,string> = locale==="ru"
    ? {flights:"Проверяем перелёт",hotels:"Подбираем отели и номера Nuitee",transfer:"Подбираем персональный трансфер",price:"Подтверждаем стоимость",ready:"Пакет готов"}
    : {flights:"Verifying flights",hotels:"Selecting Nuitee hotels and rooms",transfer:"Selecting private transfer",price:"Verifying package total",ready:"Your package is ready"};
  const tr=(values:readonly string[])=>values[locale==="ru"?0:locale==="uz"?2:locale==="uz-Cyrl"?3:1];
  const langIndex=locale==="ru"?0:locale==="uz"?2:locale==="uz-Cyrl"?3:1;
  const activeTitle=step==="assembly"&&assembled?(locale==="ru"?"Ваша Умра собрана":"Your Umrah is ready"):smartScreenCopy.title[step][langIndex];
  const activeSubtitle=smartScreenCopy.subtitle[step][langIndex];
  const monthOptions=Array.from({length:12},(_,i)=>{const d=new Date(`${getMonth()}-01T12:00:00Z`);d.setUTCMonth(d.getUTCMonth()+i);return {id:d.toISOString().slice(0,7),month:new Intl.DateTimeFormat(locale==="uz-Cyrl"?"uz-Cyrl":locale,{month:"short",timeZone:"UTC"}).format(d),year:d.getUTCFullYear()}});
  const stepSymbols:Record<Step,"sparkles"|"airplane"|"calendar"|"map"|"people"|"star">={welcome:"sparkles",origin:"airplane",month:"calendar",duration:"calendar",route:"map",firstCity:"airplane",party:"people",category:"star",assembly:"sparkles"};
  if(showReview&&assembled)return <main className={styles.page}><button type="button" className={styles.secondary} onClick={()=>{leaveWithoutSaving.current=false;setShowReview(false);}}>{t.back}</button><FinalPackageStep draft={assembled} comparisons={{}} comparisonLoading={false} currentTier={assembled.tier} onSelectComparison={()=>{}} singleMode onEdit={section=>{leaveWithoutSaving.current=false;setShowReview(false);if(section==="guests")setStep("party");else if(section==="flights"){setFlightEditOpen(true);setTransferEditOpen(false);}else if(section==="transfer"){setTransferEditOpen(true);setFlightEditOpen(false);}else void replaceHotel(section);}} /></main>;
  return <main className={styles.page} data-smart-flow="ios-nine-step">
    <header className={styles.top}><button className={styles.chromeButton} type="button" onClick={back} aria-label={t.back}><Symbol name="arrowLeft" size={21}/></button><div><strong>iumrah Smart</strong><small>{locale==="ru"?"Персональная поездка":"Personal journey"}</small></div><Link className={styles.chromeButton} href="/generator" aria-label={locale==="ru"?"Закрыть":"Close"}><Symbol name="close" size={21}/></Link></header>
    <div className={styles.progress} role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index+1} aria-label={t.step}>{steps.map((item,i)=><span key={item} data-complete={i<=index}/>)}<b>{index+1}/{steps.length}</b></div>
    <section className={styles.shell}>
      <div className={`${styles.head} ${step==="assembly"?styles.assemblyHead:""}`}>{step!=="assembly"&&<div className={styles.orbit} aria-hidden="true"><span>iumrah</span><i><Symbol name={stepSymbols[step]} size={20}/></i><i><Symbol name="bed" size={18}/></i><i><Symbol name="car" size={18}/></i></div>}<div><h1>{activeTitle}</h1><p>{activeSubtitle}</p></div></div>
      {step === "welcome" && <div className={styles.welcome}>{([["airplane",locale==="ru"?"Рейсы по вашим датам":"Flights for your dates"],["bed",locale==="ru"?"Отели с доступными номерами":"Hotels with available rooms"],["check",locale==="ru"?"Один пакет и единая стоимость":"One package, one total"]] as const).map(([icon,label])=><div key={icon} className={styles.feature}><Symbol name={icon} size={22}/><strong>{label}</strong></div>)}</div>}
      {step === "origin" && <><ConfiguratorAirportPicker value={origin} onPick={setOrigin}/><div className={styles.airports}>{origins.map(code=><button key={code} type="button" data-active={origin===code} onClick={()=>setOrigin(code)}><span><strong>{cityNames[code]}</strong><small>{code}</small></span><Symbol name={origin===code?"check":"arrowRight"} size={17}/></button>)}</div></>}
      {step === "month" && <div className={styles.months}>{monthOptions.map(m=><button key={m.id} type="button" data-active={month===m.id} aria-pressed={month===m.id} onClick={()=>setMonth(m.id)}><strong>{m.month}</strong><small>{m.year}</small></button>)}</div>}
      {step === "duration" && <div className={`${styles.choices} ${styles.durationGrid}`}>{IOS_SMART_DURATIONS.map(n=><button key={n} type="button" data-active={duration===n} onClick={()=>setDuration(n)}><strong>{n}</strong><span>{t.days}</span></button>)}</div>}
      {step === "route" && <div className={`${styles.choices} ${styles.routeChoices}`}>{([['makkah',t.makkah],['both',t.both]] as const).map(([value,name])=><button key={value} type="button" data-active={scope===value} onClick={()=>setScope(value)}>{name}<small>{value==="both"?"JED ↔ MED":"JED → JED"}</small></button>)}</div>}
      {step === "firstCity" && <div className={styles.choices}>{([['MED',t.med],['JED',t.jed]] as const).map(([value,name])=><button key={value} type="button" data-active={firstCity===value} onClick={()=>setFirstCity(value)}>{name}<small>{value}</small></button>)}</div>}
      {step === "party" && <div className={styles.party} data-ios-smart-party="child-ages">
        <div><span><strong>{t.adults}</strong><small>{tr(["От 12 лет","Ages 12+","12 yoshdan","12 ёшдан"])}</small></span><div><button type="button" onClick={()=>updateAdults(-1)} disabled={party.adults<=1} aria-label={`− ${t.adults}`}>−</button><b>{party.adults}</b><button type="button" onClick={()=>updateAdults(1)} disabled={party.adults+party.childAges.length>=IOS_SMART_MAX_TRAVELERS} aria-label={`+ ${t.adults}`}>+</button></div></div>
        <div><span><strong>{t.children}</strong><small>{tr(["До 12 лет","Under 12","12 yoshgacha","12 ёшгача"])}</small></span><div><button type="button" onClick={()=>updateChildren(-1)} disabled={!party.childAges.length} aria-label={`− ${t.children}`}>−</button><b>{party.childAges.length}</b><button type="button" onClick={()=>updateChildren(1)} disabled={party.adults+party.childAges.length>=IOS_SMART_MAX_TRAVELERS} aria-label={`+ ${t.children}`}>+</button></div></div>
        {party.childAges.map((age,i)=><label key={i} className={styles.childAge}>{locale==='ru'?`Возраст ребёнка ${i+1}`:locale==='en'?`Child ${i+1} age`:locale==='uz'?`Bola ${i+1} yoshi`:`Бола ${i+1} ёши`}<select value={age} onChange={e=>updateChildAge(i,Number(e.target.value))}><option value={-1}>{locale==='ru'?"Укажите возраст":locale==='en'?"Select age":locale==='uz'?"Yoshini tanlang":"Ёшини танланг"}</option>{IOS_SMART_CHILD_AGES.map(n=><option key={n} value={n}>{n===0?tr(["До 1 года","Under 1","1 yoshgacha","1 ёшгача"]):`${n} ${tr(["г.","yr","yosh","ёш"])}`}</option>)}</select></label>)}
        {!validSmartParty(party)&&<p className={styles.partyError} role="alert">{locale==='ru'?"Укажите возраст каждого ребёнка. На каждого младенца нужен взрослый; максимум шесть путешественников.":locale==='en'?"Choose every child's age. Each infant needs an adult; six travelers maximum.":"Har bir bolaning yoshini kiriting."}</p>}
      </div>}
      {step === "category" && <><div className={styles.tiers}>{tierOptions.map((value,i)=><button key={value} type="button" data-active={tier===value} onClick={()=>setTier(value)}><span><strong>{t.tiers[i]}</strong><small>{["1–2","3","4","5"][i]} ★</small></span><Symbol name={tier===value?"check":"arrowRight"} size={18}/></button>)}</div><section className={styles.categoryDetail}><strong>{t.tiers[tierOptions.indexOf(tier)]}</strong><p>{t.tierHints[tierOptions.indexOf(tier)]}</p><span><Symbol name="bed" size={18}/> {tr(["Категория отелей","Hotel category","Mehmonxona toifasi","Меҳмонхона тоифаси"])} · {["1 / 2","3","4","5"][tierOptions.indexOf(tier)]} ★</span></section></>}
      {step === "assembly" && <div className={styles.assembly}>
        {status === "loading" ? <p role="status">{t.loading}</p> : status === "assembling" ? <div className={styles.smartAssemblyStatus} role="status" aria-live="polite"><Symbol name="sparkles" size={28}/><h2>{stageNames[assemblyPhase]}</h2><p>{locale==="ru"?"Подтверждаем перелёт, наличие номеров и итоговую стоимость в едином PackageEngine.":"Checking flights, actual room offers and your final PackageEngine quote."}</p></div> : status === "ready" && assembled ? <div className={styles.smartReview} data-smart-review="supplier-confirmed"><span>IUMRAH · SMART</span><h2>{locale==="ru"?"Ваш индивидуальный пакет готов":"Your individual Umrah is ready"}</h2><p>{assembled.journey.outbound.origin} → {assembled.journey.outbound.destination} · {assembled.stay.startDate} — {assembled.stay.endDate}</p><div className={styles.reviewItems}><p><Symbol name="airplane" size={20}/>{assembled.journey.outbound.airline} · {assembled.journey.outbound.flight_number}</p><p><Symbol name="bed" size={20}/>{assembled.makkahHotel.name}</p>{scope==="both"&&<p><Symbol name="bed" size={20}/>{assembled.madinahHotel.name}</p>}<p><Symbol name="car" size={20}/>{assembled.transferVehicle==="malibu"?"Chevrolet Malibu":assembled.transferVehicle==="yukon"?"GMC Yukon":"Kia Carnival"}</p></div><div className={styles.reviewEdit}>
          <button type="button" disabled={!!replacementCity||!!replacementKind} onClick={()=>void replaceHotel("makkah")}>{locale==="ru"?"Изменить отель в Мекке":"Change Makkah hotel"}</button>
          {scope==="both"&&<button type="button" disabled={!!replacementCity||!!replacementKind} onClick={()=>void replaceHotel("madinah")}>{locale==="ru"?"Изменить отель в Медине":"Change Madinah hotel"}</button>}
          {replacementCity&&<p role="status">{locale==="ru"?"Проверяем новый отель и пересчитываем стоимость…":"Verifying another hotel and recalculating your quote…"}</p>}
          {replacementError&&<p role="alert">{locale==="ru"?"Новый отель не подтвердился. Прежний пакет сохранён без изменений.":"The new hotel could not be confirmed. Your previous verified selection was preserved."}</p>}
          </div><div className={styles.reviewPrice}><span>{locale==="ru"?"Стоимость пакета":"Verified package total"}</span><strong>{new Intl.NumberFormat(locale==="ru"?"ru-RU":"en-US",{style:"currency",currency:/^[A-Z]{3}$/.test(assembled.quote.currency||"")?assembled.quote.currency:"USD"}).format(assembled.quote.totalPackagePrice)}</strong></div><button type="button" className={styles.primary} disabled={!!replacementCity||!!replacementKind||flightEditOpen||transferEditOpen} onClick={review}>{locale==="ru"?"Посмотреть и забронировать":"Review and book"}<Symbol name="arrowRight" size={17}/></button><button type="button" className={styles.secondary} disabled={!!replacementCity||!!replacementKind} onClick={()=>{setFlightEditOpen(v=>!v);setTransferEditOpen(false);setReplacementError("");}}>{locale==="ru"?"Изменить рейсы туда и обратно":"Change outbound and return flights"}</button>
          <button type="button" className={styles.secondary} disabled={!!replacementCity||!!replacementKind} onClick={()=>{setTransferEditOpen(v=>!v);setFlightEditOpen(false);setReplacementError("");}}>{locale==="ru"?"Изменить трансфер":"Change transfer"}</button>
          {flightEditOpen&&<div className={styles.editChoices} data-smart-flight-edit="transactional"><strong>{locale==="ru"?"Другие проверенные маршруты":"Verified alternative routes"}</strong>
            {results?.filter(item=>item.outgoing.outbound.flight_number!==assembled.journey.outbound.flight_number || item.departureDay!==assembled.stay.startDate).length
              ? results.filter(item=>item.outgoing.outbound.flight_number!==assembled.journey.outbound.flight_number || item.departureDay!==assembled.stay.startDate).map(item=><button type="button" key={`${item.departureDay}:${item.returnDay}:${item.outgoing.id}`} disabled={!!replacementKind||!!replacementCity} onClick={()=>void changeFlight(item)}>{item.departureDay} → {item.returnDay} · {item.outgoing.outbound.airline} {item.outgoing.outbound.flight_number}</button>)
              :<p>{locale==="ru"?"Других подтверждённых рейсов пока нет. Текущий пакет сохранён.":"No other verified flights available. Your current package is preserved."}</p>}
            {!!dataAlternatives.length&&<div className={styles.dataAlternatives}>
              <strong>{locale==="ru"?"Aviasales · проверяемые альтернативы":"Aviasales · verifiable alternatives"}</strong>
              {dataAlternatives.map((pair,i)=><button type="button" key={`${pair.departureDay}:${pair.returnDay}:${i}`} disabled={!!replacementKind||!!replacementCity} onClick={()=>void changeDataFlight(pair)}>{pair.departureDay} → {pair.returnDay} · Aviasales</button>)}
            </div>}
            {party.childAges.length===0&&<button type="button" className={styles.secondary} disabled={dataAlternativesLoading||!!replacementKind} onClick={()=>void loadDataAlternatives()}>{dataAlternativesLoading?(locale==="ru"?"Ищем…":"Searching…"):(locale==="ru"?"Проверить другие рейсы Aviasales":"Check other Aviasales flights")}</button>}
            <button type="button" className={styles.secondary} onClick={()=>setFlightEditOpen(false)}>{t.back}</button>
          </div>}
          {transferEditOpen&&<div className={styles.editChoices} data-smart-transfer-edit="transactional"><strong>{locale==="ru"?"Выберите автомобиль":"Choose vehicle"}</strong>
            {(["malibu","carnival","yukon"] as const).map(vehicle=><button type="button" key={vehicle} disabled={!!replacementKind||!!replacementCity||SMART_VEHICLE_CAPACITY[vehicle] < assembled.travelers.adults+assembled.travelers.children+assembled.travelers.infants} aria-pressed={vehicle===assembled.transferVehicle} onClick={()=>void changeTransfer(vehicle)}>{vehicle==="malibu"?"Chevrolet Malibu":vehicle==="carnival"?"Kia Carnival":"GMC Yukon"} · {SMART_VEHICLE_CAPACITY[vehicle]} {locale==="ru"?"мест":"seats"} {vehicle===assembled.transferVehicle?"✓":""}</button>)}
            <button type="button" className={styles.secondary} onClick={()=>setTransferEditOpen(false)}>{t.back}</button>
          </div>}
          {replacementKind&&<p role="status" className={styles.editNotice}>{locale==="ru"?"Подтверждаем новый выбор у поставщиков и пересчитываем пакет…":"Checking the replacement with suppliers and recalculating your package…"}</p>}</div> : status === "error" ? <div><p role="alert">{planError==="SMART_QUOTE_EXPIRED" ? (locale==="ru"?"Подтверждение стоимости истекло. Выполните подбор повторно, чтобы получить актуальные тарифы.":"Your verified quote has expired. Rebuild the package to get fresh supplier rates.") : planError.startsWith("SMART_HOTEL")||planError.startsWith("SMART_ROOM") ? (locale==="ru"?"Подтверждённые номера пока недоступны. Попробуйте другой месяц или категорию отеля.":"Supplier-confirmed rooms are not available; try a different month or category.") : planError.startsWith("SMART_QUOTE")? (locale==="ru"?"Сервер не подтвердил итоговую стоимость. Выберите другой маршрут.":"The backend could not verify the final amount. Choose another route.") : planError==="SMART_AVIASALES_PARTY_FARE_UNAVAILABLE" ? (locale==="ru"?"Не удалось подтвердить тарифы для всей семьи. Попробуйте другой месяц или длительность.":locale==="en"?"We could not verify fares for the whole family. Choose another month or duration.":t.error) : planError==="SMART_DATA_PAIR_REQUIRES_VERIFIED_PACKAGE_QUOTE" ? (locale==="ru"?"Маршрут найден в кеше авиабилетов, но бронирование недоступно без подтверждения тарифа и номера сервером.":locale==="en"?"A cached flight was found, but a supplier-verified package quote is required before booking.":t.error) : planError==="SMART_PARTY_REQUIRES_NUITEE_OFFER_VERIFICATION" ? (locale==="ru"?"Для поездки с детьми сначала нужно проверить пассажирские тарифы и номера Nuitee. Текущий веб-генератор не может безопасно оформить такой маршрут.":locale==="en"?"Children's fares and Nuitee room occupancy must be verified first. The current web generator cannot safely price this party.":t.error) : t.error}</p><button type="button" className={styles.secondary} onClick={()=>void search()}>{t.search}</button>{results?.length ? <div className={styles.itineraries}>{results.map(item=><button key={item.outgoing.id+item.departureDay} type="button" className={styles.secondary} onClick={()=>void choose(item)}>{item.departureDay} → {item.returnDay} · {item.outgoing.outbound.airline} <Symbol name="arrowRight" size={15}/></button>)}</div> : null}</div> : results?.length === 0 ? <p role="status">{t.empty}</p> : <div className={styles.itineraries}>{results?.map(item=><article key={`${item.departureDay}:${item.returnDay}:${item.outgoing.id}`} className={styles.itinerary}>
          <div className={styles.itineraryRoute}><span><small>{t.out}</small><b>{item.departureDay}</b><span>{item.outgoing.outbound.airline} · {item.outgoing.outbound.flight_number}</span></span><Symbol name="airplane" size={22}/><span><small>{t.return}</small><b>{item.returnDay}</b><span>{(item.incoming?.outbound??item.outgoing.inbound)?.flight_number??"—"}</span></span></div>
          <p>{item.nights+1} {t.days} · {origin} → {scope==='makkah'?'JED':firstCity}</p><button type="button" className={styles.primary} onClick={()=>void choose(item)}>{t.select}<Symbol name="arrowRight" size={17}/></button>
        </article>)}</div>}
        <p className={styles.disclaimer}>{t.reprice}</p>
      </div>}
      <footer className={styles.footer}><button type="button" className={styles.secondary} onClick={back}>{t.back}</button>{step !== "assembly" && <button className={styles.primary} type="button" onClick={next} disabled={(step === "month" && (!/^\d{4}-\d{2}$/.test(month)||month<getMonth())) || (step === "party" && !validSmartParty(party)) || (step === "category" && !hasValidPreferences)}>{step==="welcome"?t.start:step==="category"?t.search:t.next}<Symbol name="arrowRight" size={18}/></button>}</footer>
    </section>
  </main>;
}
