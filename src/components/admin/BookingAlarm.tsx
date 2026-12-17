"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useT } from "./AdminLang";

const POLL_MS = 15000;
const RING_EVERY_MS = 2600;

/**
 * Booking alarm: while there are new bookings this user hasn't seen, a chime repeats and a banner shows,
 * on every dashboard page, until the Bookings section is opened.
 */
export function BookingAlarm({ initialUnseen }: { initialUnseen: number }) {
  const t = useT();
  const path = usePathname();
  const router = useRouter();
  const onBookings = path.startsWith("/admin/bookings");
  const [unseen, setUnseen] = useState(initialUnseen);
  const [blocked, setBlocked] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const last = useRef(initialUnseen);
  const onBookingsRef = useRef(onBookings);
  onBookingsRef.current = onBookings;

  // Sync with the server value after navigation / refresh.
  useEffect(() => {
    if (!onBookingsRef.current) {
      last.current = initialUnseen;
      setUnseen(initialUnseen);
    }
  }, [initialUnseen]);

  // Poll for new bookings.
  useEffect(() => {
    let stop = false;
    const check = async () => {
      try {
        const r = await fetch("/admin/alert", { cache: "no-store" });
        if (!r.ok) return;
        const { unseen: n } = (await r.json()) as { unseen: number };
        if (stop) return;
        if (onBookingsRef.current && n > 0) {
          // Already looking at Bookings: one chime, then reload the list (which marks it seen).
          if (ctx.current) chime(ctx.current);
          router.refresh();
          last.current = 0;
          setUnseen(0);
          return;
        }
        if (n > last.current) router.refresh(); // update the sidebar badge
        last.current = n;
        setUnseen(n);
      } catch {}
    };
    const id = setInterval(check, POLL_MS);
    const vis = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [router]);

  const ringing = unseen > 0 && !onBookings;

  // Opening Bookings marks everything seen (done by that page on the server).
  useEffect(() => {
    if (onBookings) {
      last.current = 0;
      setUnseen(0);
    }
  }, [onBookings]);

  function audio() {
    if (!ctx.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx.current = new AC();
    }
    return ctx.current;
  }

  // The repeating alarm.
  useEffect(() => {
    if (!ringing) {
      setBlocked(false);
      return;
    }
    const ac = audio();
    let id: ReturnType<typeof setInterval> | undefined;
    const ring = () => {
      if (ac.state !== "running") {
        setBlocked(true);
        ac.resume().catch(() => {});
        return;
      }
      setBlocked(false);
      chime(ac);
    };
    // Browsers only allow sound after the first click/key on the page, so unlock on it.
    const unlock = () => ac.resume().then(ring).catch(() => {});
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    ac.resume().catch(() => {}).finally(() => {
      ring();
      id = setInterval(ring, RING_EVERY_MS);
    });
    // Flash the tab title.
    const title = document.title;
    let flip = false;
    const tid = setInterval(() => {
      flip = !flip;
      document.title = flip ? `🔔 (${unseen}) ${t("New booking!")}` : title;
    }, 1000);
    return () => {
      if (id) clearInterval(id);
      clearInterval(tid);
      document.title = title;
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ringing, unseen]);

  if (!ringing) return null;
  return (
    <div className="booking-alarm" role="alert">
      <span className="ba-bell" aria-hidden>🔔</span>
      <div className="ba-text">
        <b>{unseen === 1 ? t("New booking!") : `${unseen} ${t("new bookings waiting")}`}</b>
        {blocked && <small>{t("Click anywhere on the page to turn on the alert sound")}</small>}
      </div>
      <Link href="/admin/bookings" className="btn sm">{t("Open Bookings")}</Link>
    </div>
  );
}

/** Two-tone bell, about 0.9 s. */
function chime(ac: AudioContext) {
  if (ac.state !== "running") return;
  const now = ac.currentTime;
  [
    [988, 0],
    [1319, 0.18],
    [988, 0.45],
    [1319, 0.63],
  ].forEach(([f, at]) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now + at);
    g.gain.exponentialRampToValueAtTime(0.6, now + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.35);
    o.connect(g).connect(ac.destination);
    o.start(now + at);
    o.stop(now + at + 0.4);
  });
}
