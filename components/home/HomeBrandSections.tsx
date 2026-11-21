"use client";
import Link from "next/link";
import { useSiteLocale } from "@/components/site/SiteLocaleProvider";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import styles from "./HomeBrandSections.module.css";

type Reason = {label:string;title:string;body:string;icon:SymbolName};
const data = {
  ru:{eyebrow:"БЛИЖЕ К СВОИМ БЛИЗКИМ. БЛИЖЕ К ПОКЛОНЕНИЮ.",lead:"Ваша Умра. Ваш выбор.",subtitle:"Индивидуальная умра. Прозрачная стоимость. Персональная забота.",mission:"Мы создали не просто туристическую платформу.",missionBody:"Каждая семья должна иметь возможность самостоятельно организовать индивидуальную умру: выбрать маршрут, понимать стоимость и получить полноценное сопровождение. Потому что умра — прежде всего поклонение.",why:"Почему iumrah",compare:"Сравнить форматы путешествия",reasons:[
    ["МИССИЯ","Умра для каждой семьи","Организуйте собственное путешествие для близких — с понятной стоимостью и без необходимости присоединяться к большой группе.","heart"],
    ["СВОБОДА","Ваше путешествие. Ваш темп.","Не нужно ждать других паломников и подстраиваться под общее расписание.","calendar"],
    ["СОПРОВОЖДЕНИЕ","Один гид. Для вашей семьи.","Личное внимание, вопросы и объяснения на каждом этапе путешествия.","person"],
    ["ТРАНСПОРТ","Ваш личный автомобиль.","Индивидуальный маршрут без ожидания остальных пассажиров.","car"],
    ["ПРОЗРАЧНОСТЬ","Знайте, за что платите.","Стоимость пакета и входящих в него услуг понятна до бронирования.","check"],
    ["ВЫБОР","Создайте свою Умру.","Ваши даты, рейсы, отели, номера и необходимые дополнительные услуги.","sparkles"],
    ["ОТВЕТСТВЕННОСТЬ","Вы поклоняетесь. Мы заботимся.","Команда помогает от начала оформления до возвращения домой.","shield"],
    ["ФОРМАТ","Выберите подходящий опыт.","Индивидуальное и групповое путешествие — разные форматы. У каждого свои преимущества.","map"]] as [string,string,string,SymbolName][],bonus:"Бонусы и привилегии iumrah",bonusBody:"Личные предложения, программа iumrah Rewards и доступные привилегии отражаются в вашем Iumrah ID. Действующие условия и начисления проверяются в аккаунте.",bonusAction:"Мои бонусы",included:"Что включено в пакеты iumrah",includedBody:"Услуги формируются в единой поездке. Точный состав, тариф и итоговая стоимость подтверждаются в выбранном предложении.",includeItems:["Подбор и оформление визы","Авиабилеты туда и обратно","Отели и выбранные номера","Индивидуальный трансфер","Живой гид и зияраты","iumrah Care и связь"],footnote:"eSIM, питание, поезд Haramain и другие опции отображаются отдельно, если выбраны или включены конкретным тарифом.",cta:"Собрать мою Умру"},
  en:{eyebrow:"CLOSER TO YOUR LOVED ONES. CLOSER TO WORSHIP.",lead:"Your Umrah. Your choice.",subtitle:"Individual Umrah. Transparent pricing. Personal care.",mission:"More than just a travel platform.",missionBody:"Every family should be able to plan its own individual Umrah, understand the full price and enjoy personal support. Because Umrah is first and foremost an act of worship.",why:"Why iumrah",compare:"Compare travel formats",reasons:[
    ["OUR MISSION","Umrah for every family","Plan your journey with transparent costs and the people closest to you.","heart"],
    ["FREEDOM","Your pace, your journey","No waiting for a large group or following someone else's timetable.","calendar"],
    ["GUIDANCE","One guide for your family","Personal care and answers when you need them.","person"],
    ["TRANSPORT","Your private vehicle","Travel with your family on a personal schedule.","car"],
    ["PRICING","Know what you pay for","Review the package breakdown before booking.","check"],
    ["CHOICE","Create your own Umrah","Choose dates, flights, hotels, rooms and services.","sparkles"],
    ["CARE","You worship. We take care.","Support throughout the journey, from planning to return.","shield"],
    ["FORMAT","Choose the right experience","Group and individual journeys serve different needs.","map"]] as [string,string,string,SymbolName][],bonus:"Iumrah Rewards and privileges",bonusBody:"Your available benefits, personal offers and loyalty activity are shown in your Iumrah ID. Current terms are confirmed in your account.",bonusAction:"My rewards",included:"What's included in iumrah packages",includedBody:"Services are organised in one trip. Exact inclusions and final prices depend on your verified offer.",includeItems:["Visa planning and processing","Round-trip flights","Hotels and selected rooms","Private transfers","Personal guide and ziyarat","iumrah Care and assistance"],footnote:"eSIM, meals, Haramain train and other optional extras are shown only when selected or included by your particular rate.",cta:"Build my Umrah"},
  uz:{eyebrow:"YAQINLARINGIZGA YAQINROQ. IBODATGA YAQINROQ.",lead:"Umrangiz. Tanlovingiz.",subtitle:"Individual umra. Shaffof narx. Shaxsiy g‘amxo‘rlik.",mission:"Biz shunchaki sayohat platformasini yaratmadik.",missionBody:"Har bir oila individual umrani mustaqil rejalashtirishi, narxini bilishi va shaxsiy yordam olishi kerak. Zero, umra avvalo ibodatdir.",why:"Nega iumrah?",compare:"Safar turlarini solishtirish",reasons:[
    ["MAQSAD","Har bir oila uchun Umra","Yaqinlaringiz uchun mustaqil safar — tushunarli narxda.","heart"],
    ["ERKINLIK","Safaringiz. O‘z sur’atingiz.","Katta guruh jadvalini kutmang.","calendar"],
    ["HAMROHLIK","Bir gid. Oilangiz uchun.","Savollaringizga shaxsiy javoblar.","person"],
    ["TRANSPORT","Shaxsiy avtomobil","Yaqinlaringiz bilan shaxsiy yo‘nalish.","car"],
    ["NARX","Nima uchun to‘layotganingizni biling","Bronlashdan oldin xarajatlarni ko‘ring.","check"],
    ["TANLOV","O‘z Umrangizni tuzing","Sana, reys, mehmonxona va xizmatlarni tanlang.","sparkles"],
    ["G‘AMXO‘RLIK","Siz ibodat qiling. Biz yordam beramiz.","Safar davomida siz bilanmiz.","shield"],
    ["FORMAT","Mos safarni tanlang","Guruhli va individual safarlarning imkoniyatlari turlicha.","map"]] as [string,string,string,SymbolName][],bonus:"Iumrah bonuslari",bonusBody:"Shaxsiy takliflar va iumrah Rewards imkoniyatlari Iumrah ID da ko‘rsatiladi. Amaldagi shartlarni akkauntingizda ko‘ring.",bonusAction:"Bonuslarim",included:"Iumrah paketlariga nima kiradi?",includedBody:"Aniq xizmatlar va yakuniy narx tasdiqlangan taklifda ko‘rsatiladi.",includeItems:["Viza xizmatlari","Borish-qaytish reyslari","Mehmonxona va xonalar","Shaxsiy transfer","Shaxsiy gid va ziyoratlar","iumrah Care"],footnote:"eSIM, ovqatlanish va Haramain poyezdi tanlanganda yoki tarifga kiritilganda ko‘rsatiladi.",cta:"Umra tuzish"},
  "uz-Cyrl":{eyebrow:"ЯҚИНЛАРИНГИЗГА ЯҚИНРОҚ. ИБОДАТГА ЯҚИНРОҚ.",lead:"Умрангиз. Танловингиз.",subtitle:"Индивидуал умра. Шаффоф нарх. Шахсий ғамхўрлик.",mission:"Биз шунчаки саёҳат платформасини яратмадик.",missionBody:"Ҳар бир оила индивидуал умрани мустақил режалаштириши, нархини билиши ва шахсий ёрдам олиши керак. Зеро, умра аввало ибодатдир.",why:"Нега iumrah?",compare:"Сафар турларини солиштириш",reasons:[
    ["МАҚСАД","Ҳар бир оила учун Умра","Яқинларингиз учун мустақил сафар — тушунарли нархда.","heart"],
    ["ЭРКИНЛИК","Сафарингиз. Ўз суръатингиз.","Катта гуруҳ жадвалини кутманг.","calendar"],
    ["ҲАМРОҲЛИК","Бир гид. Оилангиз учун.","Саволларингизга шахсий жавоблар.","person"],
    ["ТРАНСПОРТ","Шахсий автомобил","Яқинларингиз билан шахсий йўналиш.","car"],
    ["НАРХ","Нима учун тўлаётганингизни билинг","Бронлашдан олдин харажатларни кўринг.","check"],
    ["ТАНЛОВ","Ўз Умрангизни тузинг","Сана, рейс, меҳмонхона ва хизматларни танланг.","sparkles"],
    ["ҒАМХЎРЛИК","Сиз ибодат қилинг. Биз ёрдам берамиз.","Сафар давомида сиз биланмиз.","shield"],
    ["ФОРМАТ","Мос сафарни танланг","Гуруҳли ва индивидуал сафарларнинг имкониятлари турлича.","map"]] as [string,string,string,SymbolName][],bonus:"Iumrah бонуслари",bonusBody:"Шахсий таклифлар ва iumrah Rewards имкониятлари Iumrah ID да кўрсатилади. Амалдаги шартларни аккаунтингизда кўринг.",bonusAction:"Бонусларим",included:"Iumrah пакетларига нима киради?",includedBody:"Аниқ хизматлар ва якуний нарх тасдиқланган таклифда кўрсатилади.",includeItems:["Виза хизматлари","Бориш-қайтиш рейслари","Меҳмонхона ва хоналар","Шахсий трансфер","Шахсий гид ва зиёратлар","iumrah Care"],footnote:"eSIM, овқатланиш ва Haramain поезди танланганда ёки тарифга киритилганда кўрсатилади.",cta:"Умра тузиш"}
} as const;
export function HomeWhySection(){
 const {locale}=useSiteLocale();const t=data[locale as keyof typeof data]??data.en;
 return <div className={styles.root}><section className={styles.why} id="why-iumrah"><header><div><span>WHY IUMRAH · 01—08</span><h2>{t.why}</h2></div></header><div className={styles.rail}>{t.reasons.map(([label,title,body,icon],i)=><article key={label+String(i)} className={styles.reason}><div className={styles.reasonTop}><small>{label}</small><Symbol name={icon} size={23}/></div><div><h3>{title}</h3><p>{body}</p></div><small className={styles.count}>{String(i+1).padStart(2,'0')} / 08</small></article>)}</div><Link className={styles.compareLink} href="/why-iumrah">{t.compare}<Symbol name="arrowRight" size={18}/></Link></section></div>;
}
export function HomeMissionSection(){
 const {locale}=useSiteLocale();const t=data[locale as keyof typeof data]??data.en;
 return <div className={styles.root}><section className={styles.mission}><div><span>{t.eyebrow}</span><h2>{t.lead}</h2><p>{t.subtitle}</p><Link href="/generator">{t.cta}<Symbol name="arrowRight" size={18}/></Link></div><aside><span>OUR MISSION</span><h3>{t.mission}</h3><p>{t.missionBody}</p><strong>iumrah</strong></aside></section></div>;
}
export function HomeBenefitsIncludedSection(){
 const {locale}=useSiteLocale();const t=data[locale as keyof typeof data]??data.en;
 return <div className={styles.root}><section className={styles.dual}>
 <article className={styles.reward}><div className={styles.boxHead}><span>IUMRAH REWARDS</span><Symbol name="sparkles" size={28}/></div><div><h2>{t.bonus}</h2><p>{t.bonusBody}</p><Link href="/account">{t.bonusAction}<Symbol name="arrowRight" size={17}/></Link></div></article>
 <article className={styles.included}><span>IUMRAH SERVICES</span><h2>{t.included}</h2><p>{t.includedBody}</p><div className={styles.includeGrid}>{t.includeItems.map(item=><div key={item}><Symbol name="check" size={16}/>{item}</div>)}</div><small>{t.footnote}</small></article>
 </section></div>;
}
export function HomeBrandSections(){return <><HomeWhySection/><HomeMissionSection/><HomeBenefitsIncludedSection/></>;}
