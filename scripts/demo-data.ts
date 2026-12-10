/**
 * Demo content for Oser Tours: realistic sample packages, prices, experiences,
 * FAQs, travel guides and policies (English + Arabic; other languages fall back
 * to English for these records). Replace everything from the dashboard.
 */

const img = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMAGES = {
  hero: img("1539768942893-daf53e448371", 2000),
  sphinx: img("1568322445389-f64ac2515020"),
  sphinxWalk: img("1553913861-c0fddf2619ee"),
  aerial: img("1541769740-098e80269166"),
  statue: img("1629468855534-450d7c4c5f72"),
  camel: img("1559738933-d69ac3ff674b"),
  felucca: img("1684100096410-fd39cdff91a3"),
  feluccaTall: img("1702909171874-f003a93bc66c"),
  nileDusk: img("1761351108766-8ddf19b835ac"),
  cruise: img("1778402153163-fc9a5fd0131a", 1400),
  balloon: img("1648139210607-7b30b1034830"),
  balloons: img("1648139210540-7413f5a6523f"),
  balloonWide: img("1777672351237-48a2a105c150", 2000),
  columns: img("1762858279425-ed77c08d7a1c"),
  templePalm: img("1761560673311-609d646f18a3"),
  karnak: img("1662567819563-0a5bf182f3a8"),
};

export const SETTINGS: Record<string, string> = {
  brandName: "Oser Tours",
  logoShowSub: "1",
  showPrototypeBanner: "0",
  currency: "USD",
  heroImage: IMAGES.hero,
  complimentaryImage: IMAGES.felucca,
  balloonImage: IMAGES.balloonWide,
  aboutImage: IMAGES.templePalm,
  balloonPrice: "95",
  phone: "+20 100 000 0000",
  whatsapp: "+20 100 000 0000",
  email: "hello@osertours.com",
  address: "Corniche El Nil, Luxor, Egypt",
  mapQuery: "Luxor Temple, Luxor, Egypt",
  instagram: "https://instagram.com/osertours",
  facebook: "https://facebook.com/osertours",
  tiktok: "",
  footerCredit: "Design by SEWELAMX",
};

/** Site texts that replace the prototype placeholders, in all 6 languages. */
export const CONTENT: Record<string, Record<string, string>> = {
  "about.story": {
    en: "Oser Tours was started in Luxor by a small team of local guides who grew up on the banks of the Nile.\n\nWe plan simple, well-paced trips: a few great temples a day instead of ten, time on the river, and a sunrise you will remember. Every guest gets a free felucca ride on selected packages and cold water on every excursion.\n\n[Sample text: replace it with your real story in the dashboard → Site texts → About page.]",
    ar: "بدأت Oser Tours في الأقصر على يد فريق صغير من المرشدين المحليين الذين نشأوا على ضفاف النيل.\n\nنخطط رحلات بسيطة وبإيقاع مريح: معابد قليلة ومميزة في اليوم بدلاً من عشرة، ووقت على النهر، وشروق لا يُنسى. يحصل كل ضيف على جولة فلوكة مجانية مع باقات مختارة، ومياه باردة في كل رحلة.\n\n[نص تجريبي: استبدله بقصتكم الحقيقية من لوحة التحكم ← نصوص الموقع ← صفحة من نحن.]",
    de: "Oser Tours wurde in Luxor von einem kleinen Team einheimischer Reiseleiter gegründet, die am Nil aufgewachsen sind.\n\nWir planen entspannte Reisen: wenige großartige Tempel pro Tag statt zehn, Zeit auf dem Fluss und ein Sonnenaufgang, den Sie nicht vergessen.",
    fr: "Oser Tours est née à Louxor, créée par une petite équipe de guides locaux qui ont grandi au bord du Nil.\n\nNous préparons des voyages au bon rythme : quelques grands temples par jour plutôt que dix, du temps sur le fleuve et un lever de soleil inoubliable.",
    zh: "Oser Tours 由一支在尼罗河畔长大的卢克索本地导游团队创立。\n\n我们规划节奏舒适的行程：每天少而精的神庙、在河上的悠闲时光，以及难忘的日出。",
    it: "Oser Tours è nata a Luxor da un piccolo team di guide locali cresciute sulle rive del Nilo.\n\nOrganizziamo viaggi dal ritmo giusto: pochi grandi templi al giorno invece di dieci, tempo sul fiume e un’alba indimenticabile.",
  },
  "comp.fine": {
    en: "* Complimentary experiences are included with selected packages, as listed on each package page.",
    ar: "* التجارب المجانية مشمولة مع باقات مختارة كما هو موضح في صفحة كل باقة.",
    de: "* Kostenlose Erlebnisse sind in ausgewählten Paketen enthalten, wie auf jeder Paketseite angegeben.",
    fr: "* Les expériences offertes sont incluses dans certains forfaits, comme indiqué sur chaque page.",
    zh: "* 免费体验包含在指定套餐中，详见各套餐页面。",
    it: "* Le esperienze in omaggio sono incluse nei pacchetti indicati in ogni pagina.",
  },
};

type L = Record<string, Record<string, string>>;
type Lists = Record<string, string[]>;

