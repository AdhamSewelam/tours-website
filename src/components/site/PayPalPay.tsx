"use client";

import { useEffect, useRef, useState } from "react";

type PayPalButtons = { render: (el: HTMLElement) => Promise<void>; isEligible?: () => boolean };
type PayPalNS = { Buttons: (o: Record<string, unknown>) => PayPalButtons };
declare global {
  interface Window { paypal?: PayPalNS }
}

const PP_LOCALE: Record<string, string> = { en: "en_US", ar: "ar_EG", de: "de_DE", fr: "fr_FR", es: "es_ES", it: "it_IT", pt: "pt_BR", ru: "ru_RU", tr: "tr_TR", zh: "zh_CN", ja: "ja_JP" };

/** PayPal Smart Buttons (PayPal account, cards). The amount comes from the server, never from the page. */
export function PayPalPay({ clientId, currency, token, locale, labels }: { clientId: string; currency: string; token: string; locale: string; labels: { paid: string; paidText: string; error: string } }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "paid" | "error">("loading");
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${encodeURIComponent(currency)}&intent=capture&components=buttons&enable-funding=card&locale=${PP_LOCALE[locale] ?? "en_US"}`;
    const render = () => {
      if (cancelled || !window.paypal || !box.current) return;
      box.current.innerHTML = "";
      window.paypal
        .Buttons({
          style: { layout: "vertical", shape: "pill", label: "pay", height: 48 },
          createOrder: async () => {
            const r = await fetch("/api/paypal/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
            const d = await r.json();
            if (!r.ok) throw new Error(d.error || "create failed");
            return d.id;
          },
          onApprove: async (data: { orderID: string }) => {
            const r = await fetch("/api/paypal/capture", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, orderId: data.orderID }) });
            if (r.ok) setState("paid");
            else { setErr((await r.json().catch(() => ({}))).error || ""); setState("error"); }
          },
          onError: (e: unknown) => { console.error(e); setState("error"); },
        })
        .render(box.current)
        .then(() => !cancelled && setState("ready"))
        .catch(() => !cancelled && setState("error"));
    };
    const existing = document.querySelector<HTMLScriptElement>("script[data-paypal-sdk]");
    if (existing && window.paypal) render();
    else {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.dataset.paypalSdk = "1";
      s.onload = render;
      s.onerror = () => setState("error");
      document.head.appendChild(s);
    }
    return () => { cancelled = true; };
  }, [clientId, currency, token, locale]);

  if (state === "paid")
    return (
      <div className="pay-done">
        <strong>{labels.paid}</strong>
        <p>{labels.paidText}</p>
      </div>
    );
  return (
    <div className="pay-buttons">
      {state === "loading" && <div className="pay-loading" />}
      {state === "error" && <p className="pay-error">{labels.error}{err ? ` (${err})` : ""}</p>}
      <div ref={box} />
    </div>
  );
}
