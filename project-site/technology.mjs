// Keep a product evidence section in place of the old technical appendix.
import {escape,platform} from './components.mjs';
import {content} from './content.mjs';

export const questions={
  ru:[
    ['Что можно проверить сегодня?', 'На сайте бронирования можно посмотреть продукт. Здесь можно собрать пример поездки и проверить расчёты без оплаты. Все показанные объёмы продаж и подписки — сценарии. Фактическая выручка в них не заявлена.'],
    ['Как проверить спрос?', 'Для прямых заказов будем сравнивать стоимость привлечения с суммой, которая остаётся после оплаты услуг и обработки платежа. Для агентства главный сигнал — продление платной подписки.'],
    ['Кто отвечает за поездку и возврат?', 'До приёма оплаты нужно закрепить в договоре организатора, получателя платежа и порядок возврата. Для услуг, требующих разрешения, планируем работать с уполномоченными партнёрами.'],
    ['От чего зависит результат партнёра?', 'От объёма завершённых поездок, затрат, сезонности и условий соглашения. Возможны убытки. Результат компании в калькуляторе не означает выплату инвестору. Форму участия, распределение прибыли и выход обсуждаем лично.'],
  ],
  en:[
    ['What can I check today?', 'Explore the booking website, build a sample trip here or test the financial model without paying. The bookings and subscriptions shown here are assumptions. Actual revenue is not reported in these examples.'],
    ['How will you test demand?', 'For direct bookings, we will compare the acquisition cost with the amount left after paying for services and processing the payment. For agencies, the key signal is a paid renewal.'],
    ['Who handles the trip and refunds?', 'Before accepting payment, the agreement must identify the organiser, the payment recipient and the refund process. We plan to work with authorised partners for services that require a licence.'],
    ['What determines a partner’s return?', 'Completed trips, costs, seasonality and the partnership agreement all matter. Losses are possible. The model shows the company’s operating result. We discuss participation, profit sharing and exit terms privately.'],
  ],
  ar:[
    ['ماذا يمكنني أن أجرّب اليوم؟', 'يمكنك زيارة موقع الحجز، أو إعداد رحلة تجريبية هنا واختبار الحسابات من دون دفع. أعداد الحجوزات والاشتراكات افتراضية ولا تمثل إيرادات فعلية.'],
    ['كيف ستقيسون الطلب؟', 'في الحجوزات المباشرة سنقارن تكلفة اكتساب العميل بما يتبقى بعد دفع تكاليف الخدمات ومعالجة الدفع. وبالنسبة للشركات فإن تجديد الاشتراك المدفوع هو المؤشر الأهم.'],
    ['من يتولّى تنظيم الرحلة وردّ المبالغ؟', 'قبل قبول أي دفعة يجب تحديد منظّم الرحلة والجهة المستلمة للمبلغ وآلية الاسترداد في العقد. ونخطط للتعاون مع جهات معتمدة للخدمات التي تتطلب ترخيصًا.'],
    ['ما الذي يحدد عائد الشريك؟', 'يتأثر العائد بعدد الرحلات المكتملة والمصاريف والمواسم وشروط الاتفاق، والخسارة ممكنة. تعرض الحاسبة نتيجة تشغيل الشركة ولا تحدد حصة المستثمر. نناقش صيغة المشاركة وتوزيع الأرباح وشروط التخارج على انفراد.'],
  ],
};

export function investorQuestions(locale) {
  const t=content[locale];
  return `<section class="section investor-questions" id="readiness">
    <div class="section-heading"><h2>${escape(t.questions)}</h2></div>
    <div class="questions-list">${questions[locale].map(([q,a],i)=>`<details>
      <summary>${escape(q)}</summary>
      <p>${escape(a)}${i===0?` <a class="visit-platform" href="${platform}">${escape(t.platform)}</a>`:''}</p>
    </details>`).join('')}</div>
  </section>`;
}
