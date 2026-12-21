import {escape,sectionHeading,button,platform} from './components.mjs';

// Public technology references, not independent validation of iumrah itself.
// Google article dated 13 November 2025; source checked 21 December 2026.
export const technologySources={
  rust:'https://blog.google/security/rust-in-android-move-fast-fix-things/',
  swift:'https://developer.apple.com/documentation/swiftui/',
};
export const technologyCopy={
 en:{
  nav:'Technology',title:'Technology built around the journey.',intro:'A shared service architecture for traveler experiences and agency operations, with the web presentation isolated from booking transactions.',
  architecture:'Platform architecture',architectureNote:'Architecture described by the founder; the supplied web code confirms the web client and its backend service boundary. Native apps and Rust backend require separate source and deployment review.',
  channels:[['iumrah Web','Next.js · TypeScript','Booking interfaces and service access'],['iumrah iOS','SwiftUI','Native pilgrim experience'],['iumrah Business','SwiftUI','Agency management and group workflows']],
  backend:'Kepler Backend · Rust',backendText:'Shared orchestration, service rules and API boundary',layers:[['Dynamic packages','Flights, accommodation, transport and route coordination'],['Business operations','Bookings, groups, documents and notifications'],['Provider services','Supplier and payment integrations, subject to availability and authorization']],
  rustTitle:'Why Rust matters',rustBody:'Rust helps prevent many memory-safety mistakes while giving engineers low-level control of resources. It does not remove the need for secure architecture, code review, performance testing or protection against other classes of vulnerability.',
  swiftTitle:'Native Apple experiences',swiftBody:'SwiftUI is Apple’s declarative framework for building adaptive native interfaces. The founder describes the pilgrim and business iOS apps as SwiftUI-based; their source and release status have not been independently audited here.',swiftLink:'Apple · SwiftUI documentation',
  researchTitle:'Evidence from Android',researchScope:'Google security engineering report · 13 November 2025',lines:'Approximate Rust lines in Android',issue:'Potential memory-safety flaw identified and fixed before public release',researchNote:'These observations concern Android’s implementation, not iumrah’s code or a universal error rate. They are not proof that any individual Rust product is vulnerability-free.',researchLink:'Read Google’s original report',
  readinessTitle:'See the infrastructure at work.',readinessIntro:'Separate the demonstrations visitors can use today from the commercial environment and the evidence needed for investment diligence.',
  sandboxTitle:'Sandbox & presentation',sandboxText:'Explore deterministic examples with sample data. Configure a route, agency operations or financial assumptions without submitting a booking or transferring money.',sandboxLinks:['Try package simulator','Explore agency model','Explore financial model'],sandboxNote:'These public simulators do not call booking services. The web code also supports sandbox rate indicators; separate application sandbox deployment and its isolation have not been independently verified.',
  prodTitle:'Production platform',prodText:'Open the public booking-platform addresses from the supplied repository. Its web application contains booking/configurator paths and a dedicated backend service binding.',prodLinks:['Open iumrah.app','Open iumrah.uz'],prodNote:'Public web and store links are exploration paths, not evidence of current uptime, payment readiness, supplier contracts or full commercial launch.',
  evidenceTitle:'Readiness and verification',evidence:[['Present in supplied web code','Booking/configurator interfaces, backend service routing and test-rate indicators.'],['Technology described by the founder','Rust service core, SwiftUI applications and separate sandbox/production environments.'],['To verify during diligence','Native and server source/builds, deployed environment separation, real supplier/payment availability, data protection and load/security results.']],
  disclosure:'This is a product architecture presentation, not an external technical audit. A completion percentage, assessed development value and commercial launch date require separate evidence.',
 },
 ru:{
  nav:'Технологии',title:'Технологии, созданные вокруг поездки.',intro:'Единая сервисная архитектура для паломников и агентств. Презентационный сайт изолирован от транзакций платформы бронирования.',
  architecture:'Архитектура платформы',architectureNote:'Архитектура описана основателем; предоставленный веб-код подтверждает веб-клиент и границу его взаимодействия с бэкендом. Нативные приложения и Rust-бэкенд требуют отдельной проверки исходников и развёртывания.',
  channels:[['iumrah Web','Next.js · TypeScript','Интерфейсы бронирования и доступ к сервисам'],['iumrah iOS','SwiftUI','Нативный интерфейс паломника'],['iumrah Business','SwiftUI','Управление агентством и группами']],
  backend:'Kepler Backend · Rust',backendText:'Единая оркестрация, сервисные правила и API',layers:[['Динамические пакеты','Рейсы, проживание, транспорт и координация маршрутов'],['Бизнес-операции','Бронирования, группы, документы и уведомления'],['Сервисы поставщиков','Интеграции услуг и платежей при наличии доступа и разрешений']],
  rustTitle:'Почему Rust',rustBody:'Rust помогает предотвращать многие ошибки безопасности памяти и даёт разработчикам контроль над ресурсами. Это не отменяет необходимость безопасной архитектуры, проверки кода, тестов производительности и защиты от других классов уязвимостей.',
  swiftTitle:'Нативные интерфейсы Apple',swiftBody:'SwiftUI — декларативный фреймворк Apple для адаптивных нативных интерфейсов. По данным основателя, на нём созданы iOS-приложения паломника и агентства; их исходники и статус релизов здесь независимо не проверены.',swiftLink:'Документация Apple · SwiftUI',
  researchTitle:'Опыт Android',researchScope:'Отчёт команды безопасности Google · 13 ноября 2025',lines:'Строк Rust в Android (приблизительно)',issue:'Потенциальная уязвимость безопасности памяти, обнаруженная и устранённая до публичного релиза',researchNote:'Эти наблюдения относятся к реализации Android, а не к коду iumrah или универсальному показателю ошибок. Они не подтверждают отсутствие уязвимостей в любом продукте на Rust.',researchLink:'Оригинальный отчёт Google',
  readinessTitle:'Инфраструктура в действии.',readinessIntro:'Разделяем демонстрации, доступные посетителю, коммерческую среду и доказательства, необходимые для инвестиционной проверки.',
  sandboxTitle:'Sandbox и демонстрации',sandboxText:'Изучите сценарии с условными данными: настройте маршрут, работу агентства и финансовые параметры без создания бронирования или перевода денег.',sandboxLinks:['Попробовать конструктор поездки','Изучить модель агентства','Изучить финансовую модель'],sandboxNote:'Публичные симуляторы не обращаются к сервисам бронирования. Веб-код также поддерживает обозначение тестовых тарифов; отдельное развёртывание рабочего sandbox и его изоляция независимо не проверены.',
  prodTitle:'Production-платформа',prodText:'Откройте публичные адреса платформы бронирования из предоставленного репозитория. В её веб-приложении есть интерфейсы бронирования и конфигуратора, а также отдельное подключение к бэкенду.',prodLinks:['Открыть iumrah.app','Открыть iumrah.uz'],prodNote:'Ссылки на веб-платформу и магазины приложений позволяют изучить продукт, но не подтверждают текущую доступность, готовность платежей, договоры поставщиков или полноценный коммерческий запуск.',
  evidenceTitle:'Готовность и проверка',evidence:[['Есть в предоставленном веб-коде','Интерфейсы бронирования и конфигуратора, маршрутизация к бэкенду, обозначение тестовых тарифов.'],['Технологии по данным основателя','Ядро на Rust, приложения SwiftUI, отдельные среды sandbox и production.'],['Предстоит подтвердить при проверке','Исходники и сборки нативных приложений и сервера, изоляцию развёрнутых сред, реальную доступность поставщиков и платежей, защиту данных, результаты нагрузочного тестирования и аудита безопасности.']],
  disclosure:'Это презентация продуктовой архитектуры, не внешний технический аудит. Процент готовности, оценка стоимости разработки и дата коммерческого запуска требуют отдельных подтверждений.',
 },
 ar:{
  nav:'التقنية',title:'تقنية تتمحور حول الرحلة.',intro:'بنية خدمات مشتركة للمعتمرين وشركات السياحة، مع فصل موقع العرض عن معاملات الحجز.',
  architecture:'بنية المنصة',architectureNote:'البنية كما وصفها المؤسس؛ يؤكد كود الويب المقدّم وجود تطبيق الويب وحدود اتصاله بالخادم. تحتاج التطبيقات الأصلية وخادم Rust إلى مراجعة مستقلة للكود والنشر.',
  channels:[['iumrah Web','Next.js · TypeScript','واجهات الحجز والوصول إلى الخدمات'],['iumrah iOS','SwiftUI','تجربة أصلية للمعتمر'],['iumrah Business','SwiftUI','إدارة الشركات والمجموعات']],
  backend:'Kepler Backend · Rust',backendText:'تنسيق مشترك وقواعد الخدمات وواجهة API',layers:[['الباقات الديناميكية','الطيران والإقامة والنقل وتنسيق المسارات'],['عمليات الشركات','الحجوزات والمجموعات والوثائق والإشعارات'],['خدمات الموردين','تكاملات الخدمات والدفع عند توفرها والترخيص بها']],
  rustTitle:'لماذا Rust؟',rustBody:'تساعد Rust على منع كثير من أخطاء سلامة الذاكرة وتمنح المطورين تحكمًا في الموارد. ولا تغني عن التصميم الآمن ومراجعة الكود واختبارات الأداء والحماية من أنواع الثغرات الأخرى.',
  swiftTitle:'واجهات Apple الأصلية',swiftBody:'SwiftUI إطار تصريحي من Apple لإنشاء واجهات أصلية متكيفة. وفقًا للمؤسس، تعتمد عليه تطبيقات iOS للمعتمرين والشركات؛ لم تخضع أكوادها وحالة إصدارها لتدقيق مستقل هنا.',swiftLink:'وثائق Apple · SwiftUI',
  researchTitle:'تجربة Android',researchScope:'تقرير فريق أمن Google · 13 نوفمبر 2025',lines:'أسطر Rust في Android تقريبًا',issue:'ثغرة محتملة في سلامة الذاكرة اكتُشفت وأُصلحت قبل الإصدار العام',researchNote:'تتعلق هذه الملاحظات بتنفيذ Android، وليست نتائج لكود iumrah أو معدلًا عامًا للأخطاء. ولا تثبت خلو أي منتج مكتوب بلغة Rust من الثغرات.',researchLink:'اقرأ تقرير Google الأصلي',
  readinessTitle:'شاهد البنية التحتية عمليًا.',readinessIntro:'نفصل بين العروض التي يمكن للزائر تجربتها والبيئة التجارية والأدلة اللازمة للفحص الاستثماري.',
  sandboxTitle:'البيئة التجريبية والعروض',sandboxText:'استكشف سيناريوهات ببيانات افتراضية. اضبط المسار وعمليات الشركة والافتراضات المالية دون إنشاء حجز أو تحويل أموال.',sandboxLinks:['جرّب محاكي الرحلة','استكشف نموذج الشركة','استكشف النموذج المالي'],sandboxNote:'لا تتصل هذه المحاكيات العامة بخدمات الحجز. يدعم كود الويب أيضًا مؤشرات أسعار الاختبار؛ لم يتم التحقق بصورة مستقلة من نشر بيئة تجريبية منفصلة وعزلها.',
  prodTitle:'منصة الإنتاج',prodText:'افتح عناوين منصة الحجز العامة من المستودع المقدّم. يحتوي تطبيق الويب على واجهات الحجز وإعداد الرحلات وربط مستقل بخدمة الخادم.',prodLinks:['افتح iumrah.app','افتح iumrah.uz'],prodNote:'روابط الويب ومتاجر التطبيقات للاستكشاف، وليست إثباتًا للتوفر الحالي أو جاهزية الدفع أو عقود الموردين أو الإطلاق التجاري الكامل.',
  evidenceTitle:'الجاهزية والتحقق',evidence:[['موجود في كود الويب المقدّم','واجهات الحجز وإعداد الرحلات، توجيه الطلبات إلى الخادم ومؤشرات أسعار الاختبار.'],['تقنية موصوفة من المؤسس','محرك Rust وتطبيقات SwiftUI وبيئتا اختبار وإنتاج منفصلتان.'],['يتطلب التحقق أثناء الفحص','أكواد وبناء التطبيقات والخادم، عزل البيئات المنشورة، التوفر الفعلي للموردين والدفع، حماية البيانات ونتائج اختبارات الأحمال والأمن.']],
  disclosure:'هذا عرض للبنية التقنية للمنتج وليس تدقيقًا تقنيًا خارجيًا. تتطلب نسبة الإنجاز وتقييم تكلفة التطوير وتاريخ الإطلاق التجاري أدلة منفصلة.',
 }
};
export function technologySection(locale){
  const t=technologyCopy[locale];
  return `<section class="section technology-section" id="technology">
    ${sectionHeading(t.title,t.intro)}
    <div class="panel tech-architecture">
      <h3>${escape(t.architecture)}</h3>
      <div class="tech-channels">${t.channels.map(([name,stack,detail])=>`<div class="tech-node"><strong dir="ltr">${escape(name)}</strong><span dir="ltr">${escape(stack)}</span><p>${escape(detail)}</p></div>`).join('')}</div>
      <span class="package-connector" aria-hidden="true"></span>
      <div class="package-engine tech-engine"><h3 dir="ltr">${escape(t.backend)}</h3><p>${escape(t.backendText)}</p></div>
      <span class="package-connector" aria-hidden="true"></span>
      <div class="tech-channels">${t.layers.map(([name,detail])=>`<div class="tech-node"><strong>${escape(name)}</strong><p>${escape(detail)}</p></div>`).join('')}</div>
      <p class="tech-note">${escape(t.architectureNote)}</p>
    </div>
    <div class="tech-stack-grid">
      <article class="finance-card"><h3>${escape(t.rustTitle)}</h3><p>${escape(t.rustBody)}</p></article>
      <article class="finance-card"><h3>${escape(t.swiftTitle)}</h3><p>${escape(t.swiftBody)}</p><a class="tech-source" href="${technologySources.swift}">${escape(t.swiftLink)}</a></article>
    </div>
    <article class="tech-research finance-card"><div><h3>${escape(t.researchTitle)}</h3><p>${escape(t.researchScope)}</p></div><div class="tech-research-stats"><div><strong dir="ltr">≈${escape(new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale).format(5000000))}</strong><p>${escape(t.lines)}</p></div><div><strong dir="ltr">1</strong><p>${escape(t.issue)}</p></div></div><p class="tech-note">${escape(t.researchNote)}</p><a class="tech-source" href="${technologySources.rust}">${escape(t.researchLink)}</a></article>
    <div class="tech-readiness" id="readiness">${sectionHeading(t.readinessTitle,t.readinessIntro)}
      <div class="tech-env-grid">
        <article class="finance-card tech-sandbox"><h3>${escape(t.sandboxTitle)}</h3><p>${escape(t.sandboxText)}</p><div class="tech-env-actions">${t.sandboxLinks.map((label,i)=>button(label,['#package-demo','#agency-demo','#economics'][i],'secondary')).join('')}</div><p class="tech-note">${escape(t.sandboxNote)}</p></article>
        <article class="finance-card tech-production"><h3>${escape(t.prodTitle)}</h3><p>${escape(t.prodText)}</p><div class="tech-env-actions">${button(t.prodLinks[0],platform,'primary')}${button(t.prodLinks[1],'https://iumrah.uz/','secondary')}</div><p class="tech-note">${escape(t.prodNote)}</p></article>
      </div>
      <div class="finance-card tech-evidence"><h3>${escape(t.evidenceTitle)}</h3><dl>${t.evidence.map(([label,detail])=>`<div><dt>${escape(label)}</dt><dd>${escape(detail)}</dd></div>`).join('')}</dl><p class="tech-note">${escape(t.disclosure)}</p></div>
    </div>
  </section>`;
}
