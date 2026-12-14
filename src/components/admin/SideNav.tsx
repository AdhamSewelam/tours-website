"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "./AdminLang";

export function SideNav({ isAdmin, newBookings }: { isAdmin: boolean; newBookings: number }) {
  const path = usePathname();
  const t = useT();
  const items: { href: string; label: string; adminOnly?: boolean; pill?: number }[] = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/bookings", label: "Bookings", pill: newBookings },
    { href: "/admin/packages", label: "Packages" },
    { href: "/admin/experiences", label: "Experiences" },
    { href: "/admin/extras", label: "Free extras" },
    { href: "/admin/gallery", label: "Gallery" },
    { href: "/admin/faq", label: "FAQ" },
    { href: "/admin/blog", label: "Travel guides" },
    { href: "/admin/content", label: "Site texts" },
    { href: "/admin/policies", label: "Policies & pages" },
    { href: "/admin/seo", label: "SEO & Google" },
    { href: "/admin/payments", label: "Payments (PayPal)", adminOnly: true },
    { href: "/admin/settings", label: "Settings", adminOnly: true },
    { href: "/admin/users", label: "Users", adminOnly: true },
  ];
  return (
    <nav>
      {items
        .filter((i) => !i.adminOnly || isAdmin)
        .map((i) => {
          const on = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
          return (
            <Link key={i.href} href={i.href} className={on ? "on" : ""}>
              {t(i.label)}
              {!!i.pill && <span className="pill">{i.pill}</span>}
            </Link>
          );
        })}
    </nav>
  );
}
