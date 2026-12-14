"use client";

import { useEffect, useState } from "react";
import DIAL from "@/lib/dial-codes.json";

const BY_LOCALE: Record<string, string> = { en: "US", ar: "EG", de: "DE", fr: "FR", es: "ES", it: "IT", pt: "BR", ru: "RU", tr: "TR", zh: "CN", ja: "JP" };
const flag = (iso: string) => String.fromCodePoint(...[...iso].map((c) => 0x1f1a5 + c.charCodeAt(0)));

/** Country code picker (flag + dial code) and phone number input. Sends phoneCountry + phoneNumber. */
export function PhoneField({ id, locale, label, countryLabel }: { id: string; locale: string; label: string; countryLabel: string }) {
  const [country, setCountry] = useState(BY_LOCALE[locale] ?? "US");
  // Country names come from the browser (in the page language), so the full list is built after loading.
  const [options, setOptions] = useState<{ iso: string; dial: string; name: string }[]>([]);
  useEffect(() => {
    let names: Intl.DisplayNames | null = null;
    try { names = new Intl.DisplayNames([locale, "en"], { type: "region" }); } catch {}
    setOptions(
      (DIAL as [string, string][])
        .map(([iso, dial]) => ({ iso, dial, name: names?.of(iso) ?? iso }))
        .sort((a, b) => a.name.localeCompare(b.name, locale)),
    );
  }, [locale]);
  useEffect(() => {
    // Guess the visitor's country from the browser (e.g. "en-GB" → GB).
    const region = navigator.languages?.map((l) => l.split("-")[1]).find((r) => r && /^[A-Z]{2}$/i.test(r));
    if (region && (DIAL as [string, string][]).some(([c]) => c === region.toUpperCase())) setCountry(region.toUpperCase());
  }, []);
  const dial = (DIAL as [string, string][]).find(([c]) => c === country)?.[1] ?? "";
  return (
    <div className="phone-field" dir="ltr">
      <div className="phone-cc">
        <span aria-hidden="true">{flag(country)} +{dial}</span>
        <select name="phoneCountry" value={country} onChange={(e) => setCountry(e.target.value)} aria-label={countryLabel}>
          {!options.length && <option value={country}>{flag(country)} +{dial}</option>}
          {options.map((o) => (
            <option key={o.iso} value={o.iso}>{flag(o.iso)} {o.name} (+{o.dial})</option>
          ))}
        </select>
      </div>
      <input id={id} name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel-national" required minLength={4} maxLength={30} aria-label={label} />
    </div>
  );
}
