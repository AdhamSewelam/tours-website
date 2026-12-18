"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "./AdminLang";

/**
 * Phones/tablets: a top bar with a menu button; the sidebar slides in from the side
 * (left in English, right in Arabic). On desktop the sidebar stays as it is.
 */
export function SideDrawer({ brand, newBookings, children }: { brand: React.ReactNode; newBookings: number; children: React.ReactNode }) {
  const t = useT();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("drawer-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Mobile tables: label each cell with its column title (shown above the value when rows stack).
  useEffect(() => {
    document.querySelectorAll<HTMLTableElement>(".main table").forEach((table) => {
      const heads = [...table.querySelectorAll("thead th")].map((th) => th.textContent?.trim() ?? "");
      if (!heads.length) return;
      table.classList.add("stack");
      table.querySelectorAll("tbody tr").forEach((tr) =>
        [...tr.children].forEach((td, i) => heads[i] && (td as HTMLElement).setAttribute("data-label", heads[i])),
      );
    });
  });

  return (
    <>
      <header className="mtop">
        <button type="button" className="mtop-btn" aria-label={t("Menu")} aria-expanded={open} aria-controls="admin-side" onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <Link href="/admin" className="mtop-brand">{brand}</Link>
        <Link href="/admin/bookings" className="mtop-book" aria-label={t("Bookings")}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {newBookings > 0 && <span className="pill">{newBookings}</span>}
        </Link>
      </header>
      <div className={`drawer-bg${open ? " on" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside id="admin-side" className={`side${open ? " open" : ""}`}>
        <button type="button" className="drawer-close" aria-label={t("Close")} onClick={() => setOpen(false)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        {children}
      </aside>
    </>
  );
}