export const PACKAGES: {
  slug: string; imageUrl: string; priceFrom: string; featured: boolean; tag: "none" | "new" | "placeholder" | "popular";
  i18n: L; inclusions: Lists; excluded: Lists; itinerary: Record<string, { title: string; text: string }[]>; photos: string[];
}[] = [
  {
    slug: "basic",
    imageUrl: IMAGES.sphinxWalk,
    priceFrom: "390",
    featured: true,
    tag: "new",
    i18n: {
      en: {
        name: "Basic",
        description: "Four easy days in Luxor: the great temples, the Valley of the Kings and a free sunset felucca ride.",
        body: "Our Basic package is the simplest way to see the best of Luxor without rushing.\n\n## Why guests love it\n- Small groups with a local Egyptologist guide\n- A free felucca ride on the Nile at sunset\n- Hotel on the Corniche, walking distance from Luxor Temple\n\nAdd the sunrise hot air balloon at close to cost price.",
        freeLine: "Free felucca ride + bottled water",
        duration: "4 days / 3 nights",
        accommodation: "4★ hotel, breakfast included",
        excursions: "Karnak, Luxor Temple, Valley of the Kings",
      },
      ar: {
        name: "الباقة الأساسية",
        description: "أربعة أيام مريحة في الأقصر: المعابد الكبرى ووادي الملوك وجولة فلوكة مجانية وقت الغروب.",
        body: "الباقة الأساسية هي أبسط طريقة لرؤية أجمل ما في الأقصر بدون استعجال.\n\n## لماذا يحبها ضيوفنا\n- مجموعات صغيرة مع مرشد أثري محلي\n- جولة فلوكة مجانية على النيل وقت الغروب\n- فندق على الكورنيش قريب من معبد الأقصر\n\nأضف رحلة البالون مع الشروق بسعر قريب من التكلفة.",
        freeLine: "جولة فلوكة مجانية + مياه معبأة",
        duration: "4 أيام / 3 ليالٍ",
        accommodation: "فندق 4 نجوم مع الإفطار",
        excursions: "الكرنك، معبد الأقصر، وادي الملوك",
      },
    },
    inclusions: {
      en: ["3 nights hotel with breakfast", "Airport pick-up and drop-off", "Egyptologist guide on all tours", "Entry tickets to Karnak, Luxor Temple and the Valley of the Kings"],
      ar: ["3 ليالٍ في الفندق مع الإفطار", "الاستقبال والتوصيل من وإلى المطار", "مرشد أثري في كل الجولات", "تذاكر دخول الكرنك ومعبد الأقصر ووادي الملوك"],
    },
    excluded: {
      en: ["International flights", "Egypt entry visa", "Hot air balloon (optional add-on)", "Lunches, dinners and tips"],
      ar: ["تذاكر الطيران الدولي", "تأشيرة دخول مصر", "رحلة البالون (إضافة اختيارية)", "الغداء والعشاء والبقشيش"],
    },
    itinerary: {
      en: [
        { title: "Arrival in Luxor", text: "Airport pick-up, hotel check-in and an evening walk on the Corniche." },
        { title: "East Bank temples", text: "Karnak in the morning, Luxor Temple lit up at night." },
        { title: "West Bank + felucca", text: "Valley of the Kings and Hatshepsut Temple, then a free sunset felucca ride." },
        { title: "Departure", text: "Free morning, optional sunrise balloon, transfer to the airport." },
      ],
      ar: [
        { title: "الوصول إلى الأقصر", text: "الاستقبال من المطار، تسجيل الدخول بالفندق ونزهة مسائية على الكورنيش." },
        { title: "معابد البر الشرقي", text: "الكرنك صباحاً، ومعبد الأقصر مضاءً في المساء." },
        { title: "البر الغربي + الفلوكة", text: "وادي الملوك ومعبد حتشبسوت، ثم جولة فلوكة مجانية وقت الغروب." },
        { title: "المغادرة", text: "صباح حر، رحلة بالون اختيارية مع الشروق، ثم التوصيل للمطار." },
      ],
    },
    photos: [IMAGES.karnak, IMAGES.columns, IMAGES.felucca],
  },
  {
    slug: "classic-nile-cruise",
    imageUrl: IMAGES.cruise,
    priceFrom: "890",
    featured: false,
    tag: "popular",
    i18n: {
      en: {
        name: "Classic Nile Cruise",
        description: "Seven days: the Pyramids of Giza, then four nights sailing from Luxor to Aswan.",
        body: "The classic Egypt trip: start with the Pyramids and the Sphinx, fly to Luxor and sail the Nile to Aswan on a comfortable cruise ship, stopping at the temples along the way.",
        freeLine: "Free felucca ride in Aswan + bottled water",
        duration: "7 days / 6 nights",
        accommodation: "2 nights Cairo hotel + 4 nights cruise, full board on the ship",
        excursions: "Giza, Karnak, Edfu, Kom Ombo, Philae",
      },
      ar: {
        name: "الرحلة النيلية الكلاسيكية",
        description: "سبعة أيام: أهرامات الجيزة، ثم أربع ليالٍ إبحاراً من الأقصر إلى أسوان.",
        body: "رحلة مصر الكلاسيكية: ابدأ بالأهرامات وأبو الهول، ثم طيران إلى الأقصر وإبحار على النيل حتى أسوان على متن مركب سياحي مريح، مع زيارة المعابد في الطريق.",
        freeLine: "جولة فلوكة مجانية في أسوان + مياه معبأة",
        duration: "7 أيام / 6 ليالٍ",
        accommodation: "ليلتان في فندق بالقاهرة + 4 ليالٍ على المركب بإقامة كاملة",
        excursions: "الجيزة، الكرنك، إدفو، كوم أمبو، فيلة",
      },
    },
    inclusions: {
      en: ["2 nights Cairo hotel with breakfast", "4-night Nile cruise, all meals on board", "Domestic flight Cairo – Luxor", "Guided tours and entry tickets"],
      ar: ["ليلتان في فندق بالقاهرة مع الإفطار", "رحلة نيلية 4 ليالٍ بكل الوجبات", "طيران داخلي من القاهرة إلى الأقصر", "جولات مع مرشد وتذاكر الدخول"],
    },
    excluded: {
      en: ["International flights", "Egypt entry visa", "Drinks on the cruise", "Tips"],
      ar: ["تذاكر الطيران الدولي", "تأشيرة دخول مصر", "المشروبات على المركب", "البقشيش"],
    },
    itinerary: {
      en: [
        { title: "Arrival in Cairo", text: "Airport pick-up and hotel check-in." },
        { title: "Pyramids & Sphinx", text: "Giza plateau and the Grand Egyptian Museum." },
        { title: "Fly to Luxor, board the cruise", text: "Karnak Temple in the afternoon." },
        { title: "Edfu", text: "Sail south and visit the Temple of Horus." },
        { title: "Kom Ombo", text: "The double temple by the river at sunset." },
        { title: "Aswan", text: "Philae Temple and a free felucca ride around the islands." },
        { title: "Departure", text: "Disembark after breakfast and transfer to Aswan airport." },
      ],
      ar: [
        { title: "الوصول إلى القاهرة", text: "الاستقبال من المطار وتسجيل الدخول بالفندق." },
        { title: "الأهرامات وأبو الهول", text: "هضبة الجيزة والمتحف المصري الكبير." },
        { title: "طيران إلى الأقصر وصعود المركب", text: "زيارة معبد الكرنك بعد الظهر." },
        { title: "إدفو", text: "الإبحار جنوباً وزيارة معبد حورس." },
        { title: "كوم أمبو", text: "المعبد المزدوج على النيل وقت الغروب." },
        { title: "أسوان", text: "معبد فيلة وجولة فلوكة مجانية حول الجزر." },
        { title: "المغادرة", text: "النزول بعد الإفطار والتوصيل لمطار أسوان." },
      ],
    },
    photos: [IMAGES.sphinx, IMAGES.nileDusk, IMAGES.karnak],
  },
  {
    slug: "grand-egypt",
    imageUrl: IMAGES.aerial,
    priceFrom: "1690",
    featured: false,
    tag: "none",
    i18n: {
      en: {
        name: "Grand Egypt",
        description: "Ten days with everything: Cairo, Abu Simbel, a Nile cruise and the sunrise balloon over Luxor.",
        body: "Our most complete journey, with time to slow down. The sunrise hot air balloon over Luxor is included.",
        freeLine: "Hot air balloon included + free felucca ride",
        duration: "10 days / 9 nights",
        accommodation: "5★ hotels + deluxe cruise",
        excursions: "Giza, Abu Simbel, Aswan, Kom Ombo, Edfu, Luxor",
      },
      ar: {
        name: "مصر الكبرى",
        description: "عشرة أيام بكل شيء: القاهرة وأبو سمبل والرحلة النيلية والبالون مع الشروق فوق الأقصر.",
        body: "رحلتنا الأشمل، مع وقت كافٍ للاستمتاع. رحلة البالون مع الشروق فوق الأقصر مشمولة.",
        freeLine: "البالون مشمول + جولة فلوكة مجانية",
        duration: "10 أيام / 9 ليالٍ",
        accommodation: "فنادق 5 نجوم + مركب فاخر",
        excursions: "الجيزة، أبو سمبل، أسوان، كوم أمبو، إدفو، الأقصر",
      },
    },
    inclusions: {
      en: ["9 nights in 5★ hotels and a deluxe cruise", "Abu Simbel day trip", "Sunrise hot air balloon over Luxor", "All transfers, domestic flights and guides"],
      ar: ["9 ليالٍ في فنادق 5 نجوم ومركب فاخر", "رحلة يوم إلى أبو سمبل", "رحلة البالون مع الشروق فوق الأقصر", "كل التنقلات والطيران الداخلي والمرشدين"],
    },
    excluded: {
      en: ["International flights", "Egypt entry visa", "Tips"],
      ar: ["تذاكر الطيران الدولي", "تأشيرة دخول مصر", "البقشيش"],
    },
    itinerary: {
      en: [
        { title: "Cairo", text: "Arrival and a Nile-view dinner." },
        { title: "Giza & museum", text: "Pyramids, Sphinx and the Grand Egyptian Museum." },
        { title: "Aswan", text: "Fly south, felucca to the botanical island." },
        { title: "Abu Simbel", text: "Early drive to the temples of Ramses II." },
        { title: "Cruise: Kom Ombo & Edfu", text: "Sail north with temple stops." },
        { title: "Luxor: sunrise balloon", text: "Balloon flight, then the Valley of the Kings." },
        { title: "Departure", text: "Transfer to Luxor airport." },
      ],
    },
    photos: [IMAGES.balloons, IMAGES.statue, IMAGES.cruise],
  },
  {
    slug: "cairo-giza-weekend",
    imageUrl: IMAGES.camel,
    priceFrom: "260",
    featured: false,
    tag: "none",
    i18n: {
      en: {
        name: "Cairo & Giza Weekend",
        description: "Three days for the Pyramids, the Sphinx, the Egyptian museums and old Cairo.",
        body: "Short on time? See the icons of Cairo in a long weekend, with a private driver and guide.",
        duration: "3 days / 2 nights",
        accommodation: "4★ hotel with Pyramid view",
        excursions: "Giza, Saqqara, Khan el-Khalili",
      },
      ar: {
        name: "عطلة القاهرة والجيزة",
        description: "ثلاثة أيام للأهرامات وأبو الهول والمتاحف المصرية والقاهرة القديمة.",
        body: "وقتك قصير؟ شاهد معالم القاهرة الشهيرة في عطلة نهاية أسبوع مع سائق ومرشد خاص.",
        duration: "3 أيام / ليلتان",
        accommodation: "فندق 4 نجوم بإطلالة على الأهرامات",
        excursions: "الجيزة، سقارة، خان الخليلي",
      },
    },
    inclusions: {
      en: ["2 nights hotel with breakfast", "Private car and driver", "Egyptologist guide", "Entry tickets"],
      ar: ["ليلتان في الفندق مع الإفطار", "سيارة خاصة مع سائق", "مرشد أثري", "تذاكر الدخول"],
    },
    excluded: {
      en: ["Flights", "Lunches and dinners", "Tips"],
      ar: ["الطيران", "الغداء والعشاء", "البقشيش"],
    },
    itinerary: {
      en: [
        { title: "Pyramids & Sphinx", text: "Giza plateau, camel ride optional." },
        { title: "Saqqara & museum", text: "Step Pyramid and the Grand Egyptian Museum." },
        { title: "Old Cairo", text: "Khan el-Khalili bazaar, then departure." },
      ],
    },
    photos: [IMAGES.sphinx, IMAGES.hero],
  },
];

