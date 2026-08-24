import type { Language } from "@/lib/domain";
import { ArrowRightIcon } from "@/components/Icons";

type StorySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

type StoryPageCopy = {
  heroEyebrow: string;
  heroTitle: string;
  heroIntro: string;
  heroTagline: string[];
  missionLabel: string;
  missionText: string;
  ctaBuild: string;
  ctaHome: string;
  closing: string;
  sections: StorySection[];
};

const storyPageCopy: Record<Language, StoryPageCopy> = {
  ru: {
    heroEyebrow: "IUMRAH PROJECT",
    heroTitle: "Почему мы создали iumrah.",
    heroIntro:
      "iumrah появилась не из идеи создать ещё один туристический сервис. Она появилась из реального опыта рядом с паломниками в Мекке.",
    heroTagline: ["Born in Makkah.", "Built for the Guests of Allah.", "Independent Umrah."],
    missionLabel: "Главная миссия",
    missionText:
      "Дать каждому человеку возможность совершить Умру достойно, спокойно и независимо — без полной зависимости от группы, десятков посредников и ощущения, что после оплаты о нём забыли.",
    ctaBuild: "Собрать свою Умру",
    ctaHome: "Вернуться на главную",
    closing:
      "Когда человек думает об Умре, он должен знать: официальные разрешения и государственные процедуры находятся в Nusuk, а всё остальное, что нужно для спокойной и достойной поездки, — в iumrah.",
    sections: [
      {
        heading: "Проект, рождённый в Мекке",
        paragraphs: [
          "Проведя больше года в Мекке, находясь рядом с паломниками и наблюдая их путь изнутри, я снова и снова слышал похожие истории: люди приезжали совершить Умру с искренним намерением, доверяли агентствам, покупали пакеты и ожидали обещанной заботы — но на месте часто оставались один на один со своими вопросами и проблемами.",
        ],
        bullets: [
          "Кому-то не объяснили, что делать дальше.",
          "Кого-то не встретили так, как обещали.",
          "Кто-то не получил должной поддержки.",
          "А кто-то чувствовал себя не гостем Аллаха, а просто очередным клиентом туристической компании.",
        ],
      },
      {
        heading: "Как появилась идея Independent Umrah",
        paragraphs: [
          "Именно тогда появилась мысль, которая позже стала iumrah: паломник должен зависеть не от группы, посредника или случайного сопровождающего, а иметь возможность пройти свою Умру самостоятельно, осознанно и с достойной поддержкой на каждом этапе.",
          "Так родилась идея Independent Umrah. Не самостоятельность в смысле «остаться одному». Наоборот. Самостоятельность означает свободу самому выбирать даты, перелёт, отель, уровень поездки и необходимые услуги — при этом иметь рядом систему, которая знает маршрут, предупреждает о важных моментах, помогает принимать решения и остаётся доступной тогда, когда действительно нужна помощь.",
        ],
      },
      {
        heading: "Что должна объединить iumrah",
        paragraphs: [
          "iumrah должна объединить весь путь паломника в одном месте: подготовку к поездке, бронирование, проживание, транспорт, сопровождение, Зиярат, связь, инструкции, Voice Guide и поддержку во время путешествия.",
          "Чтобы человек думал меньше о логистике и больше о причине, ради которой он приехал.",
        ],
      },
      {
        heading: "Почему именно Project",
        paragraphs: [
          "Мы хотим, чтобы технологии убирали сложность вокруг паломничества, но никогда не превращали само паломничество в обычный туристический продукт. Потому что человек, приезжающий в Мекку, — прежде всего гость Аллаха. И отношение к нему должно соответствовать этому.",
          "Поэтому iumrah называется именно Project. Это не просто компания, приложение или сервис, который однажды будет считаться завершённым. Это продолжающийся проект служения паломникам — проект, который должен становиться лучше с каждым новым человеком, совершающим Умру.",
          "Сегодня iumrah помогает организовать поездку. Завтра она должна стать системой, которая сопровождает паломника практически на всём его пути.",
        ],
      },
    ],
  },
  uz: {
    heroEyebrow: "IUMRAH PROJECT",
    heroTitle: "Nega iumrah yaratildi.",
    heroIntro:
      "iumrah yana bir turistik servis yaratish g‘oyasidan tug‘ilmadi. U Makkada ziyoratchilar yonida olingan haqiqiy tajribadan tug‘ildi.",
    heroTagline: ["Born in Makkah.", "Built for the Guests of Allah.", "Independent Umrah."],
    missionLabel: "Asosiy missiya",
    missionText:
      "Har bir insonga Umrani munosib, xotirjam va mustaqil tarzda ado etish imkonini berish — guruhga, ko‘plab vositachilarga to‘liq qaram bo‘lmasdan va to‘lovdan keyin unutilgandek his qilmasdan.",
    ctaBuild: "Umrangizni tuzing",
    ctaHome: "Bosh sahifaga qaytish",
    closing:
      "Inson Umra haqida o‘ylaganda shuni bilishi kerak: rasmiy ruxsatlar va davlat jarayonlari Nusukda, sokin va munosib safar uchun kerak bo‘ladigan qolgan hamma narsa esa iumrahda.",
    sections: [
      {
        heading: "Makkada tug‘ilgan loyiha",
        paragraphs: [
          "Makkada bir yildan ortiq vaqt davomida ziyoratchilar yonida bo‘lib, ularning yo‘lini ichidan kuzatar ekanman, bir xil hikoyalarni qayta-qayta eshitdim: odamlar ixlos bilan Umra qilish uchun kelishardi, agentliklarga ishonishardi, paket sotib olishardi va va’da qilingan g‘amxo‘rlikni kutishardi — ammo ko‘pincha joyiga kelgach, savol va muammolari bilan yolg‘iz qolishardi.",
        ],
        bullets: [
          "Ba’zilariga keyin nima qilish kerakligi tushuntirilmagan.",
          "Ba’zilarni va’da qilingandek kutib olishmagan.",
          "Ba’zilar yetarli yordam olmagan.",
          "Yana kimdir o‘zini Allohning mehmoni emas, oddiy turistik kompaniya mijozidek his qilgan.",
        ],
      },
      {
        heading: "Independent Umrah g‘oyasi qanday paydo bo‘ldi",
        paragraphs: [
          "Aynan o‘sha paytda keyinchalik iumrahga aylangan fikr tug‘ildi: ziyoratchi guruhga, vositachiga yoki tasodifiy kuzatuvchiga qaram bo‘lmasligi, balki Umrasini mustaqil, anglangan holda va har bosqichda munosib yordam bilan o‘tishi kerak.",
          "Shu tariqa Independent Umrah g‘oyasi tug‘ildi. Bu mustaqillik «yolg‘iz qolish» degani emas. Aksincha. Mustaqillik — sanani, parvozni, mehmonxonani, safar darajasini va kerakli xizmatlarni o‘zingiz tanlay olish, shu bilan birga yoningizda marshrutni biladigan, muhim lahzalar haqida ogohlantiradigan, qaror qabul qilishda yordam beradigan va kerak bo‘lgan paytda mavjud bo‘ladigan tizim bo‘lishidir.",
        ],
      },
      {
        heading: "iumrah nimani birlashtirishi kerak",
        paragraphs: [
          "iumrah ziyoratchining butun yo‘lini bitta joyda birlashtirishi kerak: safarga tayyorgarlik, bron qilish, joylashuv, transport, hamrohlik, Ziyorat, aloqa, ko‘rsatmalar, Voice Guide va safar davomida yordam.",
          "Shunda inson logistika haqida kamroq, bu yerga nima sababdan kelgani haqida ko‘proq o‘ylaydi.",
        ],
      },
      {
        heading: "Nega aynan Project",
        paragraphs: [
          "Biz texnologiyalar ziyorat atrofidagi murakkablikni kamaytirishini xohlaymiz, lekin ziyoratning o‘zini oddiy turistik mahsulotga aylantirishini hech qachon xohlamaymiz. Chunki Makkaga kelgan inson — avvalo Allohning mehmoni. Unga munosabat ham shunga mos bo‘lishi kerak.",
          "Shuning uchun iumrah aynan Project deb ataladi. Bu bir kun kelib yakunlangan deb hisoblanadigan oddiy kompaniya, ilova yoki servis emas. Bu ziyoratchilarga xizmat qilishning davom etuvchi loyihasi — har yangi Umra qilayotgan inson bilan yaxshilanib borishi kerak bo‘lgan loyiha.",
          "Bugun iumrah safarni tashkil qilishga yordam beradi. Ertaga esa u ziyoratchini deyarli butun yo‘li davomida kuzatib boradigan tizimga aylanishi kerak.",
        ],
      },
    ],
  },
  "uz-cyrl": {
    heroEyebrow: "IUMRAH PROJECT",
    heroTitle: "Нега iumrah яратилди.",
    heroIntro:
      "iumrah яна бир туристик сервис яратиш ғоясидан туғилмади. У Маккада зиёратчилар ёнида олинган ҳақиқий тажрибадан туғилди.",
    heroTagline: ["Born in Makkah.", "Built for the Guests of Allah.", "Independent Umrah."],
    missionLabel: "Асосий миссия",
    missionText:
      "Ҳар бир инсонга Умрани муносиб, хотиржам ва мустақил тарзда адо этиш имконини бериш — гуруҳга, кўплаб воситачиларга тўлиқ қарам бўлмасдан ва тўловдан кейин унутилгандек ҳис қилмасдан.",
    ctaBuild: "Умрангизни тузинг",
    ctaHome: "Бош саҳифага қайтиш",
    closing:
      "Инсон Умра ҳақида ўйлаганда шуни билиши керак: расмий рухсатлар ва давлат жараёнлари Nusukда, сокин ва муносиб сафар учун керак бўладиган қолган ҳамма нарса эса iumrahда.",
    sections: [
      {
        heading: "Маккада туғилган лойиҳа",
        paragraphs: [
          "Маккада бир йилдан ортиқ вақт давомида зиёратчилар ёнида бўлиб, уларнинг йўлини ичидан кузатар эканман, бир хил ҳикояларни қайта-қайта эшитдим: одамлар ихлос билан Умра қилиш учун келишарди, агентликларга ишонишарди, пакет сотиб олишарди ва ваъда қилинган ғамхўрликни кутишарди — аммо кўпинча жойига келгач, савол ва муаммолари билан ёлғиз қолишарди.",
        ],
        bullets: [
          "Баъзиларига кейин нима қилиш кераклиги тушунтирилмаган.",
          "Баъзиларни ваъда қилинганидек кутиб олишмаган.",
          "Баъзилар етарли ёрдам олмаган.",
          "Яна кимдир ўзини Аллоҳнинг меҳмони эмас, оддий туристик компания мижозидек ҳис қилган.",
        ],
      },
      {
        heading: "Independent Umrah ғояси қандай пайдо бўлди",
        paragraphs: [
          "Айнан ўша пайтда кейинчалик iumrahга айланган фикр туғилди: зиёратчи гуруҳга, воситачига ёки тасодифий кузатувчига қарам бўлмаслиги, балки Умрасини мустақил, англанган ҳолда ва ҳар босқичда муносиб ёрдам билан ўтиши керак.",
          "Шу тариқа Independent Umrah ғояси туғилди. Бу мустақиллик «ёлғиз қолиш» дегани эмас. Аксинча. Мустақиллик — санани, парвозни, меҳмонхонани, сафар даражасини ва керакли хизматларни ўзингиз танлай олиш, шу билан бирга ёнингизда маршрутни биладиган, муҳим лаҳзалар ҳақида огоҳлантирадиган, қарор қабул қилишда ёрдам берадиган ва керак бўлган пайтда мавжуд бўладиган тизим бўлишидир.",
        ],
      },
      {
        heading: "iumrah нимани бирлаштириши керак",
        paragraphs: [
          "iumrah зиёратчининг бутун йўлини битта жойда бирлаштириши керак: сафарга тайёргарлик, брон қилиш, жойлашув, транспорт, ҳамроҳлик, Зиёрат, алоқа, кўрсатмалар, Voice Guide ва сафар давомида ёрдам.",
          "Шунда инсон логистика ҳақида камроқ, бу ерга нима сабабдан келгани ҳақида кўпроқ ўйлайди.",
        ],
      },
      {
        heading: "Нега айнан Project",
        paragraphs: [
          "Биз технологиялар зиёрат атрофидаги мураккабликни камайтиришини хоҳлаймиз, лекин зиёратнинг ўзини оддий туристик маҳсулотга айлантиришини ҳеч қачон хоҳламаймиз. Чунки Маккага келган инсон — аввало Аллоҳнинг меҳмони. Унга муносабат ҳам шунга мос бўлиши керак.",
          "Шунинг учун iumrah айнан Project деб аталади. Бу бир кун келиб якунланган деб ҳисобланадиган оддий компания, илова ёки сервис эмас. Бу зиёратчиларга хизмат қилишнинг давом этувчи лойиҳаси — ҳар янги Умра қилаётган инсон билан яхшиланиб бориши керак бўлган лойиҳа.",
          "Бугун iumrah сафарни ташкил қилишга ёрдам беради. Эртага эса у зиёратчини деярли бутун йўли давомида кузатиб борадиган тизимга айланиши керак.",
        ],
      },
    ],
  },
  en: {
    heroEyebrow: "IUMRAH PROJECT",
    heroTitle: "Why iumrah was created.",
    heroIntro:
      "iumrah did not begin as an idea to launch another travel service. It came from real experience in Makkah, close to pilgrims and their journey.",
    heroTagline: ["Born in Makkah.", "Built for the Guests of Allah.", "Independent Umrah."],
    missionLabel: "Main mission",
    missionText:
      "To give every person the ability to perform Umrah with dignity, calm and independence — without full dependence on a group, layers of middlemen, or the feeling of being forgotten after payment.",
    ctaBuild: "Build your Umrah",
    ctaHome: "Back to home",
    closing:
      "When a person thinks about Umrah, they should know this: official permissions and state procedures are in Nusuk, and everything else needed for a calm and dignified journey is in iumrah.",
    sections: [
      {
        heading: "A project born in Makkah",
        paragraphs: [
          "After spending more than a year in Makkah, being close to pilgrims and watching their path from the inside, I kept hearing the same stories again and again: people arrived with sincere intention to perform Umrah, trusted agencies, bought packages and expected the care they had been promised — yet once on the ground, many were left alone with their questions and problems.",
        ],
        bullets: [
          "Some were not clearly told what to do next.",
          "Some were not met the way they had been promised.",
          "Some did not receive proper support.",
          "And some felt less like Guests of Allah and more like another customer of a travel company.",
        ],
      },
      {
        heading: "How the idea of Independent Umrah appeared",
        paragraphs: [
          "That is when the thought appeared which later became iumrah: a pilgrim should not depend entirely on a group, a middleman or a random escort, but should be able to go through Umrah independently, consciously and with worthy support at every stage.",
          "That is how the idea of Independent Umrah was born. Not independence in the sense of being left alone. Quite the opposite. Independence means the freedom to choose dates, flight, hotel, trip level and needed services — while still having a system beside you that knows the route, warns you about important moments, helps you make decisions and stays available when help is truly needed.",
        ],
      },
      {
        heading: "What iumrah should bring together",
        paragraphs: [
          "iumrah should bring the whole pilgrim journey into one place: preparation for the trip, booking, accommodation, transport, accompaniment, Ziyarat, connectivity, instructions, Voice Guide and support during the journey.",
          "So the person thinks less about logistics and more about the reason they came.",
        ],
      },
      {
        heading: "Why it is called Project",
        paragraphs: [
          "We want technology to remove complexity around pilgrimage, but never to turn the pilgrimage itself into an ordinary travel product. Because a person arriving in Makkah is, first of all, a Guest of Allah. The way they are treated should reflect that.",
          "That is why it is called iumrah Project. It is not only a company, an app or a service that will one day be considered finished. It is an ongoing project of serving pilgrims — a project that should become better with every new person performing Umrah.",
          "Today iumrah helps organize the journey. Tomorrow it should become a system that accompanies the pilgrim through almost the whole path.",
        ],
      },
    ],
  },
};

