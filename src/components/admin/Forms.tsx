"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { LOCALES } from "@/lib/i18n";
import { useT } from "./AdminLang";

type FieldDef = { name: string; label: string; textarea?: boolean; hint?: string };

/**
 * Language tabs with the same fields for each of the 6 languages.
 * Inputs are named `i18n.<locale>.<field>`; list fields `list.<locale>`.
 */
export function LocaleFields({
  fields,
  values,
  lists = [],
}: {
  fields: FieldDef[];
  values: Partial<Record<string, Partial<Record<string, string>>>>;
  /** Extra textareas per language, named `<name>.<locale>`, one item per line. */
  lists?: { name: string; label: string; hint?: string; values?: Partial<Record<string, string[]>>; rows?: number }[];
}) {
  const t = useT();
  const [tab, setTab] = useState("en");
  const filled = (code: string) => fields.some((f) => values?.[code]?.[f.name]);
  return (
    <div>
      <div className="tabs" role="tablist">
        {LOCALES.map((l) => (
          <button
            type="button"
            key={l.code}
            role="tab"
            aria-selected={tab === l.code}
            className={tab === l.code ? "on" : ""}
            onClick={() => setTab(l.code)}
            title={filled(l.code) ? "" : t("Empty: English text will be shown")}
          >
            {l.label}
            {!filled(l.code) && <span className="dot" />}
          </button>
        ))}
      </div>
      {LOCALES.map((l) => (
        <div key={l.code} className={`panel${tab === l.code ? " on" : ""}`} dir={l.dir}>
          {fields.map((f) => (
            <label className="f" key={f.name}>
              {t(f.label)}
              {f.hint && <small>{t(f.hint)}</small>}
              {f.textarea ? (
                <textarea name={`i18n.${l.code}.${f.name}`} defaultValue={values?.[l.code]?.[f.name] ?? ""} />
              ) : (
                <input name={`i18n.${l.code}.${f.name}`} defaultValue={values?.[l.code]?.[f.name] ?? ""} />
              )}
            </label>
          ))}
          {lists.map((li) => (
            <label className="f" key={li.name}>
              {t(li.label)}
              {li.hint && <small>{t(li.hint)}</small>}
              <textarea name={`${li.name}.${l.code}`} rows={li.rows ?? 4} defaultValue={(li.values?.[l.code] ?? []).join("\n")} />
            </label>
          ))}
        </div>
      ))}
      <p className="muted" style={{ fontSize: ".8rem", marginTop: ".6rem" }}>
        {t("Languages marked with a dot are empty, so visitors see the English text there.")}
      </p>
    </div>
  );
}

/** Several image links, one per line, with thumbnails. */
export function PhotosField({ name, label, value }: { name: string; label: string; value?: string[] | null }) {
  const t = useT();
  const [text, setText] = useState((value ?? []).join("\n"));
  const urls = text.split("\n").map((u) => u.trim()).filter(Boolean);
  return (
    <label className="f">
      {t(label)}
      <small>{t("One image link per line. Shown in the photo section of the detail page.")}</small>
      <textarea name={name} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…" />
      {urls.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: ".4rem" }}>
          {urls.map((u, i) => <img key={i} src={u} alt="" className="thumb" style={{ width: "100%", height: 60 }} />)}
        </div>
      )}
    </label>
  );
}

/** Image URL input with a live preview. */
export function ImageField({ name, label, value }: { name: string; label: string; value?: string }) {
  const t = useT();
  const [url, setUrl] = useState(value ?? "");
  return (
    <label className="f">
      {t(label)}
      <small>{t("Paste an image link (for example from Unsplash, your hosting, or Google Drive public link).")}</small>
      <input type="text" inputMode="url" dir="ltr" name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… or /media/…" />
      {url && <img src={url} alt="" className="preview" />}
    </label>
  );
}

export function SubmitButton({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  const t = useT();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? t("Saving…") : children}
    </button>
  );
}

/** Delete button that asks for confirmation first. */
export function ConfirmButton({ children, message = "Delete this? This can't be undone." }: { children: React.ReactNode; message?: string }) {
  const t = useT();
  return (
    <button
      type="submit"
      className="btn danger sm"
      onClick={(e) => {
        if (!confirm(t(message))) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function Notice({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const t = useT();
  if (searchParams.saved) return <div className="notice ok">{t("Saved. The website is updated.")}</div>;
  if (searchParams.deleted) return <div className="notice ok">{t("Deleted.")}</div>;
  if (searchParams.error) return <div className="notice err">{t("Could not save:")} {t(ERRORS[searchParams.error] ?? searchParams.error)}</div>;
  if (searchParams.denied) return <div className="notice err">{t("Only admins can open that page.")}</div>;
  return null;
}

const ERRORS: Record<string, string> = {
  paid: "this booking is already paid.",
  email: "please enter a valid email.",
  password: "password must be at least 8 characters.",
  exists: "a user with this email already exists.",
  self: "you can't delete your own account.",
  image: "an image link is required.",
  question: "the English question is required.",
  title: "the English title is required.",
  slug: "another guide already uses this URL name.",
};