export const EXPERIENCES: {
  slug: string; imageUrl: string; badge: "none" | "complimentary" | "free" | "optional" | "tbc"; priceFrom: string | null;
  i18n: L; highlights: Lists; photos: string[];
}[] = [
  {
    slug: "felucca",
    imageUrl: IMAGES.feluccaTall,
    badge: "complimentary",
    priceFrom: null,
    i18n: {
      en: { title: "Felucca Sailing", description: "Drift along the Nile on a traditional sailboat at sunset. Free with selected packages.", body: "No engine, just wind and water. A one-hour sail with a local captain, tea on board and the best sunset views in Egypt.", duration: "About 1 hour", location: "Luxor or Aswan" },
      ar: { title: "الإبحار بالفلوكة", description: "أبحر على النيل بمركب شراعي تقليدي وقت الغروب. مجاناً مع باقات مختارة.", body: "بدون محرك، فقط الريح والماء. جولة ساعة مع ريّس محلي وشاي على المركب وأجمل مناظر الغروب في مصر.", duration: "حوالي ساعة", location: "الأقصر أو أسوان" },
    },
    highlights: {
      en: ["Sunset on the Nile", "Tea on board", "Local captain"],
      ar: ["الغروب على النيل", "شاي على المركب", "ريّس محلي"],
    },
    photos: [IMAGES.felucca, IMAGES.nileDusk],
  },
  {
    slug: "nile-cruise",
    imageUrl: IMAGES.cruise,
    badge: "none",
    priceFrom: "480",
    i18n: {
      en: { title: "Nile Cruise", description: "Four nights sailing between Luxor and Aswan, with temple visits every day.", body: "Wake up on the river, visit a temple in the morning and watch the villages pass from the sun deck. All meals are served on board.", duration: "4 nights", location: "Luxor – Aswan" },
      ar: { title: "رحلة نيلية", description: "أربع ليالٍ إبحاراً بين الأقصر وأسوان مع زيارة معبد كل يوم.", body: "استيقظ على النهر، وزر معبداً في الصباح، وشاهد القرى من سطح المركب. كل الوجبات مقدمة على المركب.", duration: "4 ليالٍ", location: "الأقصر – أسوان" },
    },
    highlights: {
      en: ["All meals on board", "Sun deck with pool", "Edfu and Kom Ombo temples"],
      ar: ["كل الوجبات على المركب", "سطح مشمس مع حمام سباحة", "معبدا إدفو وكوم أمبو"],
    },
    photos: [IMAGES.nileDusk, IMAGES.karnak],
  },
  {
    slug: "hot-air-balloon",
    imageUrl: IMAGES.balloon,
    badge: "optional",
    priceFrom: "95",
    i18n: {
      en: { title: "Hot Air Balloon", description: "Rise with the sun over the temples and the Nile, at close to cost price.", body: "Hotel pick-up before dawn, a short boat crossing to the West Bank, then about 45 minutes in the air over the Valley of the Kings, Hatshepsut Temple and the green fields.\n\nFlights depend on the weather. If a flight is cancelled for safety, you get a full refund or a new date.", duration: "About 45 minutes in the air", location: "Luxor West Bank" },
      ar: { title: "البالون الطائر", description: "حلّق مع شروق الشمس فوق المعابد والنيل، بسعر قريب من التكلفة.", body: "استقبال من الفندق قبل الفجر، وعبور قصير بالمركب إلى البر الغربي، ثم حوالي 45 دقيقة في الجو فوق وادي الملوك ومعبد حتشبسوت والحقول الخضراء.\n\nالرحلات تعتمد على الطقس. إذا أُلغيت الرحلة لأسباب تتعلق بالسلامة، تسترد المبلغ كاملاً أو تختار موعداً جديداً.", duration: "حوالي 45 دقيقة في الجو", location: "البر الغربي بالأقصر" },
    },
    highlights: {
      en: ["Sunrise over the Valley of the Kings", "Hotel pick-up included", "Flight certificate"],
      ar: ["الشروق فوق وادي الملوك", "الاستقبال من الفندق مشمول", "شهادة الطيران"],
    },
    photos: [IMAGES.balloons, IMAGES.balloonWide],
  },
  {
    slug: "luxor-temples",
    imageUrl: IMAGES.columns,
    badge: "none",
    priceFrom: "65",
    i18n: {
      en: { title: "Karnak & Luxor Temples", description: "A full day with an Egyptologist at the two great temples of ancient Thebes.", body: "Walk the Great Hypostyle Hall of Karnak in the morning light, then see Luxor Temple lit up after sunset.", duration: "Full day", location: "Luxor East Bank" },
      ar: { title: "معبدا الكرنك والأقصر", description: "يوم كامل مع مرشد أثري في أعظم معبدين في طيبة القديمة.", body: "تجول في بهو الأعمدة الكبير بالكرنك في ضوء الصباح، ثم شاهد معبد الأقصر مضاءً بعد الغروب.", duration: "يوم كامل", location: "البر الشرقي بالأقصر" },
    },
    highlights: { en: ["Great Hypostyle Hall", "Avenue of Sphinxes", "Luxor Temple at night"], ar: ["بهو الأعمدة الكبير", "طريق الكباش", "معبد الأقصر ليلاً"] },
    photos: [IMAGES.karnak, IMAGES.templePalm],
  },
  {
    slug: "abu-simbel",
    imageUrl: IMAGES.statue,
    badge: "none",
    priceFrom: "140",
    i18n: {
      en: { title: "Abu Simbel Day Trip", description: "The giant temples of Ramses II and Nefertari, from Aswan.", body: "An early start from Aswan, a desert drive and two hours at the temples moved stone by stone to save them from the lake.", duration: "Full day", location: "From Aswan" },
      ar: { title: "رحلة يوم إلى أبو سمبل", description: "معبدا رمسيس الثاني ونفرتاري العملاقان، انطلاقاً من أسوان.", body: "انطلاق مبكر من أسوان، وطريق صحراوي، وساعتان في المعابد التي نُقلت حجراً حجراً لإنقاذها من البحيرة.", duration: "يوم كامل", location: "من أسوان" },
    },
    highlights: { en: ["Temple of Ramses II", "Temple of Nefertari"], ar: ["معبد رمسيس الثاني", "معبد نفرتاري"] },
    photos: [],
  },
  {
    slug: "giza-pyramids",
    imageUrl: IMAGES.sphinx,
    badge: "none",
    priceFrom: "55",
    i18n: {
      en: { title: "Pyramids of Giza", description: "Half a day at the last wonder of the ancient world and the Great Sphinx.", body: "Stand under the Great Pyramid, meet the Sphinx and see the whole plateau from the panorama point.", duration: "Half day", location: "Giza, Cairo" },
      ar: { title: "أهرامات الجيزة", description: "نصف يوم عند آخر عجائب الدنيا القديمة وأبو الهول.", body: "قف تحت الهرم الأكبر، وشاهد أبو الهول، واستمتع بالهضبة كاملة من نقطة البانوراما.", duration: "نصف يوم", location: "الجيزة، القاهرة" },
    },
    highlights: { en: ["Great Pyramid", "Sphinx", "Panorama point"], ar: ["الهرم الأكبر", "أبو الهول", "نقطة البانوراما"] },
    photos: [IMAGES.camel],
  },
];