export function ProjectStoryPage({
  lang,
  mainSiteUrl,
}: {
  lang: Language;
  mainSiteUrl?: string;
}) {
  const content = storyPageCopy[lang];
  const buildHref = mainSiteUrl ? `${mainSiteUrl}/${lang}/build` : `/${lang}#build`;
  const homeHref = mainSiteUrl ? (lang === "en" ? "/" : `/${lang}`) : `/${lang}`;

  return (
    <main className="project-page">
      <section className="project-story-shell">
        <div className="project-story-hero-card">
          <div className="project-story-orbit project-story-orbit-a" aria-hidden="true" />
          <div className="project-story-orbit project-story-orbit-b" aria-hidden="true" />
          <div className="project-story-head">
            <p className="eyebrow project-story-eyebrow">{content.heroEyebrow}</p>
            <h1>{content.heroTitle}</h1>
            <p className="project-story-intro">{content.heroIntro}</p>
          </div>

          <div className="project-story-hero-grid">
            <div className="project-story-mission-card">
              <span className="project-story-mission-label">{content.missionLabel}</span>
              <p>{content.missionText}</p>
              <div className="project-story-tagline">
                {content.heroTagline.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="project-story-actions">
              <a className="project-story-button primary" href={buildHref}>
                {content.ctaBuild}
                <ArrowRightIcon />
              </a>
              <a className="project-story-button secondary" href={homeHref}>
                {content.ctaHome}
              </a>
            </div>
          </div>
        </div>

        <section className="project-story-content">
          {content.sections.map((section) => (
            <article className="project-story-section-card" key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>

        <section className="project-story-closing-card">
          <p className="eyebrow">IUMRAH PROJECT</p>
          <h2>{content.closing}</h2>
          <div className="project-story-tagline project-story-tagline-closing">
            {content.heroTagline.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
