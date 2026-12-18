"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneField } from "./PhoneField";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createBooking } from "@/app/(site)/[locale]/actions";
import { LOCALES } from "@/lib/i18n";
import { Logo } from "@/components/Logo";

type Labels = Record<string, string>;

/** Header with scroll state, mobile menu and language switcher. */
export function Header({
  locale,
  brand,
  labels,
}: {
  locale: string;
  brand: { name: string; showSub: boolean };
  labels: Labels;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const current = LOCALES.find((l) => l.code === locale)!;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".lang")) setLangOpen(false);
    };
    document.addEventListener("click", close);
    return () => {
      window.removeEventListener("scroll", on);
      document.removeEventListener("click", close);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const path = usePathname();
  const links: [string, string][] = [
    [`/${locale}/packages`, labels["nav.packages"]],
    [`/${locale}/experiences`, labels["nav.experiences"]],
    [`/${locale}/about`, labels["nav.about"]],
    [`/${locale}/blog`, labels["nav.blog"]],
    [`/${locale}/contact`, labels["nav.contact"]],
  ];
  useEffect(() => setMenu(false), [path]);

  return (
    <header className={`nav${scrolled ? " scrolled" : ""}${menu ? " menu-open" : ""}`} id="nav">
      <div className="container nav-inner">
        <Link href={`/${locale}`} className="logo" aria-label={brand.name}>
          <Logo brandName={brand.name} showSub={brand.showSub} size={46} />
        </Link>
        <ul className={`nav-links${menu ? " open" : ""}`}>
          {links.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className={path.startsWith(href) ? "active" : ""} onClick={() => setMenu(false)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="nav-actions">
          <div className="lang">
            <button
              className="lang-btn"
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-label="Change language"
              onClick={(e) => {
                e.stopPropagation();
                setLangOpen((o) => !o);
              }}
            >
              <svg><use href="#i-globe" /></svg>
              <span>{current.short}</span>
              <svg style={{ width: 14, height: 14 }}><use href="#i-chev" /></svg>
            </button>
            <ul className={`lang-menu${langOpen ? " open" : ""}`} role="menu">
              {LOCALES.map((l) => (
                <li key={l.code}>
                  <LangLink code={l.code} current={locale} role="menuitem">
                    <span>{l.label}</span>
                  </LangLink>
                </li>
              ))}
            </ul>
          </div>
          <button className="btn btn-primary book-desktop" data-book="">
            {labels.bookNow}
          </button>
          <button
            className="burger"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            <svg><use href={menu ? "#i-close" : "#i-menu"} /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}

/** Link to the same page in another language; remembers the choice in a cookie. */
export function LangLink({
  code,
  current,
  children,
  className,
  role,
}: {
  code: string;
  current: string;
  children: React.ReactNode;
  className?: string;
  role?: string;
}) {
  const path = usePathname() || `/${current}`;
  const rest = path.split("/").slice(2).join("/");
  return (
    <a
      href={`/${code}${rest ? `/${rest}` : ""}`}
      role={role}
      className={className}
      aria-current={code === current ? "true" : undefined}
      lang={code}
      onClick={() => {
        document.cookie = `lang=${code};path=/;max-age=31536000;samesite=lax`;
      }}
    >
      {children}
    </a>
  );
}

/**
 * Page behaviours that don't need React state per element:
 * reveal-on-scroll, broken image fallback, compare toggle, card selection,
 * gallery lightbox and opening the booking form from any [data-book] button.
 */
export function PageEffects() {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const path = usePathname();

  // Re-run for every page, since pages change without a full reload.
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    document.querySelectorAll<HTMLImageElement>(".media img").forEach((img) => {
      const fail = () => img.closest(".media")?.classList.add("failed");
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail, { once: true });
    });
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      const book = el.closest<HTMLElement>("[data-book]");
      if (book) {
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent("open-booking", { detail: book.dataset.book || "" }));
        return;
      }
      const cmp = el.closest("#compareBtn");
      if (cmp) {
        const box = document.getElementById("compare");
        const open = box?.classList.toggle("open");
        cmp.setAttribute("aria-expanded", String(!!open));
        const svg = cmp.querySelector("svg") as SVGElement | null;
        if (svg) svg.style.transform = open ? "rotate(180deg)" : "";
        return;
      }
      const g = el.closest(".g");
      if (g && !g.querySelector(".failed")) {
        const img = g.querySelector("img");
        if (img) setLightbox({ src: img.src.replace(/w=\d+/, "w=1800"), alt: img.alt });
      }
    };
    document.addEventListener("click", onClick);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div
      className={`lightbox${lightbox ? " open" : ""}`}
      aria-hidden={!lightbox}
      onClick={(e) => {
        if ((e.target as HTMLElement).tagName !== "IMG") setLightbox(null);
      }}
    >
      <button aria-label="Close" onClick={() => setLightbox(null)}>
        <svg width="22" height="22"><use href="#i-close" /></svg>
      </button>
      {lightbox && <img src={lightbox.src} alt={lightbox.alt} />}
    </div>
  );
}