export const EXTRAS = [
  { icon: "sail", badge: "complimentary" as const, i18n: {
    en: { title: "Felucca Sailing", description: "A traditional sailboat ride on the Nile at sunset, with selected packages." },
    ar: { title: "الإبحار بالفلوكة", description: "جولة بالمركب الشراعي التقليدي على النيل وقت الغروب، مع باقات مختارة." } } },
  { icon: "water", badge: "free" as const, i18n: {
    en: { title: "Bottled Water on Excursions", description: "Cold bottled water for every guest on all excursions and visits.", note: "2 bottles per person per day" },
    ar: { title: "مياه معبأة في الرحلات", description: "مياه باردة لكل ضيف في كل الرحلات والزيارات.", note: "زجاجتان للفرد يومياً" } } },
  { icon: "compass", badge: "free" as const, i18n: {
    en: { title: "Hotel Pick-up on Day Tours", description: "We collect you from your hotel in Luxor and Aswan and bring you back." },
    ar: { title: "الاستقبال من الفندق في الجولات", description: "نستقبلك من فندقك في الأقصر وأسوان ونعيدك بعد الجولة." } } },
];

export const GALLERY: [string, "normal" | "large" | "tall" | "wide", L][] = [
  [IMAGES.sphinx, "large", { en: { caption: "Giza Pyramids & Sphinx" }, ar: { caption: "أهرامات الجيزة وأبو الهول" } }],
  [IMAGES.nileDusk, "normal", { en: { caption: "The Nile at dusk" }, ar: { caption: "النيل وقت الغروب" } }],
  [IMAGES.templePalm, "tall", { en: { caption: "Ancient temples" }, ar: { caption: "المعابد القديمة" } }],
  [IMAGES.karnak, "normal", { en: { caption: "Karnak" }, ar: { caption: "الكرنك" } }],
  [IMAGES.camel, "normal", { en: { caption: "Desert landscapes" }, ar: { caption: "مناظر الصحراء" } }],
  [IMAGES.balloons, "normal", { en: { caption: "Balloons at sunrise" }, ar: { caption: "البالونات مع الشروق" } }],
  [IMAGES.cruise, "wide", { en: { caption: "Cruising the Nile" }, ar: { caption: "رحلة نيلية" } }],
  [IMAGES.felucca, "normal", { en: { caption: "Felucca sailing" }, ar: { caption: "الإبحار بالفلوكة" } }],
  [IMAGES.columns, "normal", { en: { caption: "Hieroglyphs at Karnak" }, ar: { caption: "نقوش الكرنك" } }],
  [IMAGES.statue, "normal", { en: { caption: "Statues of the pharaohs" }, ar: { caption: "تماثيل الفراعنة" } }],
];

