"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Bell,
  BellRing,
  Clock3,
  Radio,
  Users,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [totalNotificationCount, setTotalNotificationCount] = useState<
    number | null
  >(null);

  async function getNotifications() {
    const memberData = localStorage.getItem("rise_member");

    let memberId = null;

    if (memberData) {
      try {
        const member = JSON.parse(memberData);
        memberId = member.id;
      } catch (error) {
        console.error("Gagal membaca data member:", error);
      }
    }

    let query = supabase.from("notifications").select("*").order("created_at", {
      ascending: false,
    });

    if (memberId) {
      query = query.or(`member_id.eq.${memberId},member_id.is.null`);
    } else {
      query = query.is("member_id", null);
    }

    const [listResult, countResult] = await Promise.all([
      query,
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true }),
    ]);
    const { data, error } = listResult;

    if (error) {
      console.error(error);
      return;
    }

    setNotifications(data || []);
    if (countResult.error) {
      console.error(
        "Gagal menghitung notifikasi di database:",
        countResult.error,
      );
      setTotalNotificationCount(null);
    } else {
      setTotalNotificationCount(countResult.count ?? 0);
    }

    if (memberId) {
      await supabase
        .from("notifications")
        .update({
          is_read: true,
        })
        .eq("member_id", memberId)
        .eq("is_read", false);
    }

    window.dispatchEvent(new CustomEvent("notifications-read"));
  }

  useEffect(() => {
    getNotifications();

    const memberData = localStorage.getItem("rise_member");

    let currentMemberId = null;

    if (memberData) {
      try {
        const member = JSON.parse(memberData);
        currentMemberId = member.id;
      } catch (error) {
        console.error("Gagal membaca data member:", error);
      }
    }

    const channel = supabase
      .channel("notifications-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          const newNotification: any = payload.new;

          const isPublicNotification = newNotification.member_id === null;

          const isMemberNotification =
            currentMemberId && newNotification.member_id === currentMemberId;

          if (isPublicNotification || isMemberNotification) {
            setNotifications((prev) => [newNotification, ...prev]);
            setTotalNotificationCount((count) =>
              count == null ? null : count + 1,
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.08),_transparent_45%),linear-gradient(to_bottom,#050505,#09090b_45%,#000)] px-4 py-6 text-white sm:px-6 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 flex flex-col gap-6 border-b border-white/10 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/15 bg-amber-300/[0.06] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/80">
              <Activity className="h-3.5 w-3.5" /> RISE Member Center
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl md:text-5xl">
              Notifications
            </h1>
            <p className="mt-2 text-sm text-zinc-400 sm:text-base">
              Semua pembaruan akun dan sinyal Anda, dalam satu tempat.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
        </header>

        <section
          aria-label="Ringkasan notifikasi"
          className="mb-8 grid gap-3 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-lg shadow-black/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  Total notifikasi
                </p>
                <p
                  className="mt-3 text-3xl font-bold tabular-nums text-white"
                  title={
                    totalNotificationCount == null
                      ? "Jumlah total belum tersedia"
                      : `${totalNotificationCount.toLocaleString("id-ID")} notifikasi tersimpan di database`
                  }
                  aria-label={`${totalNotificationCount?.toLocaleString("id-ID") ?? "Jumlah belum tersedia"} total notifikasi`}
                >
                  {totalNotificationCount?.toLocaleString("id-ID") ?? "—"}
                </p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-300/15 bg-amber-300/10 text-amber-200">
                <Bell className="h-5 w-5" />
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-lg shadow-black/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  Koneksi realtime
                </p>
                <p className="mt-3 inline-flex items-center gap-2 text-xl font-bold text-emerald-300">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </span>
                  Aktif
                </p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-400/15 bg-emerald-400/10 text-emerald-300">
                <Radio className="h-5 w-5" />
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 shadow-lg shadow-black/20">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  Pembaruan terakhir
                </p>
                <p className="mt-3 truncate text-sm font-semibold text-zinc-100">
                  {notifications[0]
                    ? new Date(notifications[0].created_at).toLocaleString(
                        "id-ID",
                      )
                    : "Belum ada pembaruan"}
                </p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/15 bg-cyan-300/10 text-cyan-200">
                <Clock3 className="h-5 w-5" />
              </span>
            </div>
          </div>
        </section>

        <section aria-label="Daftar notifikasi">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-zinc-300">
              Aktivitas terbaru
            </h2>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
              {notifications.length} item
            </span>
          </div>

          {notifications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.025] px-6 py-14 text-center sm:py-16">
              <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-amber-300/15 bg-amber-300/[0.07] text-amber-200">
                <BellRing className="h-6 w-6" />
              </span>
              <h2 className="text-xl font-bold text-zinc-100">
                Belum ada notifikasi
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
                Pembaruan baru akan muncul di sini secara realtime.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => {
                const isMembership = notif.type === "membership";
                const Icon = isMembership ? Users : Activity;

                return (
                  <Link
                    key={notif.id}
                    href={notif.signal_id ? `/?signal=${notif.signal_id}` : "/"}
                    className="group block rounded-2xl border border-white/[0.08] bg-gradient-to-br from-zinc-900/90 to-zinc-950/90 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-amber-300/25 hover:shadow-xl hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60 sm:p-5"
                  >
                    <div className="flex gap-4">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border ${isMembership ? "border-indigo-300/15 bg-indigo-300/[0.08] text-indigo-200" : "border-amber-300/15 bg-amber-300/[0.08] text-amber-200"}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`text-base font-bold leading-snug sm:text-lg ${isMembership ? "text-indigo-100" : "text-amber-100"}`}
                          >
                            {notif.title}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isMembership ? "border-indigo-300/15 bg-indigo-300/[0.06] text-indigo-200/80" : "border-amber-300/15 bg-amber-300/[0.06] text-amber-200/80"}`}
                          >
                            <Icon className="h-3 w-3" />
                            {isMembership ? "Membership" : "Signal"}
                          </span>
                        </div>

                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                          {notif.message}
                        </p>

                        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-zinc-500">
                          <Clock3 className="h-3.5 w-3.5" />
                          {new Date(notif.created_at).toLocaleString("id-ID")}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
