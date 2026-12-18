export const SETTING_KEYS = [
  "brandName", "logoShowSub", "showPrototypeBanner", "currency",
  "heroImage", "introVideo", "introPoster", "complimentaryImage", "balloonImage", "aboutImage", "balloonPrice", "mapQuery",
  "phone", "whatsapp", "email", "address", "instagram", "facebook", "tiktok",
  "guideLicense", "insurancePolicy", "partnerAgency", "partnerLicense", "commercialRegister", "taxId",
  "tripadvisor", "viator", "getyourguide", "civitatis", "tourradar",
  "closedDates", "maxGuestsPerDay",
] as const;

export const BOOL_SETTINGS = ["showPrototypeBanner", "logoShowSub"];

/** Groups of site texts shown on the "Site texts" page, by key prefix. */
export const CONTENT_SECTIONS: { id: string; label: string; prefixes: string[] }[] = [
  { id: "general", label: "Brand, menu & buttons", prefixes: ["brand", "brandSub", "nav.", "bookNow", "details", "learnMore", "from", "perPerson", "scroll", "viewAll"] },
  { id: "hero", label: "Hero (top of page)", prefixes: ["hero.", "strip.", "proto."] },
  { id: "packages", label: "Packages section", prefixes: ["pk.", "cmp.", "examplePrice", "example", "tbcShort"] },
  { id: "free", label: "Complimentary section", prefixes: ["comp.", "complimentary", "free"] },
  { id: "experiences", label: "Experiences section", prefixes: ["exp.", "optional", "tbc"] },
  { id: "balloon", label: "Hot air balloon section", prefixes: ["bal.", "priceTbc"] },
  { id: "why", label: "Why travel with us", prefixes: ["why."] },
  { id: "gallery", label: "Gallery & call to action", prefixes: ["gal.", "cta."] },
  { id: "footer", label: "Footer", prefixes: ["foot.", "pol."] },
  { id: "pages", label: "Page titles", prefixes: ["pg.", "gallery.", "blog."] },
  { id: "about", label: "About page", prefixes: ["about."] },
  { id: "contact", label: "Contact & FAQ pages", prefixes: ["contact.", "faq."] },
  { id: "detail", label: "Package / experience pages", prefixes: ["d."] },
  { id: "booking", label: "Booking form & messages", prefixes: ["m.", "opt.", "toast.", "form."] },
  { id: "payment", label: "Payment page (PayPal)", prefixes: ["pay."] },
];

export const BOOKING_STATUSES = ["new", "contacted", "confirmed", "cancelled"] as const;