export const FAQS: L[] = [
  { en: { question: "How do I book a trip?", answer: "Choose a package or experience and press “Book now”, or message us on WhatsApp. We confirm availability and the final price within one working day." },
    ar: { question: "كيف أحجز رحلة؟", answer: "اختر باقة أو تجربة واضغط «احجز الآن»، أو راسلنا على واتساب. نؤكد المواعيد والسعر النهائي خلال يوم عمل واحد." } },
  { en: { question: "How do I pay?", answer: "A 20% deposit confirms your booking. The rest is paid on arrival, in cash or by card.\n\n[Sample answer: change it to your real payment terms.]" },
    ar: { question: "كيف أدفع؟", answer: "عربون 20% يؤكد الحجز، والباقي يُدفع عند الوصول نقداً أو بالبطاقة.\n\n[إجابة تجريبية: غيّرها لشروط الدفع الحقيقية.]" } },
  { en: { question: "What is included for free?", answer: "Selected packages include a sunset felucca ride. Every guest gets bottled water on excursions and hotel pick-up on day tours." },
    ar: { question: "ما الذي يُقدَّم مجاناً؟", answer: "تشمل باقات مختارة جولة فلوكة وقت الغروب، وكل ضيف يحصل على مياه معبأة في الرحلات والاستقبال من الفندق في الجولات اليومية." } },
  { en: { question: "How much is the hot air balloon?", answer: "From $95 per person. We offer it at close to cost price. If the flight is cancelled because of the weather, you get a full refund or a new date." },
    ar: { question: "كم سعر رحلة البالون؟", answer: "من 95 دولاراً للفرد، بسعر قريب من التكلفة. إذا أُلغيت الرحلة بسبب الطقس تسترد المبلغ كاملاً أو تختار موعداً جديداً." } },
  { en: { question: "When is the best time to visit Egypt?", answer: "October to April is the most comfortable, with warm days and cool evenings. Summer is very hot in Luxor and Aswan, so tours start early in the morning." },
    ar: { question: "ما أفضل وقت لزيارة مصر؟", answer: "من أكتوبر إلى أبريل هو الأنسب، بأيام دافئة وأمسيات لطيفة. الصيف حار جداً في الأقصر وأسوان، لذلك تبدأ الجولات مبكراً." } },
  { en: { question: "Can you plan a private trip?", answer: "Yes. Tell us your dates, group size and interests on the contact page and we will send you a private itinerary and price." },
    ar: { question: "هل يمكنكم تنظيم رحلة خاصة؟", answer: "نعم. أخبرنا بالمواعيد وعدد الأفراد واهتماماتك من صفحة التواصل، وسنرسل لك برنامجاً وسعراً خاصاً." } },
];

