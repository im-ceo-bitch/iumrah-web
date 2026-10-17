import type { LegacySiteLocale, SiteLocale } from "@/lib/site-i18n";

export type HelpCategory = "planning" | "booking" | "documents" | "changes" | "trip";
export type HelpArticle = {
  slug: string;
  category: HelpCategory;
  copy: Record<LegacySiteLocale, { title: string; summary: string; steps: string[] }>;
};

// Public informational guidance. Avoid fixed processing promises, provider rates or
// visa guarantees here: supplier and booking terms are authoritative.
export const helpArticles: HelpArticle[] = [
  {
    "slug": "how-to-book",
    "category": "planning",
    "copy": {
      "ru": {
        "title": "Как оформить индивидуальную Умру",
        "summary": "Выберите даты и состав поездки в конфигураторе. Отправка заявки ещё не означает, что услуги забронированы.",
        "steps": [
          "Откройте конфигуратор и укажите даты, число гостей и маршрут.",
          "Проверьте отели, рейсы, услуги и общую стоимость.",
          "Отправьте заявку и дождитесь подтверждения доступности."
        ]
      },
      "en": {
        "title": "How do I book a private Umrah?",
        "summary": "Select dates and trip details in the configurator. Submitting a request does not mean the services are booked.",
        "steps": [
          "Open the configurator and choose dates, travellers and route.",
          "Review hotels, flights, services and total price.",
          "Submit the request and wait for availability confirmation."
        ]
      },
      "uz": {
        "title": "Individual Umrani qanday bron qilish mumkin?",
        "summary": "Konfiguratorda sana va safar tarkibini tanlang. So‘rov yuborish xizmatlar bron qilinganini anglatmaydi.",
        "steps": [
          "Konfiguratorni ochib, sana, yo‘lovchilar soni va yo‘nalishni tanlang.",
          "Mehmonxona, reys, xizmatlar va umumiy narxni tekshiring.",
          "So‘rov yuboring va mavjudlik tasdig‘ini kuting."
        ]
      },
      "uz-Cyrl": {
        "title": "Индивидуал Умрани қандай брон қилиш мумкин?",
        "summary": "Конфигураторда сана ва сафар таркибини танланг. Сўров юбориш хизматлар брон қилинганини англатмайди.",
        "steps": [
          "Конфигураторни очиб, сана, йўловчилар сони ва йўналишни танланг.",
          "Меҳмонхона, рейс, хизматлар ва умумий нархни текширинг.",
          "Сўров юборинг ва мавжудлик тасдиғини кутинг."
        ]
      }
    }
  },
  {
    "slug": "package-inclusions",
    "category": "planning",
    "copy": {
      "ru": {
        "title": "Что входит в пакет?",
        "summary": "Точный состав зависит от выбранного предложения. Не считайте услугу включённой, если её нет в деталях пакета.",
        "steps": [
          "Откройте состав пакета перед отправкой заявки.",
          "Проверьте перелёт, питание, отели, трансфер, визу и гида по отдельности.",
          "Уточните дополнительные расходы в поддержке до оплаты."
        ]
      },
      "en": {
        "title": "What is included in my package?",
        "summary": "Inclusions vary by selected offer. Do not assume a service is included unless it appears in your package details.",
        "steps": [
          "Open the package breakdown before submitting a request.",
          "Check flights, meals, hotels, transfers, visa and guide separately.",
          "Ask support about any extra costs before paying."
        ]
      },
      "uz": {
        "title": "Paketga nimalar kiradi?",
        "summary": "Xizmatlar tarkibi tanlangan taklifga bog‘liq. Paket tafsilotida ko‘rsatilmagan xizmatni kiritilgan deb hisoblamang.",
        "steps": [
          "So‘rov yuborishdan oldin paket tarkibini oching.",
          "Reys, ovqatlanish, mehmonxona, transfer, viza va gidni alohida tekshiring.",
          "To‘lovdan oldin qo‘shimcha xarajatlarni yordam xizmatidan so‘rang."
        ]
      },
      "uz-Cyrl": {
        "title": "Пакетга нималар киради?",
        "summary": "Хизматлар таркиби танланган таклифга боғлиқ. Пакет тафсилотида кўрсатилмаган хизматни киритилган деб ҳисобламанг.",
        "steps": [
          "Сўров юборишдан олдин пакет таркибини очинг.",
          "Рейс, овқатланиш, меҳмонхона, трансфер, виза ва гидни алоҳида текширинг.",
          "Тўловдан олдин қўшимча харажатларни ёрдам хизматидан сўранг."
        ]
      }
    }
  },
  {
    "slug": "package-levels",
    "category": "planning",
    "copy": {
      "ru": {
        "title": "Чем отличаются уровни пакетов?",
        "summary": "Economy, Standard, Comfort и Luxury — категории выбора. Конкретные отели, питание и услуги определяются содержимым предложения.",
        "steps": [
          "Сравните отели и номера каждого уровня.",
          "Проверьте питание, трансфер и дополнительные услуги.",
          "Перед оплатой сверяйте итоговый состав, а не только название категории."
        ]
      },
      "en": {
        "title": "How do the package levels differ?",
        "summary": "Economy, Standard, Comfort and Luxury are selection tiers. The actual hotels, meals and services depend on the offer.",
        "steps": [
          "Compare hotels and room types for each tier.",
          "Check meals, transfers and optional services.",
          "Before paying, rely on the confirmed inclusions, not the tier name alone."
        ]
      },
      "uz": {
        "title": "Paket darajalari nimasi bilan farq qiladi?",
        "summary": "Economy, Standard, Comfort va Luxury — tanlash toifalari. Aniq mehmonxona, ovqat va xizmatlar taklif tarkibiga bog‘liq.",
        "steps": [
          "Har bir toifadagi mehmonxona va xona turini solishtiring.",
          "Ovqatlanish, transfer va qo‘shimcha xizmatlarni tekshiring.",
          "To‘lovdan oldin faqat toifa nomiga emas, tasdiqlangan tarkibga qarang."
        ]
      },
      "uz-Cyrl": {
        "title": "Пакет даражалари нимаси билан фарқ қилади?",
        "summary": "Economy, Standard, Comfort ва Luxury — танлаш тоифалари. Аниқ меҳмонхона, овқат ва хизматлар таклиф таркибига боғлиқ.",
        "steps": [
          "Ҳар бир тоифадаги меҳмонхона ва хона турини солиштиринг.",
          "Овқатланиш, трансфер ва қўшимча хизматларни текширинг.",
          "Тўловдан олдин фақат тоифа номига емас, тасдиқланган таркибга қаранг."
        ]
      }
    }
  },
  {
    "slug": "price-availability",
    "category": "planning",
    "copy": {
      "ru": {
        "title": "Окончательная ли указанная цена?",
        "summary": "До подтверждения доступности стоимость может измениться: тарифы авиакомпаний и отелей обновляются.",
        "steps": [
          "Проверьте валюту, количество гостей и итоговую сумму.",
          "Дождитесь проверки доступности выбранных услуг.",
          "Оплачивайте только сумму из актуального подтверждения и официальных инструкций."
        ]
      },
      "en": {
        "title": "Is the displayed price final?",
        "summary": "Before availability is confirmed, the price may change as airline and hotel rates are updated.",
        "steps": [
          "Check currency, traveller count and total amount.",
          "Wait for the selected services to be checked.",
          "Pay only the amount in the latest confirmation and official instructions."
        ]
      },
      "uz": {
        "title": "Ko‘rsatilgan narx yakuniymi?",
        "summary": "Mavjudlik tasdiqlanmaguncha narx o‘zgarishi mumkin: aviakompaniya va mehmonxona tariflari yangilanadi.",
        "steps": [
          "Valyuta, yo‘lovchilar soni va umumiy summani tekshiring.",
          "Tanlangan xizmatlarning mavjudligi tekshirilishini kuting.",
          "Faqat so‘nggi tasdiq va rasmiy ko‘rsatmadagi summani to‘lang."
        ]
      },
      "uz-Cyrl": {
        "title": "Кўрсатилган нарх якунийми?",
        "summary": "Мавжудлик тасдиқланмагунча нарх ўзгариши мумкин: авиакомпания ва меҳмонхона тарифлари янгиланади.",
        "steps": [
          "Валюта, йўловчилар сони ва умумий суммани текширинг.",
          "Танланган хизматларнинг мавжудлиги текширилишини кутинг.",
          "Фақат сўнгги тасдиқ ва расмий кўрсатмадаги суммани тўланг."
        ]
      }
    }
  },
  {
    "slug": "booking-status",
    "category": "booking",
    "copy": {
      "ru": {
        "title": "Когда бронирование подтверждено?",
        "summary": "Создание заявки и подтверждение бронирования — разные этапы. Ориентируйтесь на статус своей поездки.",
        "steps": [
          "После заявки дождитесь проверки доступности.",
          "Сверьте инструкции по оплате и запрошенным данным.",
          "Считайте поездку подтверждённой только после статуса «Оплачено и бронирование подтверждено»."
        ]
      },
      "en": {
        "title": "When is my booking confirmed?",
        "summary": "Request submission and booking confirmation are separate stages. Follow the status of your trip.",
        "steps": [
          "Wait for availability to be checked after submitting.",
          "Review payment instructions and requested details.",
          "Treat the trip as confirmed only when its status says “Paid and booking confirmed”."
        ]
      },
      "uz": {
        "title": "Bron qachon tasdiqlanadi?",
        "summary": "So‘rov yuborish va bron tasdig‘i — alohida bosqichlar. Safaringiz holatiga qarang.",
        "steps": [
          "So‘rovdan keyin mavjudlik tekshirilishini kuting.",
          "To‘lov ko‘rsatmalari va so‘ralgan ma’lumotlarni tekshiring.",
          "Faqat “To‘langan va bron tasdiqlangan” holatidan keyin safarni tasdiqlangan deb biling."
        ]
      },
      "uz-Cyrl": {
        "title": "Брон қачон тасдиқланади?",
        "summary": "Сўров юбориш ва брон тасдиғи — алоҳида босқичлар. Сафарингиз ҳолатига қаранг.",
        "steps": [
          "Сўровдан кейин мавжудлик текширилишини кутинг.",
          "Тўлов кўрсатмалари ва сўралган маълумотларни текширинг.",
          "Фақат “Тўланган ва брон тасдиқланган” ҳолатидан кейин сафарни тасдиқланган деб билинг."
        ]
      }
    }
  },
  {
    "slug": "how-to-pay",
    "category": "booking",
    "copy": {
      "ru": {
        "title": "Как безопасно оплатить поездку?",
        "summary": "Доступные способы оплаты и реквизиты должны отображаться в актуальных инструкциях к бронированию.",
        "steps": [
          "Дождитесь подтверждения доступности и суммы.",
          "Проверьте получателя, назначение и реквизиты в официальном канале iumrah.",
          "Сохраните подтверждение платежа и загрузите его, если об этом просит интерфейс."
        ]
      },
      "en": {
        "title": "How can I pay safely?",
        "summary": "Available payment methods and details should appear in your current booking instructions.",
        "steps": [
          "Wait for availability and the amount to be confirmed.",
          "Verify the payee, reference and details through the official iumrah channel.",
          "Keep your payment receipt and upload it if the booking flow requests it."
        ]
      },
      "uz": {
        "title": "Safar uchun qanday xavfsiz to‘lash mumkin?",
        "summary": "Amaldagi to‘lov usullari va rekvizitlar bron ko‘rsatmalarida ko‘rsatilishi kerak.",
        "steps": [
          "Mavjudlik va summa tasdiqlanishini kuting.",
          "Qabul qiluvchi va rekvizitlarni iumrah rasmiy kanali orqali tekshiring.",
          "To‘lov chekini saqlang va interfeys so‘rasa yuklang."
        ]
      },
      "uz-Cyrl": {
        "title": "Сафар учун қандай хавфсиз тўлаш мумкин?",
        "summary": "Амалдаги тўлов усуллари ва реквизитлар брон кўрсатмаларида кўрсатилиши керак.",
        "steps": [
          "Мавжудлик ва сумма тасдиқланишини кутинг.",
          "Қабул қилувчи ва реквизитларни iumrah расмий канали орқали текширинг.",
          "Тўлов чекини сақланг ва интерфейс сўраса юкланг."
        ]
      }
    }
  },
  {
    "slug": "payment-review",
    "category": "booking",
    "copy": {
      "ru": {
        "title": "Как узнать, что оплату проверили?",
        "summary": "Отправленный чек не равен подтверждённой оплате. Окончательное решение отражается в статусе бронирования.",
        "steps": [
          "Сохраните номер бронирования и платёжный документ.",
          "Проверяйте статус в разделе бронирований.",
          "Если статус долго не меняется, обратитесь в Care с номером заявки."
        ]
      },
      "en": {
        "title": "How do I know my payment was verified?",
        "summary": "Uploading a receipt is not the same as payment confirmation. Check your booking status for the result.",
        "steps": [
          "Keep the booking number and proof of payment.",
          "Check your status in Bookings.",
          "If the status does not change, contact Care with your booking number."
        ]
      },
      "uz": {
        "title": "To‘lov tekshirilganini qanday bilaman?",
        "summary": "Chek yuborilishi to‘lov tasdiqlanganini bildirmaydi. Natijani bron holatidan tekshiring.",
        "steps": [
          "Bron raqami va to‘lov hujjatini saqlang.",
          "Bronlar bo‘limida holatni kuzating.",
          "Holat o‘zgarmasa, bron raqami bilan Care xizmatiga murojaat qiling."
        ]
      },
      "uz-Cyrl": {
        "title": "Тўлов текширилганини қандай биламан?",
        "summary": "Чек юборилиши тўлов тасдиқланганини билдирмайди. Натижани брон ҳолатидан текширинг.",
        "steps": [
          "Брон рақами ва тўлов ҳужжатини сақланг.",
          "Бронлар бўлимида ҳолатни кузатинг.",
          "Ҳолат ўзгармаса, брон рақами билан Care хизматига мурожаат қилинг."
        ]
      }
    }
  },
  {
    "slug": "required-documents",
    "category": "documents",
    "copy": {
      "ru": {
        "title": "Какие документы понадобятся?",
        "summary": "Требования зависят от гражданства, правил въезда и конкретной поездки. Передавать документы нужно только через предусмотренный защищённый канал.",
        "steps": [
          "Уточните требования к паспорту и визе для своего гражданства.",
          "После соответствующего запроса заполните паспортные данные без ошибок.",
          "Проверьте написание имени и даты: они должны совпадать с паспортом."
        ]
      },
      "en": {
        "title": "Which documents will I need?",
        "summary": "Requirements depend on nationality, entry rules and trip details. Share documents only through the designated secure channel.",
        "steps": [
          "Check passport and visa rules for your nationality.",
          "Enter passport details carefully when prompted.",
          "Make sure names and dates match your passport exactly."
        ]
      },
      "uz": {
        "title": "Qanday hujjatlar kerak bo‘ladi?",
        "summary": "Talablar fuqarolik, kirish qoidalari va safarga bog‘liq. Hujjatlarni faqat belgilangan xavfsiz kanal orqali yuboring.",
        "steps": [
          "Fuqaroligingiz uchun pasport va viza talablarini tekshiring.",
          "So‘ralganda pasport ma’lumotlarini xatosiz kiriting.",
          "Ism va sanalar pasport bilan aynan mos bo‘lsin."
        ]
      },
      "uz-Cyrl": {
        "title": "Қандай ҳужжатлар керак бўлади?",
        "summary": "Талаблар фуқаролик, кириш қоидалари ва сафарга боғлиқ. Ҳужжатларни фақат белгиланган хавфсиз канал орқали юборинг.",
        "steps": [
          "Фуқаролигингиз учун паспорт ва виза талабларини текширинг.",
          "Сўралганда паспорт маълумотларини хатосиз киритинг.",
          "Исм ва саналар паспорт билан айнан мос бўлсин."
        ]
      }
    }
  },
  {
    "slug": "documents-ready",
    "category": "documents",
    "copy": {
      "ru": {
        "title": "Когда будут готовы билеты, виза и ваучеры?",
        "summary": "Готовность документов зависит от подтверждения услуг и оформления у поставщиков. Не считайте документ выданным до его получения.",
        "steps": [
          "Следите за статусом «Документы готовы».",
          "Проверьте пассажиров, даты, багаж и адрес отеля в выданных документах.",
          "При ошибке или отсутствии документа сразу обратитесь в Care."
        ]
      },
      "en": {
        "title": "When will tickets, visa and vouchers be ready?",
        "summary": "Documents depend on supplier processing and service confirmation. A document is not issued until you receive it.",
        "steps": [
          "Watch for “Documents ready” status.",
          "Check travellers, dates, luggage and hotel address in the issued documents.",
          "Contact Care immediately if anything is missing or incorrect."
        ]
      },
      "uz": {
        "title": "Bilet, viza va vaucherlar qachon tayyor bo‘ladi?",
        "summary": "Hujjatlar tayyorligi xizmatlar tasdig‘i va yetkazib beruvchiga bog‘liq. Hujjatni olmaguningizcha berilgan deb hisoblamang.",
        "steps": [
          "“Hujjatlar tayyor” holatini kuzating.",
          "Hujjatlardagi yo‘lovchi, sana, bagaj va mehmonxona manzilini tekshiring.",
          "Xato yoki yetishmayotgan hujjat bo‘lsa, darhol Care xizmatiga yozing."
        ]
      },
      "uz-Cyrl": {
        "title": "Билет, виза ва ваучерлар қачон тайёр бўлади?",
        "summary": "Ҳужжатлар тайёрлиги хизматлар тасдиғи ва йетказиб берувчига боғлиқ. Ҳужжатни олмагунингизча берилган деб ҳисобламанг.",
        "steps": [
          "“Ҳужжатлар тайёр” ҳолатини кузатинг.",
          "Ҳужжатлардаги йўловчи, сана, багаж ва меҳмонхона манзилини текширинг.",
          "Хато ёки етишмаётган ҳужжат бўлса, дарҳол Care хизматига ёзинг."
        ]
      }
    }
  },
  {
    "slug": "notifications-login",
    "category": "booking",
    "copy": {
      "ru": {
        "title": "Не пришёл код или уведомление",
        "summary": "Проверьте указанный контакт, папку спама и подключённые способы уведомления. Не сообщайте одноразовые коды другим людям.",
        "steps": [
          "Убедитесь, что телефон или email введены правильно.",
          "Проверьте сообщения и повторите запрос кода, если доступно.",
          "Если проблема сохраняется, свяжитесь с поддержкой и сообщите номер заявки, но не код."
        ]
      },
      "en": {
        "title": "I did not receive a code or update",
        "summary": "Check your contact details, spam folder and enabled notification methods. Never share one-time codes.",
        "steps": [
          "Confirm your phone or email is correct.",
          "Check messages and request another code if available.",
          "If the issue persists, contact support with your booking number, not your code."
        ]
      },
      "uz": {
        "title": "Kod yoki xabarnoma kelmadi",
        "summary": "Kontakt, spam jildi va yoqilgan xabarnoma usullarini tekshiring. Bir martalik kodni hech kimga bermang.",
        "steps": [
          "Telefon yoki email to‘g‘ri kiritilganini tekshiring.",
          "Xabarlarni tekshirib, imkon bo‘lsa kodni qayta so‘rang.",
          "Muammo davom etsa, kodni emas, bron raqamini yordam xizmatiga ayting."
        ]
      },
      "uz-Cyrl": {
        "title": "Код ёки хабарнома келмади",
        "summary": "Контакт, спам жилди ва ёқилган хабарнома усулларини текширинг. Бир марталик кодни ҳеч кимга берманг.",
        "steps": [
          "Телефон ёки email тўғри киритилганини текширинг.",
          "Хабарларни текшириб, имкон бўлса кодни қайта сўранг.",
          "Муаммо давом еца, кодни емас, брон рақамини ёрдам хизматига айтинг."
        ]
      }
    }
  },
  {
    "slug": "change-booking",
    "category": "changes",
    "copy": {
      "ru": {
        "title": "Как изменить даты или путешественников?",
        "summary": "Изменение зависит от тарифов поставщиков и этапа оформления. Самостоятельно менять билетные данные после выдачи нельзя.",
        "steps": [
          "Подготовьте номер бронирования и желаемые изменения.",
          "Свяжитесь с Care до покупки новых билетов или услуг.",
          "Получите расчёт возможной доплаты и подтверждение изменений."
        ]
      },
      "en": {
        "title": "How can I change dates or travellers?",
        "summary": "Changes depend on supplier fare rules and booking progress. Ticket details cannot simply be edited after issuance.",
        "steps": [
          "Prepare your booking number and requested changes.",
          "Contact Care before buying replacement services.",
          "Ask for the applicable fees and written confirmation."
        ]
      },
      "uz": {
        "title": "Sana yoki yo‘lovchilarni qanday o‘zgartiraman?",
        "summary": "O‘zgartirishlar yetkazib beruvchi tariflari va bron bosqichiga bog‘liq. Bilet berilgach ma’lumotni shunchaki tahrirlab bo‘lmaydi.",
        "steps": [
          "Bron raqami va kerakli o‘zgarishlarni tayyorlang.",
          "Yangi bilet yoki xizmat sotib olishdan oldin Care bilan bog‘laning.",
          "Qo‘shimcha to‘lov hisobini va o‘zgarish tasdig‘ini oling."
        ]
      },
      "uz-Cyrl": {
        "title": "Сана ёки йўловчиларни қандай ўзгартираман?",
        "summary": "Ўзгартиришлар йетказиб берувчи тарифлари ва брон босқичига боғлиқ. Билет берилгач маълумотни шунчаки таҳрирлаб бўлмайди.",
        "steps": [
          "Брон рақами ва керакли ўзгаришларни тайёрланг.",
          "Янги билет ёки хизмат сотиб олишдан олдин Care билан боғланинг.",
          "Қўшимча тўлов ҳисобини ва ўзгариш тасдиғини олинг."
        ]
      }
    }
  },
  {
    "slug": "cancellation-refund",
    "category": "changes",
    "copy": {
      "ru": {
        "title": "Как отменить поездку и запросить возврат?",
        "summary": "У авиабилетов, отелей и других услуг могут быть разные правила удержаний. Возврат не всегда равен полной сумме.",
        "steps": [
          "Прочитайте условия возврата и конкретные тарифы своего предложения.",
          "Отправьте запрос с номером бронирования через поддержку.",
          "Попросите письменный расчёт удержаний, способ и срок обработки возврата."
        ]
      },
      "en": {
        "title": "How do I cancel and request a refund?",
        "summary": "Flights, hotels and other services may have different cancellation charges. A refund may be less than the full amount.",
        "steps": [
          "Review the refund policy and the fare rules for your booking.",
          "Send support a cancellation request with your booking number.",
          "Request a written breakdown of deductions and refund processing details."
        ]
      },
      "uz": {
        "title": "Safarni bekor qilib, pulni qanday qaytaraman?",
        "summary": "Reys, mehmonxona va boshqa xizmatlarning bekor qilish shartlari turlicha. Qaytariladigan summa to‘liq bo‘lmasligi mumkin.",
        "steps": [
          "Qaytarish siyosati va bron tariflarini o‘qing.",
          "Bron raqami bilan yordam xizmatiga so‘rov yuboring.",
          "Ushlab qolinadigan summa, qaytarish usuli va muddatini yozma so‘rang."
        ]
      },
      "uz-Cyrl": {
        "title": "Сафарни бекор қилиб, пулни қандай қайтараман?",
        "summary": "Рейс, меҳмонхона ва бошқа хизматларнинг бекор қилиш шартлари турлича. Қайтариладиган сумма тўлиқ бўлмаслиги мумкин.",
        "steps": [
          "Қайтариш сиёсати ва брон тарифларини ўқинг.",
          "Брон рақами билан ёрдам хизматига сўров юборинг.",
          "Ушлаб қолинадиган сумма, қайтариш усули ва муддатини ёзма сўранг."
        ]
      }
    }
  },
  {
    "slug": "visa-refusal",
    "category": "changes",
    "copy": {
      "ru": {
        "title": "Что делать при отказе в визе?",
        "summary": "Решение о визе принимают уполномоченные органы. Возможность возврата других услуг зависит от их условий.",
        "steps": [
          "Сообщите в Care об отказе и приложите официальное уведомление.",
          "Не отменяйте остальные услуги наугад — уточните последствия.",
          "Попросите разбор доступных замен и возможного возврата по каждому компоненту."
        ]
      },
      "en": {
        "title": "What if my visa is refused?",
        "summary": "Visa decisions are made by the competent authorities. Refunds for other services depend on their conditions.",
        "steps": [
          "Notify Care and provide the official refusal notice.",
          "Ask about consequences before cancelling other services.",
          "Request available alternatives and a component-by-component refund assessment."
        ]
      },
      "uz": {
        "title": "Viza rad etilsa nima qilaman?",
        "summary": "Viza bo‘yicha qarorni vakolatli idoralar qabul qiladi. Boshqa xizmatlar bo‘yicha qaytarish ularning shartlariga bog‘liq.",
        "steps": [
          "Rasmiy rad javobini Care xizmatiga yuboring.",
          "Boshqa xizmatlarni bekor qilishdan oldin oqibatlarini aniqlang.",
          "Muqobil variantlar va har bir xizmat bo‘yicha qaytarishni so‘rang."
        ]
      },
      "uz-Cyrl": {
        "title": "Виза рад этилса нима қиламан?",
        "summary": "Виза бўйича қарорни ваколатли идоралар қабул қилади. Бошқа хизматлар бўйича қайтариш уларнинг шартларига боғлиқ.",
        "steps": [
          "Расмий рад жавобини Care хизматига юборинг.",
          "Бошқа хизматларни бекор қилишдан олдин оқибатларини аниқланг.",
          "Муқобил вариантлар ва ҳар бир хизмат бўйича қайтаришни сўранг."
        ]
      }
    }
  },
  {
    "slug": "airport-pickup",
    "category": "trip",
    "copy": {
      "ru": {
        "title": "Кто встретит меня в аэропорту?",
        "summary": "Контакт водителя и место встречи должны быть указаны в подтверждённых деталях трансфера, если он входит в пакет.",
        "steps": [
          "Перед вылетом проверьте трансфер и контакт встречающего.",
          "Уточните терминал, выход и место встречи.",
          "Если информации нет, обратитесь в Care до отправления."
        ]
      },
      "en": {
        "title": "Who meets me at the airport?",
        "summary": "If airport transfer is included, the confirmed transfer details should state the pickup point and driver contact.",
        "steps": [
          "Check transfer and pickup details before departure.",
          "Confirm terminal, exit and meeting point.",
          "Contact Care before leaving if any details are missing."
        ]
      },
      "uz": {
        "title": "Aeroportda kim kutib oladi?",
        "summary": "Transfer paketga kirsa, tasdiqlangan tafsilotlarda kutib olish joyi va haydovchi kontakti bo‘lishi kerak.",
        "steps": [
          "Uchishdan oldin transfer va haydovchi ma’lumotini tekshiring.",
          "Terminal, chiqish eshigi va uchrashuv joyini aniqlang.",
          "Ma’lumot yetishmasa, jo‘nashdan oldin Care ga murojaat qiling."
        ]
      },
      "uz-Cyrl": {
        "title": "Аэропортда ким кутиб олади?",
        "summary": "Трансфер пакетга кирса, тасдиқланган тафсилотларда кутиб олиш жойи ва ҳайдовчи контакти бўлиши керак.",
        "steps": [
          "Учишдан олдин трансфер ва ҳайдовчи маълумотини текширинг.",
          "Терминал, чиқиш ешиги ва учрашув жойини аниқланг.",
          "Маълумот йетишмаса, жўнашдан олдин Care га мурожаат қилинг."
        ]
      }
    }
  },
  {
    "slug": "guide-contact",
    "category": "trip",
    "copy": {
      "ru": {
        "title": "Как связаться с гидом?",
        "summary": "Формат сопровождения зависит от выбранного пакета. Контакты предоставляются для подтверждённых услуг.",
        "steps": [
          "Проверьте, включён ли гид в ваш пакет.",
          "Найдите контакт в подтверждении поездки или уточните у Care.",
          "При срочном вопросе по маршруту используйте доступные каналы поддержки."
        ]
      },
      "en": {
        "title": "How do I contact my guide?",
        "summary": "Guidance depends on the selected package. Contacts are provided for confirmed services.",
        "steps": [
          "Check whether guide support is included.",
          "Find the contact in your trip confirmation or ask Care.",
          "For urgent itinerary issues, use the available support channels."
        ]
      },
      "uz": {
        "title": "Gid bilan qanday bog‘lanaman?",
        "summary": "Hamrohlik turi tanlangan paketga bog‘liq. Kontaktlar tasdiqlangan xizmatlar uchun beriladi.",
        "steps": [
          "Paketda gid xizmati borligini tekshiring.",
          "Kontaktni safar tasdig‘idan toping yoki Care dan so‘rang.",
          "Yo‘nalishdagi shoshilinch savol uchun mavjud yordam kanallaridan foydalaning."
        ]
      },
      "uz-Cyrl": {
        "title": "Гид билан қандай боғланаман?",
        "summary": "Ҳамроҳлик тури танланган пакетга боғлиқ. Контактлар тасдиқланган хизматлар учун берилади.",
        "steps": [
          "Пакетда гид хизмати борлигини текширинг.",
          "Контактни сафар тасдиғидан топинг ёки Care дан сўранг.",
          "Йўналишдаги шошилинч савол учун мавжуд ёрдам каналларидан фойдаланинг."
        ]
      }
    }
  },
  {
    "slug": "flight-disruption",
    "category": "trip",
    "copy": {
      "ru": {
        "title": "Что делать при задержке или отмене рейса?",
        "summary": "За статус и перевозку отвечает авиакомпания. Изменения рейса могут повлиять на трансфер и заселение.",
        "steps": [
          "Проверьте статус непосредственно у авиакомпании или аэропорта.",
          "Сохраните уведомление об изменении и данные брони.",
          "Сообщите в Care, чтобы согласовать связанные услуги, если они включены."
        ]
      },
      "en": {
        "title": "What if my flight is delayed or cancelled?",
        "summary": "The airline controls flight operation. A disruption may also affect pickup and hotel check-in.",
        "steps": [
          "Check the latest flight status with the airline or airport.",
          "Keep disruption notices and booking details.",
          "Tell Care so included connecting services can be coordinated."
        ]
      },
      "uz": {
        "title": "Reys kechiksa yoki bekor qilinsa nima qilaman?",
        "summary": "Reys uchun aviakompaniya javobgar. O‘zgarish transfer va mehmonxonaga joylashishga ham ta’sir qilishi mumkin.",
        "steps": [
          "Reys holatini aviakompaniya yoki aeroportdan tekshiring.",
          "O‘zgarish xabari va bron ma’lumotini saqlang.",
          "Paketdagi bog‘liq xizmatlarni moslash uchun Care ga xabar bering."
        ]
      },
      "uz-Cyrl": {
        "title": "Рейс кечикса ёки бекор қилинса нима қиламан?",
        "summary": "Рейс учун авиакомпания жавобгар. Ўзгариш трансфер ва меҳмонхонага жойлашишга ҳам та’сир қилиши мумкин.",
        "steps": [
          "Рейс ҳолатини авиакомпания ёки аеропортдан текширинг.",
          "Ўзгариш хабари ва брон маълумотини сақланг.",
          "Пакетдаги боғлиқ хизматларни мослаш учун Care га хабар беринг."
        ]
      }
    }
  },
  {
    "slug": "hotel-checkin",
    "category": "trip",
    "copy": {
      "ru": {
        "title": "Что делать, если отель не заселяет?",
        "summary": "Попросите отель назвать причину и проверьте ваучер. Не оплачивайте повторно тот же номер без согласования.",
        "steps": [
          "Покажите паспорт и актуальное подтверждение отеля.",
          "Уточните у стойки регистрации причину отказа.",
          "Свяжитесь с Care и отправьте название отеля, время и номер бронирования."
        ]
      },
      "en": {
        "title": "What if the hotel cannot check me in?",
        "summary": "Ask the hotel for the reason and check your voucher. Do not pay again for the same room without clarification.",
        "steps": [
          "Show your passport and current hotel confirmation.",
          "Ask the front desk for the reason.",
          "Contact Care with the hotel name, time and booking number."
        ]
      },
      "uz": {
        "title": "Mehmonxona joylashtirmasa nima qilaman?",
        "summary": "Mehmonxonadan sababini so‘rang va vaucherni tekshiring. Kelishmasdan bir xona uchun qayta to‘lamang.",
        "steps": [
          "Pasport va amaldagi mehmonxona tasdig‘ini ko‘rsating.",
          "Qabulxonadan sababini aniqlang.",
          "Mehmonxona nomi, vaqt va bron raqami bilan Care ga yozing."
        ]
      },
      "uz-Cyrl": {
        "title": "Меҳмонхона жойлаштирмаса нима қиламан?",
        "summary": "Меҳмонхонадан сабабини сўранг ва ваучерни текширинг. Келишмасдан бир хона учун қайта тўламанг.",
        "steps": [
          "Паспорт ва амалдаги меҳмонхона тасдиғини кўрсатинг.",
          "Қабулхонадан сабабини аниқланг.",
          "Меҳмонхона номи, вақт ва брон рақами билан Care га ёзинг."
        ]
      }
    }
  },
  {
    "slug": "driver-missing",
    "category": "trip",
    "copy": {
      "ru": {
        "title": "Что делать, если водитель не приехал?",
        "summary": "Сначала проверьте точку встречи и контакт из подтверждённого трансфера.",
        "steps": [
          "Убедитесь, что вы в правильном терминале и на нужном выходе.",
          "Свяжитесь с водителем по указанному контакту.",
          "Если не получилось, сообщите Care своё местоположение и номер бронирования."
        ]
      },
      "en": {
        "title": "What if my driver does not arrive?",
        "summary": "First check the meeting point and contact in your confirmed transfer details.",
        "steps": [
          "Make sure you are at the correct terminal and exit.",
          "Contact the driver using the provided details.",
          "If unresolved, tell Care your location and booking number."
        ]
      },
      "uz": {
        "title": "Haydovchi kelmasa nima qilaman?",
        "summary": "Avval tasdiqlangan transferdagi uchrashuv joyi va kontaktni tekshiring.",
        "steps": [
          "To‘g‘ri terminal va chiqish eshigida ekaningizni tekshiring.",
          "Ko‘rsatilgan raqam orqali haydovchiga bog‘laning.",
          "Muammo hal bo‘lmasa, joylashuvingiz va bron raqamingizni Care ga yuboring."
        ]
      },
      "uz-Cyrl": {
        "title": "Ҳайдовчи келмаса нима қиламан?",
        "summary": "Аввал тасдиқланган трансфердаги учрашув жойи ва контактни текширинг.",
        "steps": [
          "Тўғри терминал ва чиқиш ешигида еканингизни текширинг.",
          "Кўрсатилган рақам орқали ҳайдовчига боғланинг.",
          "Муаммо ҳал бўлмаса, жойлашувингиз ва брон рақамингизни Care га юборинг."
        ]
      }
    }
  }
];

export function helpLanguage(locale: SiteLocale): LegacySiteLocale {
  return locale === "ru" || locale === "en" || locale === "uz" || locale === "uz-Cyrl" ? locale : "en";
}

export function getHelpArticle(slug: string) {
  return helpArticles.find((article) => article.slug === slug);
}

export const helpCategories: HelpCategory[] = ["planning", "booking", "documents", "changes", "trip"];
