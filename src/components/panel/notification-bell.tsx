"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  markAllNotificationsRead,
  markNotificationRead,
  getPanelNotifications,
} from "@/lib/actions/notifications";
import type { NotificationDto } from "@/lib/notifications";

const POLL_MS = 3000;

function relativeTime(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

export function NotificationBell({
  initialItems,
  unreadCount,
  onNewQuotesCountChange,
  onNewLeadsCountChange,
}: {
  initialItems: NotificationDto[];
  unreadCount: number;
  onNewQuotesCountChange?: (count: number) => void;
  onNewLeadsCountChange?: (count: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(initialItems);
  const [unread, setUnread] = useState(unreadCount);
  const [pending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const [syncedItems, setSyncedItems] = useState(initialItems);
  const [syncedUnread, setSyncedUnread] = useState(unreadCount);
  const router = useRouter();
  const unreadRef = useRef(unreadCount);

  if (syncedItems !== initialItems || syncedUnread !== unreadCount) {
    setSyncedItems(initialItems);
    setSyncedUnread(unreadCount);
    setItems(initialItems);
    setUnread(unreadCount);
    unreadRef.current = unreadCount;
  }

  useEffect(() => {
    unreadRef.current = unread;
  }, [unread]);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      if (document.visibilityState === "hidden") return;
      try {
        const next = await getPanelNotifications();
        if (cancelled) return;
        const previousUnread = unreadRef.current;
        setItems(next.items);
        setUnread(next.unreadCount);
        unreadRef.current = next.unreadCount;
        if (typeof next.newQuotesCount === "number") {
          onNewQuotesCountChange?.(next.newQuotesCount);
        }
        if (typeof next.newLeadsCount === "number") {
          onNewLeadsCountChange?.(next.newLeadsCount);
        }
        if (next.unreadCount > previousUnread) {
          router.refresh();
        }
      } catch {
        // Keep showing the last known inbox if a poll fails.
      }
    }

    const id = window.setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [router]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function onItemClick(n: NotificationDto) {
    if (!n.readAt) {
      startTransition(async () => {
        await markNotificationRead(n.id);
        setItems((prev) =>
          prev.map((x) =>
            x.id === n.id ? { ...x, readAt: new Date() } : x,
          ),
        );
        setUnread((c) => Math.max(0, c - 1));
      });
    }
    setOpen(false);
  }

  function onMarkAll() {
    startTransition(async () => {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((x) => ({ ...x, readAt: x.readAt ?? new Date() })));
      setUnread(0);
    });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={
          unread > 0
            ? `Notificaciones, ${unread} sin leer`
            : "Notificaciones"
        }
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-ep3-navy/15 text-ep3-navy hover:bg-ep3-navy/5"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ep3-yellow px-1 text-[11px] font-bold text-ep3-navy shadow-sm ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-[4.75rem] z-50 max-h-[min(24rem,70dvh)] overflow-hidden rounded-xl border border-ep3-navy/15 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[min(100vw-2rem,22rem)] sm:max-h-96">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
            <p className="text-sm font-semibold text-ep3-navy">Notificaciones</p>
            {unread > 0 ? (
              <button
                type="button"
                disabled={pending}
                onClick={onMarkAll}
                className="min-h-11 shrink-0 px-1 text-xs font-medium text-ep3-navy/70 underline hover:text-ep3-navy disabled:opacity-50"
              >
                Marcar todas leídas
              </button>
            ) : null}
          </div>
          <ul className="max-h-[min(20rem,calc(70dvh-3rem))] overflow-y-auto sm:max-h-80">
            {items.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-slate-400">
                No hay notificaciones
              </li>
            ) : (
              items.map((n) => {
                const isQuote = n.type === "new_quote";
                const content = (
                  <div className="flex gap-2">
                    {!n.readAt ? (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ep3-yellow"
                        aria-hidden
                      />
                    ) : (
                      <span className="mt-1.5 h-2 w-2 shrink-0" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p
                          className={`text-sm ${
                            n.readAt
                              ? "font-medium text-slate-700"
                              : "font-semibold text-ep3-navy"
                          }`}
                        >
                          {n.title}
                        </p>
                        {isQuote ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                            Cotización
                          </span>
                        ) : null}
                      </div>
                      {n.body ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {n.body}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[11px] text-slate-400">
                        {relativeTime(n.createdAt)}
                      </p>
                    </div>
                  </div>
                );

                return (
                  <li
                    key={n.id}
                    className={`border-b border-slate-50 last:border-0 ${
                      n.readAt ? "bg-white" : "bg-ep3-navy/[0.03]"
                    }`}
                  >
                    {n.href ? (
                      <Link
                        href={n.href}
                        onClick={() => onItemClick(n)}
                        className="block min-h-11 px-3 py-3 hover:bg-slate-50"
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onItemClick(n)}
                        className="min-h-11 w-full px-3 py-3 text-left hover:bg-slate-50"
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