export const POSTS: { slug: string; coverUrl: string; i18n: L; daysAgo: number }[] = [
  {
    slug: "sunrise-balloon-flight-luxor",
    coverUrl: IMAGES.balloons,
    daysAgo: 2,
    i18n: {
      en: { title: "Planning a sunrise hot air balloon flight", excerpt: "What to expect, what to wear and how to make the most of an early-morning flight over Luxor.", body: "Flying over temples and the Nile at sunrise is one of the most memorable things you can do in Egypt.\n\n## The early start\nBalloons take off around sunrise, when the air is calm. Expect a pick-up from your hotel before dawn.\n\n## What to wear\n- Warm layers: mornings are cold, then warm up fast\n- Comfortable closed shoes\n- A hat once the sun is up\n\n## Good to know\n- Flights depend on the weather and may move to another morning\n- Bring your phone or camera with a strap\n- Listen to the pilot’s landing instructions" },
      ar: { title: "التخطيط لرحلة البالون مع الشروق", excerpt: "ماذا تتوقع، وماذا ترتدي، وكيف تستمتع برحلة الصباح الباكر فوق الأقصر.", body: "التحليق فوق المعابد والنيل مع الشروق من أجمل التجارب في مصر.\n\n## البداية المبكرة\nتنطلق البالونات مع الشروق حين يكون الهواء هادئاً، والاستقبال من الفندق قبل الفجر.\n\n## ماذا ترتدي\n- طبقات دافئة: الصباح بارد ثم يدفأ بسرعة\n- حذاء مغلق ومريح\n- قبعة بعد شروق الشمس\n\n## معلومات مهمة\n- الرحلات تعتمد على الطقس وقد تُؤجل لصباح آخر\n- أحضر هاتفك أو الكاميرا مع حزام\n- اتبع تعليمات الطيار عند الهبوط" },
    },
  },
  {
    slug: "best-time-to-visit-egypt",
    coverUrl: IMAGES.hero,
    daysAgo: 9,
    i18n: {
      en: { title: "The best time to visit Egypt", excerpt: "Weather, crowds and prices month by month, so you can choose your dates.", body: "Egypt is a year-round destination, but the experience changes with the seasons.\n\n## October to April\nThe most popular months: sunny days around 22–28°C and cool nights. Book early for Christmas and Easter.\n\n## May and September\nHotter days but fewer visitors. Start tours early and rest at noon.\n\n## June to August\nVery hot in Luxor and Aswan. Prices are lower and sites are quiet if you visit at sunrise." },
      ar: { title: "أفضل وقت لزيارة مصر", excerpt: "الطقس والزحام والأسعار شهراً بشهر لتختار موعد رحلتك.", body: "مصر وجهة على مدار العام، لكن التجربة تتغير مع الفصول.\n\n## من أكتوبر إلى أبريل\nالأشهر الأكثر طلباً: أيام مشمسة بين 22 و28 درجة وليالٍ لطيفة. احجز مبكراً في الأعياد.\n\n## مايو وسبتمبر\nأيام أكثر حرارة لكن زوار أقل. ابدأ الجولات مبكراً واسترح وقت الظهيرة.\n\n## من يونيو إلى أغسطس\nحار جداً في الأقصر وأسوان، والأسعار أقل والمواقع هادئة إذا زرتها مع الشروق." },
    },
  },
  {
    slug: "felucca-guide",
    coverUrl: IMAGES.felucca,
    daysAgo: 16,
    i18n: {
      en: { title: "Your first felucca ride: a short guide", excerpt: "Why the traditional Nile sailboat is the most relaxing hour of any Egypt trip.", body: "Feluccas have sailed the Nile for thousands of years, with the same tall, slanted sail.\n\n## When to go\nThe hour before sunset: the light is golden and the wind is gentle.\n\n## Where\n- Aswan, around Elephantine and Kitchener’s Island\n- Luxor, from the Corniche towards Banana Island\n\n## Tips\n- Bring a light jacket for the evening breeze\n- Tea is often served on board\n- With our selected packages, the ride is free" },
      ar: { title: "أول جولة لك بالفلوكة: دليل قصير", excerpt: "لماذا يُعد المركب الشراعي التقليدي أكثر ساعة مريحة في أي رحلة لمصر.", body: "أبحرت الفلوكة على النيل منذ آلاف السنين بنفس الشراع المائل الطويل.\n\n## متى تذهب\nالساعة التي تسبق الغروب: الضوء ذهبي والرياح لطيفة.\n\n## أين\n- أسوان حول جزيرة الفنتين وجزيرة النباتات\n- الأقصر من الكورنيش إلى جزيرة الموز\n\n## نصائح\n- أحضر جاكيت خفيف لنسيم المساء\n- غالباً يُقدَّم الشاي على المركب\n- الجولة مجانية مع باقاتنا المختارة" },
    },
  },
];

