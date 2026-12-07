"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { LOCALES } from "@/lib/i18n";

type FieldDef = { name: string; label: string; textarea?: boolean; hint?: string };

/**
 * Language tabs with the same fields for each of the 6 languages.
 * Inputs are named `i18n.<locale>.<field>`; list fields `list.<locale>`.
 */
export function LocaleFields({
  fields,
  values,
  list,
  listValues,
}: {
  fields: FieldDef[];
  values: Partial<Record<string, Partial<Record<string, string>>>>;
  list?: { label: string; hint?: string };
  listValues?: Partial<Record<string, string[]>>;
}) {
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
            title={filled(l.code) ? "" : "Empty: English text will be shown"}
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
              {f.label}
              {f.hint && <small>{f.hint}</small>}
              {f.textarea ? (
                <textarea name={`i18n.${l.code}.${f.name}`} defaultValue={values?.[l.code]?.[f.name] ?? ""} />
              ) : (
                <input name={`i18n.${l.code}.${f.name}`} defaultValue={values?.[l.code]?.[f.name] ?? ""} />
              )}
            </label>
          ))}
          {list && (
            <label className="f">
              {list.label}
              {list.hint && <small>{list.hint}</small>}
              <textarea name={`list.${l.code}`} rows={4} defaultValue={(listValues?.[l.code] ?? []).join("\n")} />
            </label>
          )}
        </div>
      ))}
      <p className="muted" style={{ fontSize: ".8rem", marginTop: ".6rem" }}>
        Languages marked with a dot are empty, so visitors see the English text there.
      </p>
    </div>
  );
}

/** Image URL input with a live preview. */
export function ImageField({ name, label, value }: { name: string; label: string; value?: string }) {
  const [url, setUrl] = useState(value ?? "");
  return (
    <label className="f">
      {label}
      <small>Paste an image link (for example from Unsplash, your hosting, or Google Drive public link).</small>
      <input type="url" name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
      {url && <img src={url} alt="" className="preview" />}
    </label>
  );
}

export function SubmitButton({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}

/** Delete button that asks for confirmation first. */
export function ConfirmButton({ children, message = "Delete this? This can't be undone." }: { children: React.ReactNode; message?: string }) {
  return (
    <button
      type="submit"
      className="btn danger sm"
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function Notice({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  if (searchParams.saved) return <div className="notice ok">Saved. The website is updated.</div>;
  if (searchParams.deleted) return <div className="notice ok">Deleted.</div>;
  if (searchParams.error) return <div className="notice err">Could not save: {ERRORS[searchParams.error] ?? searchParams.error}</div>;
  if (searchParams.denied) return <div className="notice err">Only admins can open that page.</div>;
  return null;
}

const ERRORS: Record<string, string> = {
  email: "please enter a valid email.",
  password: "password must be at least 8 characters.",
  exists: "a user with this email already exists.",
  self: "you can't delete your own account.",
  image: "an image link is required.",
};
