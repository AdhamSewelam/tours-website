/**
 * Policy pages for Oser Tours (English + Arabic). Edit them in the dashboard → Policies & pages.
 * Have them checked by a lawyer before launch.
 */
const EMAIL = "osertours@gmail.com";
const WA = "+20 100 047 3494";

type Page = { slug: string; i18n: Record<string, { title: string; body: string }> };

export const POLICY_VERSION = "2";

export const POLICIES: Page[] = [
  {
    slug: "booking-cancellation",
    i18n: {
      en: {
        title: "Booking & Cancellation Policy",
        body: `This policy explains how bookings with Oser Tours work, how you pay and what happens if plans change. By confirming a booking you agree to it.

## 1. How to book
- Send a booking request from the website or message us on WhatsApp (${WA}) or email (${EMAIL}).
- A request is not yet a booking. Within 24 hours we send you a written offer with your dates, the programme, what is included and the final price.
- Your booking is confirmed once you accept the offer and we receive the deposit. We then send a written confirmation.

## 2. Prices
- Prices are per person in US dollars (USD), based on two people sharing a double room, unless the offer says otherwise.
- “From” prices depend on season, hotel or cruise category and group size. The price in your written offer is the price you pay.
- Once your booking is confirmed, the price will not change, except for new government taxes or entry-ticket increases introduced after confirmation. We will show you the official notice if this happens.
- Children: under 2 years free; 2 to 11 years 50% when sharing a room with two adults. Single rooms carry a supplement shown in the offer.

## 3. Deposit and payment
- A deposit of **20%** of the total price confirms the booking.
- The deposit can be paid by bank transfer or a secure payment link. We never ask for card details by WhatsApp or email.
- The balance is paid on arrival in Egypt, before the first excursion, in cash (USD, EUR or EGP) or by card. Card payments may include the bank’s fee.
- For bookings made less than 14 days before arrival, we may ask for full payment in advance.

## 4. Cancellation by you
Please cancel in writing (WhatsApp or email). The date we receive your message counts.
- **30 days or more** before arrival: the deposit is refunded in full, minus bank or payment fees.
- **15 to 29 days** before arrival: 50% of the deposit is refunded.
- **14 days or less** before arrival: the deposit is not refunded.
- **No-show** or leaving the trip early: no refund for unused services.
- Domestic flights, Abu Simbel flights and some cruises booked for you follow the airline’s or cruise company’s own rules. We tell you in the offer if a different rule applies.

## 5. Changes by you
We are happy to change dates, hotels or activities if they are available. A change made 30 days or more before arrival is free; later changes may cost what our partners charge us.

## 6. Changes or cancellation by us
- If we must cancel your trip, you get a full refund of everything you paid, or an alternative of the same value if you prefer.
- Small changes to the order of visits, timings or a hotel of the same category can happen for operational reasons. We always tell you as early as possible.
- Events outside our control (for example weather, river levels, strikes, closures by authorities or flight cancellations) may change the programme. We will offer the best possible alternative and refund any service that could not be replaced.

## 7. Hot air balloon
Balloon flights depend on wind and safety approval on the day. If your flight is cancelled for these reasons, you choose a new morning (if available) or a full refund of the balloon price. Pilots may refuse guests who are pregnant, have recent surgery or serious heart or back conditions.

## 8. Complimentary services
The free felucca ride (with selected packages) and bottled water on excursions are gifts. They have no cash value and are not refunded if not used.

## 9. Travel insurance
We strongly recommend travel insurance that covers cancellation, medical costs and lost luggage.

## 10. Questions or complaints
If something is not right during your trip, please tell your guide or message us straight away on WhatsApp (${WA}) so we can fix it on the spot. After the trip, write to ${EMAIL} and we will reply within 7 days.`,
      },
      ar: {
        title: "سياسة الحجز والإلغاء",
        body: `توضح هذه السياسة طريقة الحجز مع Oser Tours والدفع وما يحدث عند تغيير الخطط. بتأكيدك للحجز فأنت توافق عليها.

## 1. طريقة الحجز
- أرسل طلب حجز من الموقع أو راسلنا على واتساب (${WA}) أو البريد (${EMAIL}).
- الطلب ليس حجزاً بعد. خلال 24 ساعة نرسل لك عرضاً مكتوباً بالمواعيد والبرنامج وما يشمله السعر والسعر النهائي.
- يتأكد الحجز عند موافقتك على العرض واستلامنا للعربون، ثم نرسل لك تأكيداً مكتوباً.

## 2. الأسعار
- الأسعار للفرد بالدولار الأمريكي على أساس فردين في غرفة مزدوجة، ما لم يذكر العرض غير ذلك.
- الأسعار «تبدأ من» تعتمد على الموسم وفئة الفندق أو المركب وعدد الأفراد. السعر في عرضك المكتوب هو السعر الذي تدفعه.
- بعد تأكيد الحجز لا يتغير السعر، إلا في حالة فرض ضرائب حكومية جديدة أو زيادة أسعار تذاكر الدخول بعد التأكيد، وسنوضح لك القرار الرسمي.
- الأطفال: أقل من سنتين مجاناً، ومن 2 إلى 11 سنة 50% عند المشاركة في غرفة مع شخصين بالغين. الغرفة الفردية لها رسوم إضافية موضحة في العرض.

## 3. العربون والدفع
- عربون **20%** من إجمالي السعر يؤكد الحجز.
- يمكن دفع العربون بتحويل بنكي أو رابط دفع آمن. لا نطلب أبداً بيانات البطاقة عبر واتساب أو البريد.
- يُدفع الباقي عند الوصول إلى مصر قبل أول رحلة، نقداً (دولار أو يورو أو جنيه) أو بالبطاقة، وقد تُضاف رسوم البنك.
- للحجوزات قبل الوصول بأقل من 14 يوماً قد نطلب دفع المبلغ كاملاً مقدماً.

## 4. الإلغاء من جانبك
يرجى الإلغاء كتابةً (واتساب أو البريد)، ويُحتسب تاريخ استلامنا للرسالة.
- **قبل الوصول بـ 30 يوماً أو أكثر:** يُسترد العربون كاملاً مع خصم رسوم البنك أو الدفع.
- **من 15 إلى 29 يوماً:** يُسترد 50% من العربون.
- **قبل الوصول بـ 14 يوماً أو أقل:** لا يُسترد العربون.
- **عدم الحضور** أو مغادرة الرحلة مبكراً: لا استرداد للخدمات غير المستخدمة.
- رحلات الطيران الداخلي وطيران أبو سمبل وبعض المراكب تخضع لشروط شركة الطيران أو المركب، وسنوضح ذلك في العرض.

## 5. التعديل من جانبك
يسعدنا تغيير المواعيد أو الفنادق أو الأنشطة حسب التوفر. التعديل قبل الوصول بـ 30 يوماً أو أكثر مجاني، وبعد ذلك قد يتحمل الضيف ما يفرضه الشركاء علينا.

## 6. التغيير أو الإلغاء من جانبنا
- إذا اضطررنا لإلغاء رحلتك تسترد كل ما دفعته، أو تختار بديلاً بنفس القيمة.
- قد تحدث تغييرات بسيطة في ترتيب الزيارات أو المواعيد أو فندق من نفس الفئة لأسباب تشغيلية، وسنخبرك بها مبكراً قدر الإمكان.
- الظروف الخارجة عن إرادتنا (مثل الطقس أو منسوب النيل أو الإضرابات أو قرارات الإغلاق أو إلغاء الطيران) قد تغيّر البرنامج، وسنقدم أفضل بديل ممكن ونرد قيمة أي خدمة لم يمكن تعويضها.

## 7. رحلة البالون
تعتمد رحلات البالون على الرياح وموافقة السلامة في نفس اليوم. إذا أُلغيت لهذه الأسباب تختار صباحاً آخر (حسب التوفر) أو استرداد سعر البالون كاملاً. قد يرفض الطيارون صعود الحوامل أو من أجروا جراحة حديثة أو لديهم مشاكل خطيرة في القلب أو الظهر.

## 8. الخدمات المجانية
جولة الفلوكة المجانية (مع باقات مختارة) والمياه المعبأة في الرحلات هدايا، ليس لها قيمة نقدية ولا تُسترد إذا لم تُستخدم.

## 9. تأمين السفر
ننصح بشدة بتأمين سفر يغطي الإلغاء والعلاج وفقدان الأمتعة.

## 10. الاستفسارات والشكاوى
إذا كان هناك أي مشكلة أثناء الرحلة أخبر المرشد أو راسلنا فوراً على واتساب (${WA}) لنحلها في الحال. بعد الرحلة راسلنا على ${EMAIL} وسنرد خلال 7 أيام.`,
      },
    },
  },
  {
    slug: "terms",
    i18n: {
      en: {
        title: "Terms & Conditions",
        body: `These terms apply to the use of osertours.com and to every trip booked with Oser Tours. Please read them together with our Booking & Cancellation Policy and Privacy Policy.

## 1. Who we are
Oser Tours is a travel company based in Luxor, Egypt. Contact: ${EMAIL} · WhatsApp ${WA}.

## 2. Your booking
- A booking is a contract between you and Oser Tours once we send the written confirmation.
- The person who books confirms they are at least 18 years old and accepts these terms for everyone in the group.
- Please check your confirmation carefully and tell us straight away if names, dates or details are wrong.

## 3. What is included
Each trip includes only the services listed under “Included” in the package page and your written offer. International flights, visas, travel insurance, tips and personal expenses are not included unless stated.

## 4. Travel documents and visas
You are responsible for a passport valid for at least 6 months after arrival, an Egypt entry visa and any vaccinations you need. We can advise you, but we are not responsible if you are refused entry or boarding.

## 5. Health, safety and accessibility
- Tell us before booking about any medical condition, mobility needs or diet, so we can plan properly.
- Some activities (hot air balloon, long walks at temples, desert trips) need a reasonable level of fitness and may have age or health limits.
- Always follow the instructions of your guide, the boat crew and the balloon pilot.

## 6. Your behaviour
Please respect local customs, archaeological sites and other travellers. We may end the services of a guest whose behaviour puts others at risk or breaks the law, without a refund.

## 7. Our partners
Hotels, cruise ships, airlines, balloon companies and drivers are independent, licensed suppliers. We choose them carefully and stay responsible for organising your trip, but each supplier also follows its own rules.

## 8. Our responsibility
- We take reasonable care in planning and delivering your trip.
- We are not responsible for loss, delay or change caused by events outside our control, such as weather, natural events, strikes, government decisions, illness or flight delays.
- Our total liability for any claim is limited to the price you paid for the trip, except where the law does not allow such a limit.
- Please keep your valuables safe; we are not responsible for personal items left unattended.

## 9. Photos and content on this website
Photos on this website show the places and type of experiences we offer and may include stock images. Real hotels, boats and views can differ slightly. All texts, the logo and design of this website belong to Oser Tours and may not be copied without permission.

## 10. Photos during your trip
Our guides may take photos during tours. We only share photos in which you can be recognised on our website or social media (such as Instagram @osertours) with your permission.

## 11. Complaints
Tell us during the trip so we can solve the problem on the spot. Any written complaint should reach ${EMAIL} within 30 days after the trip.

## 12. Law
These terms are governed by the laws of the Arab Republic of Egypt. We always try to resolve any disagreement in a friendly way first.

## 13. Changes to these terms
We may update these terms. The version published on the website on the day you book applies to your booking.`,
      },
      ar: {
        title: "الشروط والأحكام",
        body: `تنطبق هذه الشروط على استخدام موقع osertours.com وعلى كل رحلة تُحجز مع Oser Tours. يرجى قراءتها مع سياسة الحجز والإلغاء وسياسة الخصوصية.

## 1. من نحن
Oser Tours شركة سياحة مقرها الأقصر، مصر. للتواصل: ${EMAIL} · واتساب ${WA}.

## 2. الحجز
- يصبح الحجز اتفاقاً بينك وبين Oser Tours عند إرسالنا التأكيد المكتوب.
- يقر من يقوم بالحجز بأن عمره 18 عاماً على الأقل وبقبوله لهذه الشروط نيابة عن كل أفراد المجموعة.
- يرجى مراجعة التأكيد جيداً وإبلاغنا فوراً بأي خطأ في الأسماء أو المواعيد أو التفاصيل.

## 3. ما يشمله السعر
تشمل كل رحلة فقط الخدمات المذكورة تحت «يشمل» في صفحة الباقة وفي عرضك المكتوب. الطيران الدولي والتأشيرة وتأمين السفر والبقشيش والمصروفات الشخصية غير مشمولة ما لم يُذكر ذلك.

## 4. وثائق السفر والتأشيرة
أنت مسؤول عن جواز سفر ساري لمدة 6 أشهر على الأقل بعد الوصول، وتأشيرة دخول مصر وأي تطعيمات لازمة. يمكننا تقديم النصيحة، لكننا لسنا مسؤولين عن رفض الدخول أو الصعود للطائرة.

## 5. الصحة والسلامة وذوو الاحتياجات
- أخبرنا قبل الحجز بأي حالة صحية أو احتياجات حركية أو نظام غذائي لنخطط بشكل مناسب.
- بعض الأنشطة (البالون والمشي الطويل في المعابد ورحلات الصحراء) تحتاج لياقة معقولة وقد يكون لها شروط عمر أو صحة.
- يرجى دائماً اتباع تعليمات المرشد وطاقم المركب وطيار البالون.

## 6. السلوك
يرجى احترام العادات المحلية والمواقع الأثرية والمسافرين الآخرين. يحق لنا إنهاء خدمات أي ضيف يعرّض الآخرين للخطر أو يخالف القانون دون استرداد.

## 7. شركاؤنا
الفنادق والمراكب وشركات الطيران والبالون والسائقون موردون مستقلون ومرخصون. نختارهم بعناية ونظل مسؤولين عن تنظيم رحلتك، لكن لكل مورد قواعده الخاصة أيضاً.

## 8. مسؤوليتنا
- نبذل العناية المعقولة في تخطيط رحلتك وتنفيذها.
- لسنا مسؤولين عن أي خسارة أو تأخير أو تغيير بسبب ظروف خارجة عن إرادتنا مثل الطقس أو الكوارث الطبيعية أو الإضرابات أو القرارات الحكومية أو المرض أو تأخر الطيران.
- تقتصر مسؤوليتنا الإجمالية عن أي مطالبة على قيمة ما دفعته للرحلة، إلا إذا كان القانون لا يسمح بذلك.
- يرجى الحفاظ على مقتنياتك الثمينة؛ لسنا مسؤولين عن المتعلقات الشخصية المتروكة دون رقابة.

## 9. الصور والمحتوى على الموقع
الصور على الموقع توضح الأماكن ونوع التجارب التي نقدمها وقد تشمل صوراً من مكتبات صور، وقد تختلف الفنادق والمراكب والمناظر الحقيقية قليلاً. جميع النصوص والشعار وتصميم الموقع ملك لـ Oser Tours ولا يجوز نسخها دون إذن.

## 10. الصور أثناء الرحلة
قد يلتقط المرشدون صوراً أثناء الجولات. لا ننشر أي صورة تظهر فيها بوضوح على موقعنا أو حساباتنا (مثل إنستغرام ‎@osertours) إلا بإذنك.

## 11. الشكاوى
أخبرنا أثناء الرحلة لنحل المشكلة في الحال. يجب أن تصل أي شكوى مكتوبة إلى ${EMAIL} خلال 30 يوماً بعد الرحلة.

## 12. القانون
تخضع هذه الشروط لقوانين جمهورية مصر العربية، ونسعى دائماً لحل أي خلاف بشكل ودي أولاً.

## 13. تعديل الشروط
قد نحدّث هذه الشروط، وتنطبق على حجزك النسخة المنشورة على الموقع يوم الحجز.`,
      },
    },
  },
  {
    slug: "privacy",
    i18n: {
      en: {
        title: "Privacy Policy",
        body: `Oser Tours respects your privacy. This policy explains what information we collect on osertours.com and when you contact us, and how we use it.

## 1. Information we collect
- **Booking and contact forms:** your name, email or WhatsApp number, travel date, number of guests, the package or experience you chose and your message.
- **When you book:** the details needed to arrange your trip, such as the names of travellers, passport details for hotels, cruises and domestic flights, and any dietary or medical needs you choose to tell us.
- **WhatsApp, email and Instagram messages** you send us.
- We do not collect card numbers on this website.

## 2. How we use it
- To answer your questions and send you offers you asked for.
- To book and manage your trip with hotels, cruises, guides, drivers and other partners.
- To contact you before and during your trip.
- To meet legal requirements in Egypt (for example hotel registration of guests).
We do not sell your information, and we do not send marketing messages unless you agree.

## 3. Who we share it with
Only with the partners needed for your trip (hotels, cruise ships, airlines, balloon companies, guides and drivers), our website and email providers, and the authorities when the law requires it. Each of them receives only what they need.

## 4. How long we keep it
- Requests that did not become a booking: up to 2 years.
- Booking records: as long as Egyptian accounting and tax law requires.
After that, we delete or anonymise them.

## 5. Security
Our dashboard is protected by password and only our team can access booking information. No method is 100% secure, but we take reasonable steps to protect your data.

## 6. Cookies
This website uses only necessary cookies:
- **lang:** remembers the language you chose.
- **Dashboard login:** used only by our team.
We do not use advertising or tracking cookies. Photos on the website are loaded from Unsplash, which may receive your IP address like any website you visit.

## 7. Your rights
You can ask to see, correct or delete your personal data, or ask us to stop contacting you, at any time. Write to ${EMAIL} or WhatsApp ${WA} and we will reply within 30 days.

## 8. Children
Bookings must be made by an adult. We only hold children’s details when a parent or guardian gives them for a booking.

## 9. Changes
We may update this policy. The date at the top of this page shows the latest version.`,
      },
      ar: {
        title: "سياسة الخصوصية",
        body: `تحترم Oser Tours خصوصيتك. توضح هذه السياسة المعلومات التي نجمعها على موقع osertours.com وعند تواصلك معنا وكيف نستخدمها.

## 1. المعلومات التي نجمعها
- **نماذج الحجز والتواصل:** الاسم والبريد أو رقم واتساب وموعد السفر وعدد الأفراد والباقة أو التجربة المختارة ورسالتك.
- **عند الحجز:** البيانات اللازمة لتنظيم رحلتك مثل أسماء المسافرين وبيانات جواز السفر للفنادق والمراكب والطيران الداخلي، وأي احتياجات غذائية أو صحية تختار إخبارنا بها.
- **رسائل واتساب والبريد وإنستغرام** التي ترسلها لنا.
- لا نجمع أرقام البطاقات على هذا الموقع.

## 2. كيف نستخدمها
- للرد على استفساراتك وإرسال العروض التي طلبتها.
- لحجز رحلتك وإدارتها مع الفنادق والمراكب والمرشدين والسائقين والشركاء الآخرين.
- للتواصل معك قبل الرحلة وأثناءها.
- للالتزام بالمتطلبات القانونية في مصر (مثل تسجيل النزلاء في الفنادق).
لا نبيع معلوماتك، ولا نرسل رسائل تسويقية إلا بموافقتك.

## 3. مع من نشاركها
فقط مع الشركاء اللازمين لرحلتك (الفنادق والمراكب وشركات الطيران والبالون والمرشدين والسائقين)، ومقدمي خدمات الموقع والبريد، والجهات الرسمية عندما يطلب القانون ذلك. ويحصل كل منهم فقط على ما يحتاجه.

## 4. مدة الاحتفاظ
- الطلبات التي لم تتحول إلى حجز: حتى سنتين.
- سجلات الحجوزات: المدة التي يتطلبها قانون المحاسبة والضرائب المصري.
بعد ذلك نحذفها أو نجعلها مجهولة الهوية.

## 5. الأمان
لوحة التحكم محمية بكلمة مرور ولا يطّلع على بيانات الحجوزات إلا فريقنا. لا توجد وسيلة آمنة بنسبة 100%، لكننا نتخذ خطوات معقولة لحماية بياناتك.

## 6. ملفات تعريف الارتباط (الكوكيز)
يستخدم الموقع ملفات ضرورية فقط:
- **lang:** لتذكر اللغة التي اخترتها.
- **تسجيل الدخول للوحة التحكم:** لفريقنا فقط.
لا نستخدم ملفات إعلانية أو للتتبع. تُحمَّل صور الموقع من Unsplash التي قد تستقبل عنوان IP الخاص بك مثل أي موقع تزوره.

## 7. حقوقك
يمكنك في أي وقت طلب الاطلاع على بياناتك أو تصحيحها أو حذفها أو إيقاف التواصل معك. راسلنا على ${EMAIL} أو واتساب ${WA} وسنرد خلال 30 يوماً.

## 8. الأطفال
يجب أن يقوم بالحجز شخص بالغ. لا نحتفظ ببيانات الأطفال إلا إذا قدمها ولي الأمر من أجل الحجز.

## 9. التعديلات
قد نحدّث هذه السياسة، ويوضح التاريخ أعلى الصفحة آخر نسخة.`,
      },
    },
  },
];