const SAMPLE_NOTE_EN = "[Sample policy: have it reviewed by a lawyer before the website goes live.]";
const SAMPLE_NOTE_AR = "[سياسة تجريبية: يجب مراجعتها مع محامٍ قبل إطلاق الموقع.]";

export const SITE_PAGES: { slug: string; i18n: L }[] = [
  {
    slug: "booking-cancellation",
    i18n: {
      en: { title: "Booking & Cancellation Policy", body: `${SAMPLE_NOTE_EN}\n\n## Making a booking\nA booking request sent on this website is not yet a confirmed booking. We reply within one working day with availability and the final price. Your booking is confirmed when we receive the deposit.\n\n## Deposit and payment\n- A deposit of 20% of the trip price confirms the booking\n- The balance is paid on arrival in Egypt, in cash or by card\n\n## Cancellation by you\n- 30 days or more before arrival: full refund of the deposit, minus bank fees\n- 15 to 29 days before arrival: 50% of the deposit is refunded\n- 14 days or less before arrival: the deposit is not refunded\n\n## Hot air balloon\nFlights depend on the weather. If a flight is cancelled for safety, you choose a full refund or a new date.\n\n## Changes by us\nIf we must change or cancel a trip, we offer an equal alternative or a full refund.` },
      ar: { title: "سياسة الحجز والإلغاء", body: `${SAMPLE_NOTE_AR}\n\n## إجراء الحجز\nطلب الحجز المرسل من الموقع ليس حجزاً مؤكداً بعد. نرد خلال يوم عمل واحد بالمواعيد المتاحة والسعر النهائي، ويُؤكد الحجز عند استلام العربون.\n\n## العربون والدفع\n- عربون 20% من سعر الرحلة يؤكد الحجز\n- يُدفع الباقي عند الوصول إلى مصر نقداً أو بالبطاقة\n\n## الإلغاء من جانبك\n- قبل الوصول بـ 30 يوماً أو أكثر: استرداد العربون كاملاً مع خصم رسوم البنك\n- قبل الوصول بـ 15 إلى 29 يوماً: استرداد 50% من العربون\n- قبل الوصول بـ 14 يوماً أو أقل: لا يُسترد العربون\n\n## رحلة البالون\nتعتمد الرحلات على الطقس. إذا أُلغيت الرحلة لأسباب تتعلق بالسلامة، تختار بين استرداد المبلغ كاملاً أو موعد جديد.\n\n## التغييرات من جانبنا\nإذا اضطررنا لتغيير أو إلغاء رحلة، نقدم بديلاً مماثلاً أو استرداداً كاملاً.` },
    },
  },
  {
    slug: "terms",
    i18n: {
      en: { title: "Terms & Conditions", body: `${SAMPLE_NOTE_EN}\n\n## About us\nThis website is operated by Oser Tours, Luxor, Egypt.\n\n## Prices\nPrices are per person in US dollars and may change until your booking is confirmed. Prices shown as “from” depend on dates and group size.\n\n## Travel documents\nYou are responsible for a valid passport, an Egypt entry visa and travel insurance.\n\n## Health and safety\nPlease tell us about any medical condition that may affect your trip. Some activities, like the hot air balloon, have age and health limits.\n\n## Liability\nWe work with licensed partners for hotels, cruises and transport. We are not responsible for delays or changes caused by weather, airlines or events outside our control.` },
      ar: { title: "الشروط والأحكام", body: `${SAMPLE_NOTE_AR}\n\n## عنّا\nهذا الموقع تديره Oser Tours، الأقصر، مصر.\n\n## الأسعار\nالأسعار للفرد بالدولار الأمريكي وقد تتغير حتى تأكيد الحجز. الأسعار المكتوبة «تبدأ من» تعتمد على المواعيد وعدد الأفراد.\n\n## وثائق السفر\nأنت مسؤول عن جواز سفر ساري وتأشيرة دخول مصر وتأمين السفر.\n\n## الصحة والسلامة\nيرجى إخبارنا بأي حالة صحية قد تؤثر على رحلتك. بعض الأنشطة مثل البالون لها شروط عمر وصحة.\n\n## المسؤولية\nنتعامل مع شركاء مرخصين للفنادق والمراكب والنقل، ولسنا مسؤولين عن التأخير أو التغييرات بسبب الطقس أو شركات الطيران أو ظروف خارجة عن إرادتنا.` },
    },
  },
  {
    slug: "privacy",
    i18n: {
      en: { title: "Privacy Policy", body: `${SAMPLE_NOTE_EN}\n\n## What we collect\nWhen you send a booking or contact form we keep your name, email or phone number, travel dates, number of guests and your message.\n\n## Why\nOnly to answer your request and organise your trip. We never sell your data.\n\n## Who sees it\nOur team, and the hotels and partners needed for your booking.\n\n## How long\nWe keep booking requests for up to 2 years, then delete them.\n\n## Your rights\nEmail us at any time to see, correct or delete your data.` },
      ar: { title: "سياسة الخصوصية", body: `${SAMPLE_NOTE_AR}\n\n## ما الذي نجمعه\nعند إرسال نموذج الحجز أو التواصل نحتفظ باسمك وبريدك أو رقم هاتفك ومواعيد السفر وعدد الأفراد ورسالتك.\n\n## لماذا\nفقط للرد على طلبك وتنظيم رحلتك. لا نبيع بياناتك أبداً.\n\n## من يطّلع عليها\nفريقنا والفنادق والشركاء اللازمون لحجزك.\n\n## مدة الاحتفاظ\nنحتفظ بطلبات الحجز لمدة تصل إلى سنتين ثم نحذفها.\n\n## حقوقك\nراسلنا في أي وقت للاطلاع على بياناتك أو تصحيحها أو حذفها.` },
    },
  },
  {
    slug: "cookies",
    i18n: {
      en: { title: "Cookie Policy", body: `${SAMPLE_NOTE_EN}\n\nThis website uses only small, necessary cookies:\n- lang: remembers the language you chose\n- The dashboard login cookie, for our team only\n\nWe do not use advertising or tracking cookies. If we add analytics later, this page will be updated.` },
      ar: { title: "سياسة ملفات تعريف الارتباط", body: `${SAMPLE_NOTE_AR}\n\nيستخدم هذا الموقع ملفات تعريف ارتباط صغيرة وضرورية فقط:\n- lang: لتذكر اللغة التي اخترتها\n- ملف تسجيل الدخول للوحة التحكم، لفريقنا فقط\n\nلا نستخدم ملفات إعلانية أو للتتبع. إذا أضفنا أدوات تحليل لاحقاً سنحدّث هذه الصفحة.` },
    },
  },
];
