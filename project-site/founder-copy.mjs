// Keep the two WhatsApp intents explicit. No auto-send or model data in links.
export const founderPhone='998508898856';
export const founderCopy={
  ru:{
    nav:'Основатель',contactShort:'Связаться',title:'От работы гидом до iumrah',
    name:'Абдулазиз',role:'Основатель iumrah',
    facts:[['4 года','жил в Саудовской Аравии'],['3 года','учился в университете Аль-Азхар в Египте'],['Больше года','ежедневно работает над iumrah']],
    bio:'Я из Узбекистана. Работал гидом в Саудовской Аравии, сопровождал паломников и сотрудничал с турагентствами. Говорю по-арабски.',
    mission:'Когда меняется рейс, семье нужно понимать, кто её встретит и как она доберётся до отеля. Я создаю iumrah, чтобы паломник видел весь путь, а организатор мог согласовать каждый этап поездки.',
    contactTitle:'Обсудим запуск в Узбекистане?',
    contactIntro:'Ищу партнёра для пилотных поездок и подключения первых агентств. На встрече разберём расходы на один заказ, бюджет запуска и условия сотрудничества на принципах исламского финансирования.',
    contactMain:'Обсудить запуск в WhatsApp',contactModel:'Запросить подробную модель',
    contactNote:'Откроется чат с Абдулазизом. Текст можно изменить перед отправкой. Подробная модель на 12 месяцев доступна по личному запросу.',
    hello:'Здравствуйте, Абдулазиз! Хочу обсудить запуск iumrah в Узбекистане и расчёт одной поездки. Когда удобно созвониться?',
    modelHello:'Здравствуйте, Абдулазиз! Пришлите, пожалуйста, подробную модель iumrah на 12 месяцев. Хочу обсудить расходы, привлечение клиентов и бюджет запуска.',
  },
  en:{
    nav:'Founder',contactShort:'Contact',title:'From guiding pilgrims to founding iumrah',
    name:'Abdulaziz',role:'Founder of iumrah',
    facts:[['4 years','living in Saudi Arabia'],['3 years','studying at Al-Azhar University in Egypt'],['Over a year','working on iumrah every day']],
    bio:'I’m from Uzbekistan. I worked as a guide in Saudi Arabia, accompanied pilgrims and worked with travel agencies. I speak conversational Arabic.',
    mission:'When a flight changes, a family needs to know who will meet them and how they will reach the hotel. I’m building iumrah so pilgrims can see the whole trip and organisers can coordinate each step.',
    contactTitle:'Let’s discuss the launch in Uzbekistan.',
    contactIntro:'I’m looking for a partner to pilot the first trips and bring agencies on board. We can review the cost of one booking, the launch budget and partnership terms based on Islamic finance principles.',
    contactMain:'Discuss the launch on WhatsApp',contactModel:'Request the detailed model',
    contactNote:'This opens a chat with Abdulaziz. Edit the message before sending. The detailed 12-month model is available on request.',
    hello:'Hello Abdulaziz! I would like to discuss the iumrah launch in Uzbekistan and the numbers behind one booking. When would be a good time to talk?',
    modelHello:'Hello Abdulaziz! Could you share the detailed 12-month iumrah model? I would like to discuss costs, customer acquisition and the launch budget.',
  },
  ar:{
    nav:'المؤسس',contactShort:'تواصل',title:'من إرشاد المعتمرين إلى تأسيس iumrah',
    name:'عبد العزيز',role:'مؤسس iumrah',
    facts:[['٤ سنوات','من الإقامة في المملكة العربية السعودية'],['٣ سنوات','من الدراسة في جامعة الأزهر بمصر'],['أكثر من عام','من العمل اليومي على تطوير iumrah']],
    bio:'أنا من أوزبكستان. عملت مرشدًا في السعودية، ورافقت المعتمرين وتعاونت مع شركات السياحة. وأتحدث العربية.',
    mission:'عندما يتغيّر موعد رحلة الطيران تحتاج العائلة إلى معرفة من سيستقبلها وكيف ستصل إلى الفندق. لهذا أعمل على تطوير iumrah ليرى المعتمر رحلته كاملة ويتمكن المنظّم من تنسيق كل مرحلة.',
    contactTitle:'لنتحدث عن الانطلاق في أوزبكستان',
    contactIntro:'أبحث عن شريك لتنفيذ الرحلات التجريبية الأولى وضمّ شركات العمرة. نناقش معًا تكلفة الحجز الواحد وميزانية الإطلاق وشروط الشراكة وفق مبادئ التمويل الإسلامي.',
    contactMain:'ناقش الإطلاق عبر واتساب',contactModel:'اطلب النموذج المالي المفصّل',
    contactNote:'ستفتح محادثة مع عبد العزيز. يمكنك تعديل الرسالة قبل إرسالها وطلب النموذج المفصّل لمدة 12 شهرًا مباشرة منه.',
    hello:'السلام عليكم عبد العزيز، أود مناقشة إطلاق iumrah في أوزبكستان وتكاليف الحجز الواحد. ما الوقت المناسب للاتصال؟',
    modelHello:'السلام عليكم عبد العزيز، أرجو إرسال النموذج المالي المفصّل لمشروع iumrah لمدة 12 شهرًا لمناقشة المصاريف وتكاليف اكتساب العملاء وميزانية الإطلاق.',
  },
};
export const founderWhatsApp=(locale,intent='project')=>
  `https://wa.me/${founderPhone}?text=${encodeURIComponent(founderCopy[locale][intent==='model'?'modelHello':'hello'])}`;
