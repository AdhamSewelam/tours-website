/** Licences / insurance / partner details and booking-platform profiles, from dashboard Settings. Empty = hidden. */
export const TRUST_KEYS = ["guideLicense", "insurancePolicy", "partnerAgency", "partnerLicense", "commercialRegister", "taxId"] as const;
export const PLATFORM_KEYS = ["tripadvisor", "viator", "getyourguide", "civitatis", "tourradar"] as const;

export const PLATFORM_NAMES: Record<(typeof PLATFORM_KEYS)[number], string> = {
  tripadvisor: "Tripadvisor", viator: "Viator", getyourguide: "GetYourGuide", civitatis: "Civitatis", tourradar: "TourRadar",
};

export function trustItems(s: Record<string, string>) {
  const partner = [s.partnerAgency, s.partnerLicense && `(${s.partnerLicense})`].filter(Boolean).join(" ");
  return [
    { key: "trust.guide", icon: "compass", value: s.guideLicense },
    { key: "trust.insurance", icon: "check", value: s.insurancePolicy },
    { key: "trust.partner", icon: "check", value: s.partnerAgency ? partner : "" },
    { key: "trust.cr", icon: "check", value: s.commercialRegister },
    { key: "trust.tax", icon: "check", value: s.taxId },
  ].filter((i) => i.value?.trim());
}

export function platformLinks(s: Record<string, string>) {
  return PLATFORM_KEYS.filter((k) => /^https?:\/\//.test(s[k] ?? "")).map((k) => ({ key: k, name: PLATFORM_NAMES[k], url: s[k] }));
}