/** Booking / enquiry form in a modal. Saves to the database through a server action. */
export function BookingModal({
  locale,
  options,
  labels,
}: {
  locale: string;
  options: { value: string; label: string }[];
  labels: Labels;
}) {
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState(options[0]?.value ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [offer, setOffer] = useState<{ url: string; amount: string } | null>(null);
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  useEffect(() => setMinDate(new Date().toLocaleDateString("en-CA")), []);
  const nameRef = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const want = (e as CustomEvent<string>).detail;
      lastFocus.current = document.activeElement as HTMLElement;
      if (want && options.some((o) => o.value === want)) setItem(want);
      setError("");
      setOffer(null);
      setOpen(true);
      setTimeout(() => nameRef.current?.focus(), 200);
    };
    window.addEventListener("open-booking", onOpen);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-booking", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, [options]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) lastFocus.current?.focus?.();
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    fd.set("locale", locale);
    const res = await createBooking(fd);
    setBusy(false);
    if (res.ok) {
      (e.target as HTMLFormElement).reset();
      if (res.payUrl) {
        setOffer({ url: res.payUrl, amount: res.amount ?? "" });
        return;
      }
      setOpen(false);
      setToast(labels["toast.sent"]);
    } else {
      setError(labels[`form.error.${res.error}`] || labels["form.error.invalid"]);
    }
  }

  return (
    <>
      <div
        className={`modal${open ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      >
        <div className="modal-box">
          <button className="modal-close" aria-label="Close" onClick={() => setOpen(false)}>
            <svg width="22" height="22"><use href="#i-close" /></svg>
          </button>
          {offer ? (
            <div className="pay-offer-box">
              <h3 id="modalTitle">{labels["toast.sent"]}</h3>
              <p>{labels["pay.depositNote"]}</p>
              <div className="pay-offer">
                <a className="btn btn-primary" href={offer.url}>
                  {labels["pay.deposit"]}{offer.amount ? ` · ${offer.amount}` : ""}
                </a>
                <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>{labels["pay.later"]}</button>
              </div>
            </div>
          ) : (
          <>
          <h3 id="modalTitle">{labels["m.title"]}</h3>
          <p>{labels["m.text"]}</p>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="f-pkg">{labels["m.pkg"]}</label>
              <select id="f-pkg" name="item" value={item} onChange={(e) => setItem(e.target.value)}>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-name">{labels["m.name"]}</label>
              <input id="f-name" name="name" ref={nameRef} required minLength={2} autoComplete="name" />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="f-date">{labels["m.date"]}</label>
                <input id="f-date" name="travelDate" type="date" min={minDate} />
              </div>
              <div className="field">
                <label htmlFor="f-guests">{labels["m.guests"]}</label>
                <input id="f-guests" name="guests" type="number" min={1} max={99} defaultValue={2} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-email">{labels["m.emailAddr"]}</label>
              <input id="f-email" name="email" type="email" autoComplete="email" required dir="ltr" />
            </div>
            <div className="field">
              <label htmlFor="f-phone">{labels["m.phone"]}</label>
              <PhoneField id="f-phone" locale={locale} label={labels["m.phone"]} countryLabel={labels["m.country"]} />
            </div>
            <div className="field">
              <label htmlFor="f-msg">{labels["m.message"]}</label>
              <textarea id="f-msg" name="message" maxLength={2000} />
            </div>
            <div className="hp" aria-hidden="true">
              <label>
                Website <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <p className="form-agree">
              {labels["m.agree"]} <a href={`/${locale}/policies/booking-cancellation`} target="_blank" rel="noopener">{labels["m.agreeLink"]}</a>.
            </p>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {labels["m.send"]}
            </button>
          </form>
          </>
          )}
        </div>
      </div>
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}

/** Inline enquiry form on the contact page (saved as a booking with item "enquiry"). */
export function ContactForm({ locale, labels }: { locale: string; labels: Labels }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("locale", locale);
    fd.set("item", "enquiry");
    const res = await createBooking(fd);
    setBusy(false);
    if (res.ok) {
      form.reset();
      setDone(true);
    } else setError(labels[`form.error.${res.error}`] || labels["form.error.invalid"]);
  }
  if (done) return <p className="form-done" role="status">{labels["toast.sent"]}</p>;
  return (
    <form onSubmit={submit} className="contact-form">
      <div className="field">
        <label htmlFor="c-name">{labels["m.name"]}</label>
        <input id="c-name" name="name" required minLength={2} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="c-email">{labels["m.emailAddr"]}</label>
        <input id="c-email" name="email" type="email" autoComplete="email" required dir="ltr" />
      </div>
      <div className="field">
        <label htmlFor="c-phone">{labels["m.phone"]}</label>
        <PhoneField id="c-phone" locale={locale} label={labels["m.phone"]} countryLabel={labels["m.country"]} />
      </div>
      <div className="field">
        <label htmlFor="c-msg">{labels["m.message"]}</label>
        <textarea id="c-msg" name="message" rows={5} maxLength={2000} />
      </div>
      <input type="hidden" name="guests" value="1" />
      <div className="hp" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>{labels["m.send"]}</button>
    </form>
  );
}

/** Muted autoplay video that plays only while on screen, with a sound toggle. */
export function IntroVideo({ src, poster, labels }: { src: string; poster?: string; labels: { mute: string; unmute: string } }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    setMuted(v.muted);
  };
  return (
    <div className="vid-card">
      <video ref={ref} src={src} poster={poster || undefined} muted loop playsInline preload="metadata" />
      <button type="button" className="vid-sound" onClick={toggle} aria-label={muted ? labels.unmute : labels.mute}>
        <svg aria-hidden="true"><use href={muted ? "#i-sound-off" : "#i-sound-on"} /></svg>
        <span>{muted ? labels.unmute : labels.mute}</span>
      </button>
    </div>
  );
}
