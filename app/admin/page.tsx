"use client";

import Navbar from "@/components/Navbar";
import { useEffect, useState, useRef } from "react";
import jsPDF from "jspdf";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  FileDown,
  Pencil,
  Receipt,
  Save,
  ScrollText,
  Send,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MiniTradingView from "@/components/MiniTradingView";
import FinanceRow from "../../components/FinanceRow";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { sendBotLog } from "@/lib/discord";

export default function AdminPage() {
  const router = useRouter();

  // =========================
  // AUTH
  // =========================

  const [checkingAuth, setCheckingAuth] = useState(true);

  // =========================
  // SIGNAL STATE
  // =========================

  const [signals, setSignals] = useState<any[]>([]);

  const [selectedSignal, setSelectedSignal] = useState<any>(null);

  const [signalHistory, setSignalHistory] = useState<any[]>([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [typeFilter, setTypeFilter] = useState("ALL");
  // =========================
  // FORM STATE
  // =========================

  const [emiten, setEmiten] = useState("");
  const [currentMarket, setCurrentMarket] = useState({
    price: "LIVE",
    change: "+0.00%",
    open: "-",
    high: "-",
    low: "-",
    volume: "-",
  });

  const [tradingType, setTradingType] = useState("");

  const [entry1, setEntry1] = useState("");

  const [signalDate, setSignalDate] = useState<Date | null>(new Date());

  const [entry1Date, setEntry1Date] = useState<Date | null>(new Date());

  const [entry2, setEntry2] = useState("");

  const [entry2Date, setEntry2Date] = useState<Date | null>(new Date());

  const [entry3, setEntry3] = useState("");

  const [entry3Date, setEntry3Date] = useState<Date | null>(new Date());

  const [doneDate, setDoneDate] = useState<Date | null>(new Date());

  const [avg, setAvg] = useState("");

  const [tp1, setTp1] = useState("");

  const [tp2, setTp2] = useState("");

  const [tp3, setTp3] = useState("");

  const [status, setStatus] = useState("RUNNING");

  const [highPrice, setHighPrice] = useState("");

  const [profitPercentage, setProfitPercentage] = useState("");

  const [loading, setLoading] = useState(false);

  const [sendDiscord, setSendDiscord] = useState(true);

  const [mode, setMode] = useState<
    "SIGNAL" | "WATCHLIST" | "MEMBER" | "FINANCE"
  >("SIGNAL");

  const [memberName, setMemberName] = useState("");
  const [discordUsername, setDiscordUsername] = useState("");
  const [discordUserId, setDiscordUserId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [memberPackage, setMemberPackage] = useState("Monthly");

  const [memberPassword, setMemberPassword] = useState("");
  const [memberType, setMemberType] = useState("VIP");

  useEffect(() => {
    if (memberPackage === "Lifetime") {
      setMemberPrice("0");
      return;
    }

    if (memberType === "VIP") {
      setMemberPrice("127999");
    } else {
      setMemberPrice("177999");
    }
  }, [memberType, memberPackage]);

  const [memberPrice, setMemberPrice] = useState("127999");

  const [expenseDate, setExpenseDate] = useState("");
  const [expenseName, setExpenseName] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseNote, setExpenseNote] = useState("");
  const [expenseType, setExpenseType] = useState<"SHARED" | "PERSONAL">(
    "SHARED",
  );
  const [expenseRecipient, setExpenseRecipient] = useState("Gii");
  const [editingExpenseId, setEditingExpenseId] = useState<
    number | string | null
  >(null);

  const [originalMemberPrice, setOriginalMemberPrice] = useState("");

  const [financeSettings, setFinanceSettings] = useState<any>(null);

  const [financeTransactions, setFinanceTransactions] = useState<any[]>([]);

  const [financePayouts, setFinancePayouts] = useState<any[]>([]);

  const [showPassword, setShowPassword] = useState(false);

  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<number, boolean>
  >({});

  useEffect(() => {
    const today = new Date();

    const start = today.toISOString().split("T")[0];

    let end = "";

    if (memberPackage === "Monthly") {
      const d = new Date(today);
      d.setDate(d.getDate() + 30);
      end = d.toISOString().split("T")[0];
    }

    if (memberPackage === "Quarterly") {
      const d = new Date(today);
      d.setDate(d.getDate() + 90);
      end = d.toISOString().split("T")[0];
    }

    if (memberPackage === "Semi Annual") {
      const d = new Date(today);
      d.setDate(d.getDate() + 180);
      end = d.toISOString().split("T")[0];
    }

    if (memberPackage === "Annual") {
      const d = new Date(today);
      d.setDate(d.getDate() + 365);
      end = d.toISOString().split("T")[0];
    }

    if (memberPackage === "Lifetime") {
      end = "2099-12-31";
    }

    setStartDate(start);
    setEndDate(end);
  }, [memberPackage]);

  const [members, setMembers] = useState<any[]>([]);

  const [memberFilter, setMemberFilter] = useState("ALL");

  const [memberSearch, setMemberSearch] = useState("");

  const [watchlistTitle, setWatchlistTitle] = useState("");

  const [watchlistStocks, setWatchlistStocks] = useState("");

  const [watchlistNotes, setWatchlistNotes] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);

  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);

  const memberFormRef = useRef<HTMLDivElement>(null);

  const currentTime = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const currentDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const marketSymbol = !emiten ? "^JKSE" : emiten;

        const res = await fetch(`/api/market?symbol=${marketSymbol}`);
        const data = await res.json();

        setCurrentMarket({
          price: data.price?.toString() || "-",
          change:
            data.change !== undefined ? `${data.change.toFixed(2)}%` : "0.00%",
          open: data.open?.toString() || "-",
          high: data.high?.toString() || "-",
          low: data.low?.toString() || "-",
          volume: data.volume?.toLocaleString() || "-",
        });
      } catch (error) {
        console.log(error);
      }
    };

    fetchMarket();
  }, [emiten]);
  // =========================
  // AUTH CHECK
  // =========================

  useEffect(() => {
    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setCheckingAuth(false);
    }

    checkUser();
  }, [router]);

  // =========================
  // GET SIGNALS
  // =========================

  async function getSignals() {
    const pageSize = 1000;
    let from = 0;
    let allSignals: any[] = [];

    while (true) {
      const { data, error } = await supabase
        .from("signals")
        .select("*")
        .order("tanggal_signal", {
          ascending: false,
        })
        .range(from, from + pageSize - 1);

      if (error) {
        console.error("Gagal mengambil signals:", error);
        return;
      }

      if (!data || data.length === 0) {
        break;
      }

      allSignals = [...allSignals, ...data];

      if (data.length < pageSize) {
        break;
      }

      from += pageSize;
    }

    setSignals(allSignals);
  }
  async function loadSignalHistory(signalId: number) {
    const { data, error } = await supabase
      .from("signals_updates")
      .select("*")
      .eq("signal_id", signalId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    console.log("HISTORY =", data);

    setSignalHistory(data || []);
  }

  // =========================
  // REALTIME
  // =========================

  useEffect(() => {
    getSignals();
    getMembers();

    const channel = supabase
      .channel("admin-signals")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "signals",
        },
        () => {
          getSignals();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // =========================
  // HELPER
  // =========================

  function getTick(price: number) {
    if (price >= 50 && price < 200) return 1;

    if (price >= 200 && price < 500) return 2;

    if (price >= 500 && price < 2000) return 5;

    if (price >= 2000 && price < 5000) return 10;

    return 25;
  }

  function roundToTick(price: number) {
    const tick = getTick(price);

    return Math.ceil(price / tick) * tick;
  }

  // =========================
  // AUTO AVG
  // =========================

  useEffect(() => {
    const numbers = [
      Number(entry1 || 0),
      Number(entry2 || 0),
      Number(entry3 || 0),
    ].filter((n) => n > 0);

    if (numbers.length > 0) {
      const total = numbers.reduce((a, b) => a + b, 0);

      const average = total / numbers.length;

      setAvg(Number(average.toFixed(2)).toString());
    } else {
      setAvg("");
    }
  }, [entry1, entry2, entry3]);

  // =========================
  // AUTO TP1 (3%)
  // =========================

  useEffect(() => {
    if (!avg) {
      setTp1("");
      return;
    }

    const avgPrice = Number(avg);

    const target3Percent = avgPrice * 1.03;

    const finalTp1 = roundToTick(target3Percent);

    // console.log("AVG =", avg);
    // console.log("3% =", target3Percent);
    // console.log("FINAL TP =", finalTp1);

    setTp1(finalTp1.toString());
  }, [avg]);

  // =========================
  // AUTO PROFIT
  // =========================

  useEffect(() => {
    if (!avg || !highPrice) {
      setProfitPercentage("");
      return;
    }

    const result = ((Number(highPrice) - Number(avg)) / Number(avg)) * 100;

    setProfitPercentage(Number(result.toFixed(2)).toString());
  }, [avg, highPrice]);

  // =========================
  // SAVE SIGNAL
  // =========================

  function formatLocalDate(date: Date | null) {
    if (!date) return null;

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  async function saveSignal() {
    if (!emiten || !tradingType) {
      toast.error("Lengkapi data terlebih dahulu!");
      return;
    }
    if (status === "DONE" && !highPrice) {
      toast.error("High Price wajib diisi untuk status DONE!");
      return;
    }
    setLoading(true);

    let oldSignal: any = null;
    let updateEvent = "";
    let oldTp1 = null;
    let oldAvg = null;
    const payload = {
      tanggal_signal: formatLocalDate(signalDate),
      emiten: emiten.toUpperCase(),

      trading_type: tradingType,
      entry_1: entry1 ? Number(entry1) : null,
      entry_1_date: formatLocalDate(entry1Date),

      entry_2: entry2 ? Number(entry2) : null,
      entry_2_date: formatLocalDate(entry2Date),

      entry_3: entry3 ? Number(entry3) : null,
      entry_3_date: formatLocalDate(entry3Date),

      avg: Number(avg),

      tp: null,

      tp_1: tp1 ? Number(tp1) : null,

      tp_2: tp2 ? Number(tp2) : null,

      tp_3: tp3 ? Number(tp3) : null,

      status,

      done_date: status === "DONE" ? formatLocalDate(doneDate) : null,

      high_price: Number(highPrice),

      profit_percentage: Number(profitPercentage),
    };

    let error = null;

    let newSignalId = null;

    // =========================
    // UPDATE
    // =========================

    if (editingId) {
      const { data: existingSignal } = await supabase
        .from("signals")
        .select("*")
        .eq("id", editingId)
        .single();

      oldSignal = existingSignal;
      oldTp1 = oldSignal?.tp_1 || null;
      oldAvg = oldSignal?.avg || null;
      updateEvent = "";

      if (oldSignal?.status !== "DONE" && payload.status === "DONE") {
        updateEvent = "TARGET_ACHIEVED";
      } else if (!oldSignal?.entry_3 && payload.entry_3) {
        updateEvent = "ENTRY_3_ADDED";
      } else if (!oldSignal?.entry_2 && payload.entry_2) {
        updateEvent = "ENTRY_2_ADDED";
      } else if (
        oldSignal?.tp_1 &&
        payload.tp_1 &&
        oldSignal.tp_1 !== payload.tp_1
      ) {
        updateEvent = "TP_REVISED";
      }

      const response = await supabase
        .from("signals")
        .update(payload)
        .eq("id", editingId);

      console.log("EDITING ID =", editingId);
      console.log("SIGNAL DATE =", signalDate);
      console.log("PAYLOAD =", payload);
      console.log("ERROR =", response.error);

      if (updateEvent) {
        let historyOldValue = "";
        let historyNewValue = "";
        if (updateEvent === "ENTRY_2_ADDED") {
          historyOldValue = `AVG ${oldAvg}`;
          historyNewValue = `AVG ${avg}`;
        }

        if (updateEvent === "ENTRY_3_ADDED") {
          historyOldValue = `AVG ${oldAvg}`;
          historyNewValue = `AVG ${avg}`;
        }

        if (updateEvent === "TP_REVISED") {
          historyOldValue = `TP1 ${oldTp1}`;
          historyNewValue = `TP1 ${tp1}`;
        }

        if (updateEvent === "TARGET_ACHIEVED") {
          historyOldValue = "RUNNING";
          historyNewValue = `DONE (${profitPercentage || 0}%)`;
        }
        let historyDate = formatLocalDate(signalDate);

        if (updateEvent === "ENTRY_2_ADDED") {
          historyDate = formatLocalDate(entry2Date);
        }

        if (updateEvent === "ENTRY_3_ADDED") {
          historyDate = formatLocalDate(entry3Date);
        }

        if (updateEvent === "TARGET_ACHIEVED") {
          historyDate = formatLocalDate(doneDate);
        }

        await supabase.from("signals_updates").insert([
          {
            signal_id: editingId,
            emiten: emiten,
            event_type: updateEvent,
            old_value: historyOldValue,
            new_value: historyNewValue,
            event_date: historyDate,
          },
        ]);
      }

      if (updateEvent === "TARGET_ACHIEVED") {
        await fetch("/api/push", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "🎯 TARGET ACHIEVED",
            body: `${emiten}

Profit +${profitPercentage || 0}%`,
          }),
        });
      }

      if (updateEvent === "ENTRY_2_ADDED") {
        await fetch("/api/push", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "➕ ENTRY 2 DITAMBAHKAN",
            body: `${emiten}

Entry 2 : ${entry2}
AVG Baru : ${avg}`,
          }),
        });
      }

      if (updateEvent === "ENTRY_3_ADDED") {
        await fetch("/api/push", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "➕ ENTRY 3 DITAMBAHKAN",
            body: `${emiten}

Entry 3 : ${entry3}
AVG Baru : ${avg}`,
          }),
        });
      }

      if (updateEvent === "TP_REVISED") {
        await fetch("/api/push", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "🎯 TARGET DIREVISI",
            body: `${emiten}

TP Lama : ${oldTp1}
TP Baru : ${tp1}`,
          }),
        });
      }

      error = response.error;
    }

    // =========================
    // INSERT
    // =========================
    else {
      const response = await supabase
        .from("signals")
        .insert([
          {
            ...payload,
          },
        ])
        .select()
        .single();

      newSignalId = response.data?.id;

      error = response.error;

      if (response.data) {
        await supabase.from("signals_updates").insert([
          {
            signal_id: response.data.id,
            emiten: emiten,
            event_type: "SIGNAL_CREATED",
            old_value: "-",
            new_value: `AVG ${avg}`,
            event_date: formatLocalDate(signalDate),
          },
        ]);
      }
    }

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(
      editingId ? "Signal berhasil diupdate!" : "Signal berhasil disimpan!",
    );

    if (!editingId) {
      await supabase.from("notifications").insert([
        {
          title: "📈 Signal Baru",
          message: `${emiten} masuk ${tradingType}`,
          type: "signal",
          signal_id: newSignalId,
        },
      ]);

      await fetch("/api/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "📈 Signal Baru RISE",
          body: `${emiten} • ${tradingType}
AVG ${avg}
TP1 ${tp1}`,
          signalId: newSignalId,
        }),
      });
    }

    let discordTitle = "🚀 SIGNAL BARU RISE";

    let discordColor = 0xeab308;

    if (!editingId) {
      switch (tradingType) {
        case "HAKA PREOPEN":
          discordTitle = "🔥 HAKA PREOPEN";
          discordColor = 0xf97316;
          break;

        case "BSJP":
          discordTitle = "🎯 BSJP";
          discordColor = 0x22c55e;
          break;

        case "SNIPERAN":
          discordTitle = "⚡ SNIPERAN";
          discordColor = 0xef4444;
          break;

        case "SWING":
          discordTitle = "📈 SWING TRADE";
          discordColor = 0x3b82f6;
          break;
      }
    }

    let discordChannel = "ARAHAN";

    if (status === "DONE") {
      discordChannel = "DONE";
    }

    if (!editingId) {
      switch (tradingType) {
        case "HAKA PREOPEN":
          discordChannel = "HAKA";
          break;

        case "SNIPERAN":
          discordChannel = "SNIPER";
          break;

        case "BSJP":
          discordChannel = "BSJP";
          break;

        case "SWING":
          discordChannel = "SWING";
          break;
      }
    }

    const isDoneDiscord = status === "DONE";

    const doneFields = [
      {
        name: "📈 Emiten",
        value: emiten,
        inline: true,
      },
      {
        name: "📊 Strategy",
        value: tradingType,
        inline: true,
      },
      {
        name: "📌 AVG",
        value: avg || "-",
        inline: true,
      },
      {
        name: "🚀 Profit",
        value: `${profitPercentage || 0}%`,
        inline: true,
      },
      {
        name: "🎯 Highest Price",
        value: highPrice || "-",
        inline: true,
      },
      {
        name: "📅 Signal Date",
        value: formatLocalDate(signalDate) || "-",
        inline: true,
      },
      {
        name: "✅ Done Date",
        value: formatLocalDate(doneDate) || "-",
        inline: true,
      },
    ];

    const entry2Fields = [
      {
        name: "📈 Emiten",
        value: emiten,
        inline: true,
      },
      {
        name: "📊 Strategy",
        value: tradingType,
        inline: true,
      },
      {
        name: "💰 Entry 2 Baru",
        value: entry2 || "-",
        inline: true,
      },
      {
        name: "📌 AVG",
        value: `${oldAvg || "-"} ➜ ${avg || "-"}`,
        inline: true,
      },
      {
        name: "🎯 TP Saat Ini",
        value: tp1 || "-",
        inline: true,
      },
    ];

    const entry3Fields = [
      {
        name: "📈 Emiten",
        value: emiten,
        inline: true,
      },
      {
        name: "📊 Strategy",
        value: tradingType,
        inline: true,
      },
      {
        name: "💰 Entry 3 Baru",
        value: entry3 || "-",
        inline: true,
      },
      {
        name: "📌 AVG",
        value: `${oldAvg || "-"} ➜ ${avg || "-"}`,
        inline: true,
      },
      {
        name: "🎯 TP Saat Ini",
        value: tp1 || "-",
        inline: true,
      },
    ];

    const tpRevisedFields = [
      {
        name: "📈 Emiten",
        value: emiten,
        inline: true,
      },
      {
        name: "📊 Strategy",
        value: tradingType,
        inline: true,
      },
      {
        name: "🎯 TP Lama",
        value: oldTp1?.toString() || "-",
        inline: true,
      },
      {
        name: "🎯 TP Baru",
        value: tp1 || "-",
        inline: true,
      },
    ];

    if (sendDiscord) {
      await fetch("/api/discord", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: discordChannel,

          embed: {
            title: isDoneDiscord
              ? "🎯 TARGET ACHIEVED"
              : editingId && updateEvent === "ENTRY_2_ADDED"
                ? "➕ ENTRY 2 DITAMBAHKAN"
                : editingId && updateEvent === "ENTRY_3_ADDED"
                  ? "➕ ENTRY 3 DITAMBAHKAN"
                  : editingId && updateEvent === "TP_REVISED"
                    ? "🎯 TARGET DIREVISI"
                    : editingId
                      ? "📌 UPDATE TRADE"
                      : discordTitle,

            color: editingId ? 0xf59e0b : discordColor,

            fields: isDoneDiscord
              ? doneFields
              : updateEvent === "ENTRY_2_ADDED"
                ? entry2Fields
                : updateEvent === "ENTRY_3_ADDED"
                  ? entry3Fields
                  : updateEvent === "TP_REVISED"
                    ? tpRevisedFields
                    : [
                        {
                          name: "📈 Emiten",
                          value: emiten,
                          inline: true,
                        },
                        {
                          name: "📊 Strategy",
                          value: tradingType,
                          inline: true,
                        },
                        {
                          name: "📍 Status",
                          value: status,
                          inline: true,
                        },
                        {
                          name: "💰 Entry Area",
                          value: `➊ Entry 1 : ${entry1 || "-"}
📅 ${formatLocalDate(entry1Date) || "-"}

➋ Entry 2 : ${entry2 || "-"}
📅 ${formatLocalDate(entry2Date) || "-"}

➌ Entry 3 : ${entry3 || "-"}
📅 ${formatLocalDate(entry3Date) || "-"}`,
                          inline: false,
                        },
                        {
                          name: "📌 AVG",
                          value: avg || "-",
                          inline: true,
                        },

                        {
                          name: "🎯 Target",
                          value: `${tp1 || "-"} | ${tp2 || "-"} | ${tp3 || "-"}`,
                          inline: true,
                        },
                        ...(updateEvent === "TP_REVISED"
                          ? [
                              {
                                name: "🎯 Revisi Target",
                                value: `${oldTp1} ➜ ${tp1}`,
                                inline: false,
                              },
                            ]
                          : []),
                        {
                          name: editingId
                            ? "📅 Update Date"
                            : "📅 Tanggal Signal",
                          value: editingId
                            ? currentDate
                            : formatLocalDate(signalDate) || "-",
                          inline: true,
                        },

                        {
                          name: editingId ? "🕒 Update Time" : "🕒 Waktu",
                          value: `${currentTime} WIB`,
                          inline: true,
                        },
                      ],
          },
        }),
      });
    }
    setEditingId(null);

    setEmiten("");
    setTradingType("");

    setEntry1("");
    setEntry2("");
    setEntry3("");

    setAvg("");

    setTp1("");
    setTp2("");
    setTp3("");

    setStatus("RUNNING");

    setHighPrice("");

    setProfitPercentage("");
  }

  async function sendWatchlist() {
    if (!watchlistTitle || !watchlistStocks) {
      alert("Lengkapi watchlist terlebih dahulu!");
      return;
    }

    const stocks = watchlistStocks
      .split("\n")
      .filter(Boolean)
      .map((stock) => `• ${stock}`)
      .join("\n");

    const response = await fetch("/api/discord", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        channel: "PANTAU",

        embed: {
          title: `👀 ${watchlistTitle}`,

          color: 0x06b6d4,

          description: `
📌 WATCHLIST

${stocks}

📝 Catatan

${watchlistNotes || "-"}

🔥 RITEL SOCIETY
`,
        },
      }),
    });

    const result = await response.json();

    if (result.success) {
      alert("Watchlist berhasil dikirim!");

      setWatchlistTitle("");
      setWatchlistStocks("");
      setWatchlistNotes("");
    } else {
      alert("Gagal mengirim watchlist!");
    }
  }

  async function getMembers() {
    // Ambil daftar member
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    setMembers(data || []);

    console.table(
      data?.map((m) => ({
        nama: m.nama,
        harga: m.harga,
      })),
    );

    const { data: transactions } = await supabase
      .from("finance_transactions")
      .select("*")
      .order("transaction_date", { ascending: false });

    console.log("TRANSACTIONS =", transactions);

    console.table(transactions);

    setFinanceTransactions(transactions || []);

    // Ambil pengaturan keuangan
    const { data: finance } = await supabase
      .from("finance_settings")
      .select("*")
      .single();

    if (finance) {
      setFinanceSettings(finance);
    }
    // Ambil data payout keuangan
    const { data: payouts, error: payoutError } = await supabase
      .from("finance_payouts")
      .select("*")
      .order("created_at", { ascending: false });

    if (payoutError) {
      console.error("Gagal mengambil finance_payouts:", payoutError);
      return;
    }

    setFinancePayouts(payouts || []);
    console.log("FINANCE PAYOUTS =", payouts);
    console.table(payouts);
  }

  async function saveMember() {
    let error = null;

    if (editingMemberId) {
      const response = await supabase
        .from("members")
        .update({
          nama: memberName,
          discord_username: discordUsername,
          discord_user_id: discordUserId,

          // sementara tetap isi kolom lama
          discord_id: discordUserId,

          password: memberPassword,
          role: "member",
          member_type: memberType,
          paket: memberPackage,

          harga:
            originalMemberPrice !== ""
              ? Number(originalMemberPrice)
              : Number(memberPrice),

          start_date: startDate,
          end_date: endDate,
        })
        .eq("id", editingMemberId);

      error = response.error;
    } else {
      const response = await supabase.from("members").insert([
        {
          nama: memberName,

          discord_username: discordUsername,
          discord_user_id: discordUserId,

          // sementara tetap isi kolom lama
          discord_id: discordUserId,

          password: memberPassword,
          role: "member",
          member_type: memberType,
          paket: memberPackage,
          harga: Number(memberPrice),
          start_date: startDate,
          end_date: endDate,
        },
      ]);

      error = response.error;
    }

    if (error) {
      toast.error(error.message);
      return;
    }
    // =========================
    // FINANCE TRANSACTION
    // =========================

    if (!editingMemberId) {
      await supabase.from("finance_transactions").insert([
        {
          transaction_date: startDate,
          transaction_type: "INCOME",
          member_name: memberName,
          description: `Member Baru (${memberType})`,
          category: "MEMBERSHIP",
          amount: Number(memberPrice),
        },
      ]);
    }
    // Tambahkan role Discord otomatis (hanya saat member baru)
    if (!editingMemberId) {
      try {
        const res = await fetch("/api/discord/add-role", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            discordId: discordUserId,
            memberType,
            action: "add",
          }),
        });

        const result = await res.json();

        if (!result.success) {
          console.error("Discord Role Error:", result.error);
          toast.error("Member tersimpan, tetapi role Discord gagal diberikan.");
        } else {
          // =========================
          // WELCOME DM
          // =========================

          await fetch("/api/discord/welcome", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              discordUserId,

              nama: memberName,

              username: discordUsername,

              password: memberPassword,

              memberType,

              endDate,
            }),
          });
          await fetch("/api/discord/log", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: `🟢 MEMBER BARU

👤 ${memberName}
📦 ${memberType}

✅ Role Discord berhasil diberikan
✅ Welcome DM berhasil dikirim

🕒 ${new Date().toLocaleString("id-ID")}`,
            }),
          });
        }
      } catch (err) {
        console.error(err);
      }
    }

    toast.success(
      editingMemberId
        ? "Member berhasil diupdate!"
        : "Member berhasil ditambahkan!",
    );

    await getMembers();

    setMemberName("");

    setDiscordUsername("");
    setDiscordUserId("");

    setMemberPackage("Monthly");
    setMemberPassword("");

    setOriginalMemberPrice("");

    setShowPassword(false);

    setEditingMemberId(null);

    setMemberType("VIP");
    setMemberPackage("Monthly");
    setMemberPrice("127999");
  }

  function exportPayoutPDF() {
    const doc = new jsPDF();

    const today = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("RISE", 20, 20);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("SLIP PEMBAGIAN DANA", 20, 30);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Tanggal: ${today}`, 20, 40);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(
      `Total Dana Dibagikan: ${formatRupiah(distributableFund)}`,
      20,
      50,
    );

    doc.setFont("helvetica", "normal");

    doc.setFontSize(12);
    doc.text("RINGKASAN KEUANGAN", 20, 65);

    doc.setFontSize(11);
    doc.text(`Total Income : ${formatRupiah(totalIncome)}`, 20, 75);
    doc.text(`Pengeluaran bersama : ${formatRupiah(sharedExpense)}`, 20, 83);
    doc.text(`Pengambilan pribadi : ${formatRupiah(personalExpense)}`, 20, 91);
    doc.text(`Dana Bersih : ${formatRupiah(netProfit)}`, 20, 99);

    doc.text("SALDO ALOKASI SAAT INI", 20, 115);

    const payouts = [
      {
        name: "Kas",
        percent: 5,
        amount: kasBalance,
      },
      {
        name: "Mas Ioo",
        percent: 33,
        amount: masIooBalance,
      },
      {
        name: "Mas Gii",
        percent: 26,
        amount: masGiiBalance,
      },
      {
        name: "Mas Nero",
        percent: 26,
        amount: masNeroBalance,
      },
      {
        name: "Mas Aksa",
        percent: 10,
        amount: masAksaBalance,
      },
    ];

    let y = 125;

    payouts.forEach((payout) => {
      doc.text(`${payout.name} (${payout.percent}%)`, 20, y);

      doc.text(formatRupiah(Math.round(payout.amount)), 120, y);

      y += 10;
    });

    doc.setFontSize(12);
    doc.text(`Total Pembagian: ${formatRupiah(distributableFund)}`, 20, y + 10);

    doc.save(`RISE-Slip-Pembagian-${today}.pdf`);
  }

  async function saveFinanceSettings() {
    const { error } = await supabase
      .from("finance_settings")
      .update({
        member_price: Number(memberPrice),
      })
      .eq("id", financeSettings.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Harga member berhasil diperbarui!");

    getMembers();
  }

  async function saveExpense() {
    if (!expenseDate || !expenseName || !expenseCategory || !expenseAmount) {
      toast.error("Lengkapi semua data terlebih dahulu!");
      return;
    }
    const amount = Number(expenseAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Nominal harus lebih besar dari nol.");
      return;
    }
    if (expenseType === "PERSONAL" && !expenseRecipient) {
      toast.error("Pilih admin penerima pengeluaran pribadi.");
      return;
    }
    const editingExpense =
      editingExpenseId == null
        ? null
        : financeTransactions.find(
            (transaction) =>
              String(transaction.id) === String(editingExpenseId),
          );
    if (expenseType === "PERSONAL") {
      const availableByRecipient: Record<string, number> = {
        Ioo: masIooBalance,
        Gii: masGiiBalance,
        Nero: masNeroBalance,
        Aksa: masAksaBalance,
      };
      const previousMeta = editingExpense
        ? getExpenseMeta(editingExpense)
        : null;
      const previousAmount =
        previousMeta?.expenseType === "PERSONAL" &&
        previousMeta.recipient?.toLowerCase() === expenseRecipient.toLowerCase()
          ? Number(editingExpense?.amount || 0)
          : 0;
      if (
        amount >
        (availableByRecipient[expenseRecipient] ?? 0) + previousAmount
      ) {
        toast.error(`Saldo alokasi ${expenseRecipient} tidak mencukupi.`);
        return;
      }
    }

    // Skema finance_transactions yang terlihat di sumber tidak memiliki kolom
    // type/recipient/note khusus. Simpan metadata versi-tertag di description,
    // yang merupakan kolom lama yang sudah digunakan, agar transaksi lama tetap valid.
    const meta = encodeURIComponent(
      JSON.stringify({
        version: 1,
        expenseType,
        recipient: expenseType === "PERSONAL" ? expenseRecipient : null,
        note: expenseNote,
      }),
    );
    const storedDescription = `${expenseName}\n[[RISE_EXPENSE_META:${meta}]]`;

    const transactionPayload = {
      transaction_date: expenseDate,
      transaction_type: "EXPENSE",
      member_name: expenseType === "PERSONAL" ? expenseRecipient : null,
      description: storedDescription,
      category: expenseCategory,
      amount,
    };
    if (editingExpenseId == null) {
      const { error } = await supabase
        .from("finance_transactions")
        .insert([transactionPayload]);
      if (error) {
        console.error("Gagal menyimpan pengeluaran:", error);
        toast.error(`Gagal menyimpan: ${error.message}`);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from("finance_transactions")
        .update(transactionPayload)
        .eq("id", editingExpenseId)
        .select("id")
        .maybeSingle();
      if (error) {
        console.error("Gagal memperbarui pengeluaran:", error);
        toast.error(`Gagal memperbarui: ${error.message}`);
        return;
      }
      if (!data) {
        toast.error(
          "Transaksi tidak berubah. Periksa izin UPDATE pada finance_transactions atau muat ulang halaman.",
        );
        return;
      }
    }

    toast.success(
      editingExpenseId != null
        ? "Transaksi berhasil diperbarui."
        : expenseType === "PERSONAL"
          ? "Pengambilan pribadi berhasil disimpan."
          : "Pengeluaran bersama berhasil disimpan.",
    );

    await getMembers();

    setExpenseDate("");
    setExpenseName("");
    setExpenseCategory("");
    setExpenseAmount("");
    setExpenseNote("");
    setExpenseType("SHARED");
    setExpenseRecipient("Gii");
    setEditingExpenseId(null);
  }

  function startEditExpense(transaction: any) {
    const meta = getExpenseMeta(transaction);
    setEditingExpenseId(transaction.id);
    setExpenseDate(transaction.transaction_date || "");
    setExpenseName(
      String(transaction.description || "").split("\n[[RISE_EXPENSE_META:")[0],
    );
    setExpenseCategory(transaction.category || "");
    setExpenseAmount(String(transaction.amount ?? ""));
    setExpenseNote(meta.note);
    setExpenseType(meta.expenseType);
    setExpenseRecipient(meta.recipient || "Gii");
    document
      .getElementById("finance-expense-form")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function deleteFinanceExpense(transaction: any) {
    if (transaction.category === "PAYOUT") {
      toast.error("Transaksi payout dikelola melalui riwayat pembagian dana.");
      return;
    }
    if (
      !confirm(
        `Hapus transaksi “${String(transaction.description || "").split("\n[[RISE_EXPENSE_META:")[0]}” sebesar ${formatRupiah(Number(transaction.amount || 0))}?`,
      )
    )
      return;
    const { data, error } = await supabase
      .from("finance_transactions")
      .delete()
      .eq("id", transaction.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("Gagal menghapus pengeluaran:", error);
      toast.error(error.message);
      return;
    }
    if (!data) {
      toast.error(
        "Transaksi tidak terhapus. Periksa izin DELETE pada finance_transactions atau muat ulang halaman.",
      );
      return;
    }
    if (String(editingExpenseId) === String(transaction.id)) {
      setEditingExpenseId(null);
      setExpenseDate("");
      setExpenseName("");
      setExpenseCategory("");
      setExpenseAmount("");
      setExpenseNote("");
      setExpenseType("SHARED");
      setExpenseRecipient("Gii");
    }
    toast.success("Transaksi berhasil dihapus.");
    await getMembers();
  }
  async function processPayout() {
    if (distributableFund <= 0) {
      toast.error("Tidak ada dana yang bisa dibagikan.");
      return;
    }

    const payoutPeriodValue = new Date().toISOString().slice(0, 7);

    const alreadyPaidThisPeriod = financePayouts.some(
      (payout) =>
        payout.payout_date && payout.payout_date.startsWith(payoutPeriodValue),
    );

    if (alreadyPaidThisPeriod) {
      toast.error("Pembagian dana untuk bulan ini sudah pernah diproses.");
      return;
    }

    const confirmPayout = confirm(
      `Proses pembagian dana sebesar ${formatRupiah(distributableFund)}?`,
    );

    if (!confirmPayout) return;

    const payoutDate = new Date().toISOString().split("T")[0];

    const payouts = [
      {
        recipient: "Kas",
        percentage: 5,
        amount: Math.round(kasBalance),
      },
      {
        recipient: "Mas Ioo",
        percentage: 33,
        amount: Math.round(masIooBalance),
      },
      {
        recipient: "Mas Gii",
        percentage: 26,
        amount: Math.round(masGiiBalance),
      },
      {
        recipient: "Mas Nero",
        percentage: 26,
        amount: Math.round(masNeroBalance),
      },
      {
        recipient: "Mas Aksa",
        percentage: 10,
        amount: Math.round(masAksaBalance),
      },
    ];

    const { error: payoutError } = await supabase
      .from("finance_payouts")
      .insert(
        payouts.map((payout) => ({
          payout_date: payoutDate,
          recipient: payout.recipient,
          percentage: payout.percentage,
          amount: payout.amount,
          description: "Pembagian Dana",
          status: "PAID",
        })),
      );

    if (payoutError) {
      console.error(payoutError);
      toast.error("Gagal menyimpan pembagian dana.");
      return;
    }

    const { error: expenseError } = await supabase
      .from("finance_transactions")
      .insert(
        payouts.map((payout) => ({
          transaction_date: payoutDate,
          transaction_type: "EXPENSE",
          member_name: null,
          description: `Pembagian Dana - ${payout.recipient}`,
          category: "PAYOUT",
          amount: payout.amount,
        })),
      );

    if (expenseError) {
      console.error(expenseError);
      toast.error("Payout tersimpan, tetapi transaksi keuangan gagal.");
      return;
    }

    toast.success("Pembagian dana berhasil diproses!");

    await getMembers();
  }
  // =========================
  // DELETE SIGNAL
  // =========================

  async function deleteMember(id: number) {
    const confirmDelete = confirm("Yakin ingin menghapus member ini?");

    if (!confirmDelete) return;

    const member = members.find((m) => m.id === id);

    if (member) {
      await supabase.from("finance_transactions").insert([
        {
          transaction_date: new Date().toISOString().split("T")[0],
          transaction_type: "INFO",
          member_name: member.nama,
          description: "Member Dihapus",
          category: "SYSTEM",
          amount: 0,
        },
      ]);
    }

    const { error } = await supabase.from("members").delete().eq("id", id);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Member berhasil dihapus!");

    getMembers();
  }

  async function extendMember(id: number, months: number) {
    const member = members.find((m) => m.id === id);

    if (!member) return;

    const confirmExtend = confirm(
      `Perpanjang member ${member.nama} selama ${months} bulan?`,
    );

    if (!confirmExtend) return;

    const today = new Date();

    const currentEnd =
      new Date(member.end_date) > today ? new Date(member.end_date) : today;

    currentEnd.setMonth(currentEnd.getMonth() + months);

    const newEndDate = currentEnd.toISOString().split("T")[0];

    let packagePrice = 0;

    if (member.member_type === "VIP") {
      packagePrice = 127999;
    }

    if (member.member_type === "VVIP") {
      packagePrice = 177999;
    }

    if (member.paket === "Lifetime") {
      packagePrice = 0;
    }

    const currentPrice = Number(member.harga || 0);
    if (member.paket === "Lifetime") {
      toast("Member Lifetime tidak dikenakan biaya.");
      return;
    }

    const additionalPrice = packagePrice * months;

    const newPrice = currentPrice + additionalPrice;

    const { error } = await supabase
      .from("members")
      .update({
        end_date: newEndDate,
        harga: newPrice,
        is_active: true,

        reminder_7_sent: false,
        reminder_3_sent: false,
        reminder_1_sent: false,

        last_reminder_at: null,
      })
      .eq("id", id);

    if (error) {
      toast.error(error.message);
      return;
    }
    // =========================
    // FINANCE TRANSACTION
    // =========================

    const { error: financeError } = await supabase
      .from("finance_transactions")
      .insert([
        {
          transaction_date: new Date().toISOString().split("T")[0],
          transaction_type: "INCOME",
          member_name: member.nama,
          description: `Perpanjangan Member (${member.member_type})`,
          category: "RENEWAL",
          amount: additionalPrice,
        },
      ]);

    if (financeError) {
      console.error("Gagal mencatat income renewal:", financeError);
    }
    // =========================
    // RENEWAL DM
    // =========================

    try {
      await fetch("/api/discord/renewal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          discordUserId: member.discord_user_id,
          nama: member.nama,
          memberType: member.member_type,
          endDate: newEndDate,
          months,
        }),
      });

      // =========================
      // BOT LOG RENEWAL
      // =========================
      await sendBotLog(`🔄 MEMBERSHIP DIPERPANJANG

━━━━━━━━━━━━━━━━━━

👤 Member
${member.nama}

📦 Membership
${member.member_type}

➕ Perpanjangan
+${months} Bulan

📅 Berlaku Sampai
${newEndDate}

💰 Total Harga
Rp ${newPrice.toLocaleString("id-ID")}

✅ Renewal berhasil.

🕒 ${new Date().toLocaleString("id-ID")}
`);
    } catch (err) {
      console.error(err);
    }

    toast.success(`Membership diperpanjang ${months} bulan`);

    getMembers();
  }

  async function extendMemberDays(id: number, days: number) {
    const member = members.find((m) => m.id === id);

    if (!member) return;

    const confirmExtend = confirm(
      `Tambahkan ${days} hari untuk member ${member.nama}?`,
    );

    if (!confirmExtend) return;

    const today = new Date();

    const currentEnd =
      new Date(member.end_date) > today ? new Date(member.end_date) : today;

    currentEnd.setDate(currentEnd.getDate() + days);

    const newEndDate = currentEnd.toISOString().split("T")[0];

    const { error } = await supabase
      .from("members")
      .update({
        end_date: newEndDate,
        is_active: true,

        reminder_7_sent: false,
        reminder_3_sent: false,
        reminder_1_sent: false,

        last_reminder_at: null,
      })
      .eq("id", id);

    if (error) {
      toast.error(error.message);
      return;
    }

    // =========================
    // DISCORD DM
    // =========================

    try {
      await fetch("/api/discord/renewal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          discordUserId: member.discord_user_id,
          nama: member.nama,
          memberType: member.member_type,
          endDate: newEndDate,
          days,
        }),
      });

      // =========================
      // BOT LOG
      // =========================

      await sendBotLog(`🎁 BONUS MEMBERSHIP

━━━━━━━━━━━━━━━━━━

👤 Member
${member.nama}

📦 Membership
${member.member_type}

➕ Bonus Perpanjangan
+${days} Hari

📅 Berlaku Sampai
${newEndDate}

💰 Biaya
GRATIS

✅ Bonus berhasil diberikan.

🕒 ${new Date().toLocaleString("id-ID")}
`);
    } catch (err) {
      console.error(err);
    }

    toast.success(`Membership ${member.nama} ditambah ${days} hari`);

    await getMembers();
  }

  async function toggleMemberStatus(id: number, active: boolean) {
    const confirmAction = confirm(
      active ? "Aktifkan member ini?" : "Nonaktifkan member ini?",
    );

    if (!confirmAction) return;

    const { error } = await supabase
      .from("members")
      .update({
        is_active: active,
      })
      .eq("id", id);

    const member = members.find((m) => m.id === id);

    if (member) {
      await fetch(
        active ? "/api/discord/add-role" : "/api/discord/remove-role",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            discordId: member.discord_user_id,
            memberType: member.member_type,
          }),
        },
      );
    }

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(
      active ? "Member berhasil diaktifkan." : "Member berhasil dinonaktifkan.",
    );

    getMembers();
  }

  async function deleteSignal(id: number) {
    const confirmDelete = confirm("Yakin ingin menghapus signal ini?");

    if (!confirmDelete) return;

    await supabase.from("signals_updates").delete().eq("signal_id", id);

    const { error } = await supabase.from("signals").delete().eq("id", id);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Signal berhasil dihapus!");
  }

  async function sendReminder() {
    if (expiringMembers.length === 0) {
      toast("Tidak ada member yang perlu diingatkan.");
      return;
    }

    for (const member of expiringMembers) {
      const daysLeft = Math.ceil(
        (new Date(member.end_date).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24),
      );

      await fetch("/api/discord", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: "MEMBER_REMINDER",

          embed: {
            title: "⏰ MEMBERSHIP REMINDER",

            color: 0xf59e0b,

            fields: [
              {
                name: "👤 Nama",
                value: member.nama,
                inline: true,
              },
              {
                name: "🏷 Member",
                value: member.member_type,
                inline: true,
              },
              {
                name: "📦 Paket",
                value: member.paket,
                inline: true,
              },
              {
                name: "📅 Berakhir",
                value: member.end_date,
                inline: true,
              },
              {
                name: "⌛ Sisa",
                value: `${daysLeft} hari`,
                inline: true,
              },
              {
                name: "Discord",
                value: `<@${member.discord_user_id ?? member.discord_id}>`,
                inline: false,
              },
            ],
          },
        }),
      });
    }

    toast.success(
      `Reminder berhasil dikirim ke ${expiringMembers.length} member.`,
    );
  }

  // =========================
  // FORMAT DATE
  // =========================

  // =========================
  // FILTERED SIGNALS
  // =========================

  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) => member.is_active && new Date(member.end_date) > new Date(),
  ).length;

  const expiredMembers = members.filter(
    (member) => !member.is_active || new Date(member.end_date) <= new Date(),
  ).length;

  const expiringMembers = members.filter((member) => {
    const daysLeft = Math.ceil(
      (new Date(member.end_date).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );

    return daysLeft > 0 && daysLeft <= 7;
  });

  const warningMembers = expiringMembers.length;

  const filteredMembers = members.filter((member) => {
    const daysLeft = Math.ceil(
      (new Date(member.end_date).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );

    const keyword = memberSearch.toLowerCase();

    const cocokSearch =
      member.nama?.toLowerCase().includes(keyword) ||
      member.discord_username?.toLowerCase().includes(keyword) ||
      member.discord_user_id?.toLowerCase().includes(keyword) ||
      member.discord_id?.toLowerCase().includes(keyword);

    if (memberFilter === "ACTIVE") {
      return member.is_active && daysLeft > 7 && cocokSearch;
    }

    if (memberFilter === "WARNING") {
      return member.is_active && daysLeft > 0 && daysLeft <= 7 && cocokSearch;
    }

    if (memberFilter === "EXPIRED") {
      return (!member.is_active || daysLeft <= 0) && cocokSearch;
    }

    return cocokSearch;
  });

  function getExpenseMeta(transaction: any): {
    expenseType: "SHARED" | "PERSONAL";
    recipient: string | null;
    note: string;
  } {
    const marker = "\n[[RISE_EXPENSE_META:";
    const description = String(transaction?.description || "");
    const markerIndex = description.lastIndexOf(marker);
    if (markerIndex < 0)
      return { expenseType: "SHARED", recipient: null, note: "" };
    try {
      const encoded = description
        .slice(markerIndex + marker.length)
        .replace(/\]\]$/, "");
      const meta = JSON.parse(decodeURIComponent(encoded));
      if (meta?.version === 1 && meta.expenseType === "PERSONAL") {
        return {
          expenseType: "PERSONAL",
          recipient: String(meta.recipient || transaction.member_name || ""),
          note: String(meta.note || ""),
        };
      }
      return {
        expenseType: "SHARED",
        recipient: null,
        note: String(meta.note || ""),
      };
    } catch {
      // Metadata rusak tidak boleh membuat transaksi dianggap pribadi dan lolos dari kas bersama.
      return { expenseType: "SHARED", recipient: null, note: "" };
    }
  }

  const isPersonalExpense = (t: any) =>
    t.transaction_type === "EXPENSE" &&
    getExpenseMeta(t).expenseType === "PERSONAL";
  const totalIncome = financeTransactions
    .filter((t) => t.transaction_type === "INCOME")
    .reduce((total, t) => total + Number(t.amount || 0), 0);

  const sharedExpense = financeTransactions
    .filter((t) => t.transaction_type === "EXPENSE")
    .filter((t) => !isPersonalExpense(t) && t.category !== "PAYOUT")
    .reduce((total, t) => total + Number(t.amount || 0), 0);

  const personalExpense = financeTransactions
    .filter(isPersonalExpense)
    .reduce((total, t) => total + Number(t.amount || 0), 0);

  const payoutExpense = financeTransactions
    .filter((t) => t.transaction_type === "EXPENSE" && t.category === "PAYOUT")
    .reduce((total, t) => total + Number(t.amount || 0), 0);
  const totalExpense = sharedExpense + personalExpense + payoutExpense;

  // DANA BERSIH
  const netProfit = totalIncome - totalExpense;

  // Setiap alokasi dikurangi payout sebelumnya dan pengambilan pribadi milik admin itu saja.
  const allocatedBeforeWithdrawals = Math.max(totalIncome - sharedExpense, 0);
  const paidTo = (recipient: string) =>
    financePayouts
      .filter(
        (p: any) =>
          String(p.recipient || "").toLowerCase() === recipient.toLowerCase(),
      )
      .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
  const drawnBy = (recipient: string) =>
    financeTransactions
      .filter(isPersonalExpense)
      .filter(
        (t: any) =>
          getExpenseMeta(t).recipient?.toLowerCase() ===
          recipient.toLowerCase(),
      )
      .reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const kasBalance = Math.max(
    allocatedBeforeWithdrawals * 0.05 - paidTo("Kas"),
    0,
  );
  const masIooBalance = Math.max(
    allocatedBeforeWithdrawals * 0.33 - paidTo("Mas Ioo") - drawnBy("Ioo"),
    0,
  );
  const masGiiBalance = Math.max(
    allocatedBeforeWithdrawals * 0.26 - paidTo("Mas Gii") - drawnBy("Gii"),
    0,
  );
  const masNeroBalance = Math.max(
    allocatedBeforeWithdrawals * 0.26 - paidTo("Mas Nero") - drawnBy("Nero"),
    0,
  );
  const masAksaBalance = Math.max(
    allocatedBeforeWithdrawals * 0.1 - paidTo("Mas Aksa") - drawnBy("Aksa"),
    0,
  );
  const distributableFund =
    kasBalance +
    masIooBalance +
    masGiiBalance +
    masNeroBalance +
    masAksaBalance;

  const currentPayoutPeriod = new Date().toISOString().slice(0, 7);

  const alreadyPaidThisPeriod = financePayouts.some(
    (payout) =>
      payout.payout_date && payout.payout_date.startsWith(currentPayoutPeriod),
  );

  const currentPeriodPayouts = financePayouts.filter(
    (payout) =>
      payout.payout_date && payout.payout_date.startsWith(currentPayoutPeriod),
  );

  const totalPayoutThisPeriod = currentPeriodPayouts.reduce(
    (total, payout) => total + Number(payout.amount || 0),
    0,
  );

  const payoutRecipientCount = currentPeriodPayouts.length;

  const payoutHistoryByPeriod = financePayouts.reduce(
    (groups: Record<string, any[]>, payout: any) => {
      const period = payout.payout_date?.slice(0, 7) || "Tanpa Periode";

      if (!groups[period]) {
        groups[period] = [];
      }

      groups[period].push(payout);

      return groups;
    },
    {},
  );

  // PEMBAGIAN DANA
  const kasAmount = kasBalance;
  const masIoo = masIooBalance;
  const masGii = masGiiBalance;
  const masNero = masNeroBalance;
  const masAksa = masAksaBalance;

  const monthlyIncome = Array.from({ length: 12 }, (_, index) => {
    const income = financeTransactions
      .filter((t) => {
        if (t.transaction_type !== "INCOME") return false;

        const date = new Date(t.transaction_date);

        return date.getMonth() === index;
      })
      .reduce((total, t) => total + Number(t.amount || 0), 0);

    return {
      month: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ][index],
      income,
    };
  });

  const filteredSignals = signals.filter((signal) => {
    const cocokSearch = signal.emiten
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const cocokStatus =
      statusFilter === "ALL" ? true : signal.status === statusFilter;

    const cocokType =
      typeFilter === "ALL" ? true : signal.trading_type === typeFilter;

    return cocokSearch && cocokStatus && cocokType;
  });

  function formatRupiah(value: number) {
    return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
  }

  function formatPayoutPeriod(period: string) {
    if (!period || period === "Tanpa Periode") return period;

    const [year, month] = period.split("-");

    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return `${monthNames[Number(month) - 1]} ${year}`;
  }

  function formatDate(date: string) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // =========================
  // LOADING
  // =========================

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/logo-navbar.png"
            alt="Loading"
            className="w-20 h-20 rounded-full border-2 border-amber-300 animate-pulse"
          />

          <h1 className="text-amber-300 text-xl md:text-2xl font-black tracking-tight">
            Checking Admin Access...
          </h1>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-x-hidden bg-gradient-to-b from-black via-zinc-950 to-black text-white p-3 sm:p-4 md:p-10">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">
          <div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-amber-300 leading-none drop-shadow-[0_0_25px_rgba(252,211,77,0.15)]">
              ADMIN PANEL
            </h1>

            <p className="text-zinc-500 mt-3 text-sm md:text-base">
              Kelola signal trading RISE
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={async () => {
                await supabase.auth.signOut();

                router.push("/login");
              }}
              className="w-full md:w-auto bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 transition-all duration-200 px-5 py-3 rounded-2xl font-bold text-sm md:text-base"
            >
              LOGOUT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-6 sm:grid-cols-4 sm:gap-3">
          <button
            onClick={() => setMode("SIGNAL")}
            className={`w-full px-3 py-3 text-xs sm:px-4 sm:text-sm md:px-6 md:text-base rounded-xl md:rounded-2xl font-bold transition-all whitespace-nowrap ${
              mode === "SIGNAL"
                ? "bg-amber-300 text-black"
                : "bg-zinc-900 text-zinc-400 border border-white/5"
            }`}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Activity className="h-4 w-4" strokeWidth={1.8} />
              SIGNAL
            </span>
          </button>

          <button
            onClick={() => setMode("WATCHLIST")}
            className={`w-full px-3 py-3 text-xs sm:px-4 sm:text-sm md:px-6 md:text-base rounded-xl md:rounded-2xl font-bold transition-all whitespace-nowrap ${
              mode === "WATCHLIST"
                ? "bg-cyan-400 text-black"
                : "bg-zinc-900 text-zinc-400 border border-white/5"
            }`}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Bookmark className="h-4 w-4" strokeWidth={1.8} />
              WATCHLIST
            </span>
          </button>

          <button
            onClick={() => setMode("MEMBER")}
            className={`w-full px-3 py-3 text-xs sm:px-4 sm:text-sm md:px-6 md:text-base rounded-xl md:rounded-2xl font-bold transition-all whitespace-nowrap ${
              mode === "MEMBER"
                ? "bg-emerald-400 text-black"
                : "bg-zinc-900 text-zinc-400 border border-white/5"
            }`}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Users className="h-4 w-4" strokeWidth={1.8} />
              MEMBER
            </span>
          </button>

          <button
            onClick={() => setMode("FINANCE")}
            className={`w-full px-3 py-3 text-xs sm:px-4 sm:text-sm md:px-6 md:text-base rounded-xl md:rounded-2xl font-bold transition-all whitespace-nowrap ${
              mode === "FINANCE"
                ? "bg-emerald-500 text-white"
                : "bg-zinc-900 text-zinc-400 border border-white/5"
            }`}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Wallet className="h-4 w-4" strokeWidth={1.8} />
              KEUANGAN
            </span>
          </button>
        </div>

        {/* FORM */}
        {mode === "SIGNAL" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="w-full xl:col-span-8 bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl p-4 md:p-8 shadow-[0_0_60px_rgba(0,0,0,0.35)] space-y-4 md:space-y-5">
              {/* EMITEN */}
              <input
                type="text"
                placeholder="Masukkan kode emiten..."
                value={emiten}
                onChange={(e) => setEmiten(e.target.value.toUpperCase())}
                className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] uppercase tracking-widest font-bold transition-all"
              />

              {/* TRADING TYPE */}
              <select
                value={tradingType}
                onChange={(e) => setTradingType(e.target.value)}
                className="appearance-none w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              >
                <option value="" className="bg-black text-white">
                  Pilih Trading Type
                </option>

                <option value="HAKA PREOPEN" className="bg-black text-white">
                  HAKA PREOPEN
                </option>

                <option value="BSJP" className="bg-black text-white">
                  BSJP
                </option>

                <option value="SNIPERAN" className="bg-black text-white">
                  SNIPERAN
                </option>

                <option value="SWING" className="bg-black text-white">
                  SWING
                </option>
              </select>

              {/* SIGNAL DATE */}
              <div className="mb-4">
                <p className="text-zinc-400 mb-2">Signal Date</p>

                <DatePicker
                  selected={signalDate}
                  onChange={(date: Date | null) => setSignalDate(date)}
                  dateFormat="EEEE, d MMMM yyyy"
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                  placeholderText="Pilih tanggal signal"
                />
              </div>

              {/* ENTRY 1 */}
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Entry 1"
                  value={entry1}
                  onChange={(e) => setEntry1(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                />

                <DatePicker
                  selected={entry1Date}
                  onChange={(date: Date | null) => setEntry1Date(date)}
                  dateFormat="EEEE, d MMMM yyyy"
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                  placeholderText="Pilih tanggal"
                />
              </div>

              {/* ENTRY 2 */}
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Entry 2"
                  value={entry2}
                  onChange={(e) => setEntry2(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                />

                <DatePicker
                  selected={entry2Date}
                  onChange={(date: Date | null) => setEntry2Date(date)}
                  dateFormat="EEEE, d MMMM yyyy"
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                  placeholderText="Pilih tanggal"
                />
              </div>

              {/* ENTRY 3 */}
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Entry 3"
                  value={entry3}
                  onChange={(e) => setEntry3(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                />

                <DatePicker
                  selected={entry3Date}
                  onChange={(date: Date | null) => setEntry3Date(date)}
                  dateFormat="EEEE, d MMMM yyyy"
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                  placeholderText="Pilih tanggal"
                />
              </div>

              {/* AVG */}
              <div>
                <label className="block text-zinc-400 mb-2 font-semibold">
                  AVG (AUTO)
                </label>

                <div className="w-full bg-amber-300/10 border border-amber-300/20 text-amber-200 rounded-2xl p-4 font-black tracking-tight text-xl">
                  {avg || "0"}
                </div>
              </div>

              {/* TP */}
              <div className="grid md:grid-cols-3 gap-4">
                <input
                  type="number"
                  placeholder="TP 1"
                  value={tp1}
                  onChange={(e) => setTp1(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4"
                />

                <input
                  type="number"
                  placeholder="TP 2"
                  value={tp2}
                  onChange={(e) => setTp2(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4"
                />

                <input
                  type="number"
                  placeholder="TP 3"
                  value={tp3}
                  onChange={(e) => setTp3(e.target.value)}
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4"
                />
              </div>

              {/* STATUS */}
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="appearance-none w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              >
                <option value="RUNNING" className="bg-black text-white">
                  RUNNING
                </option>

                <option value="DONE" className="bg-black text-white">
                  DONE
                </option>
              </select>

              <div className="flex items-center gap-3 mt-2">
                <input
                  type="checkbox"
                  checked={sendDiscord}
                  onChange={(e) => setSendDiscord(e.target.checked)}
                  className="w-5 h-5"
                />

                <label className="text-zinc-300 font-medium">
                  Kirim ke Discord
                </label>
              </div>

              {status === "DONE" && (
                <DatePicker
                  selected={doneDate}
                  onChange={(date: Date | null) => setDoneDate(date)}
                  dateFormat="EEEE, d MMMM yyyy"
                  className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
                  placeholderText="Pilih tanggal DONE"
                />
              )}

              {/* HIGH PRICE */}
              <input
                type="number"
                placeholder="High Price"
                value={highPrice}
                onChange={(e) => setHighPrice(e.target.value)}
                className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl p-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              />

              {/* PROFIT */}
              <div>
                <label className="block text-zinc-400 mb-2 font-semibold">
                  PROFIT PERCENTAGE (AUTO)
                </label>

                <div
                  className={`w-full rounded-2xl p-4 font-bold text-xl border ${
                    Number(profitPercentage) >= 0
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                  }`}
                >
                  {profitPercentage || "0"}%
                </div>
              </div>
            </div>
            <div className="sticky top-28 self-start xl:col-span-4 bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl p-6 shadow-[0_0_60px_rgba(0,0,0,0.35)]">
              <h2 className="text-xl md:text-2xl font-black text-amber-300 mb-6 tracking-tight">
                MARKET INFO
              </h2>

              {currentMarket ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                    <div>
                      <p className="text-zinc-500 text-xs">SYMBOL</p>

                      <h3 className="text-white font-bold mt-1">
                        {emiten ? `IDX:${emiten}` : "INDEX:JKSE"}
                      </h3>
                    </div>

                    <div className="text-right">
                      <p className="text-zinc-500 text-xs tracking-widest">
                        CONNECTION STATUS
                      </p>
                      <h3
                        className={`font-bold mt-1 ${
                          emiten ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        {emiten ? "● MARKET ACTIVE" : "Waiting Symbol..."}
                      </h3>
                    </div>
                  </div>
                  <div>
                    <p className="text-zinc-400 text-sm font-semibold tracking-wide">
                      LIVE MARKET PRICE
                    </p>
                    <p className="text-zinc-600 text-xs mt-1">
                      Last update {currentTime} WIB
                    </p>

                    <div className="flex items-center gap-3 mt-2 animate-pulse">
                      <h1
                        className={`text-4xl md:text-5xl font-black tracking-tight ${
                          currentMarket.change.includes("-")
                            ? "text-rose-400"
                            : "text-white"
                        }`}
                      >
                        {currentMarket.price}
                      </h1>

                      <span
                        className={`font-bold text-lg ${
                          currentMarket.change.includes("-")
                            ? "text-rose-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {currentMarket.change}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                      <p className="text-zinc-500 text-sm">OPEN</p>

                      <h3 className="text-white text-xl font-bold mt-1">
                        {currentMarket.open}
                      </h3>
                    </div>

                    <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                      <p className="text-zinc-500 text-sm">HIGH</p>

                      <h3 className="text-emerald-400 text-xl font-bold mt-1">
                        {currentMarket.high}
                      </h3>
                    </div>

                    <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                      <p className="text-zinc-500 text-sm">LOW</p>

                      <h3 className="text-rose-400 text-xl font-bold mt-1">
                        {currentMarket.low}
                      </h3>
                    </div>

                    <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                      <p className="text-zinc-500 text-sm">VOL</p>

                      <h3 className="text-cyan-400 text-xl font-bold mt-1">
                        {currentMarket.volume}
                      </h3>
                    </div>
                  </div>
                  <div className="pt-2">
                    <MiniTradingView
                      symbol={emiten ? `IDX:${emiten}` : "INDEX:JKSE"}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-zinc-500">Ketik kode emiten...</div>
              )}
            </div>
          </div>
        )}
        {mode === "WATCHLIST" && (
          <div className="bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl p-8">
            <h2 className="text-3xl font-black text-cyan-400 mb-6">
              <span className="inline-flex items-center justify-center gap-2">
                <Bookmark className="h-4 w-4" strokeWidth={1.8} />
                WATCHLIST
              </span>
            </h2>

            <input
              type="text"
              placeholder="Judul Watchlist..."
              value={watchlistTitle}
              onChange={(e) => setWatchlistTitle(e.target.value)}
              className="w-full bg-black border border-white/5 rounded-2xl p-4 mb-4"
            />

            <textarea
              placeholder="Daftar emiten..."
              value={watchlistStocks}
              onChange={(e) => setWatchlistStocks(e.target.value)}
              rows={8}
              className="w-full bg-black border border-white/5 rounded-2xl p-4 mb-4"
            />

            <textarea
              placeholder="Catatan..."
              value={watchlistNotes}
              onChange={(e) => setWatchlistNotes(e.target.value)}
              rows={4}
              className="w-full bg-black border border-white/5 rounded-2xl p-4"
            />
          </div>
        )}

        {mode === "MEMBER" && (
          <>
            <div
              ref={memberFormRef}
              className="bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl p-8"
            >
              <h2 className="text-3xl font-black text-emerald-400 mb-6">
                MEMBER MANAGEMENT
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nama Member"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                />

                <input
                  type="text"
                  placeholder="Discord Username"
                  value={discordUsername}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                />

                <input
                  type="text"
                  placeholder="Discord User ID"
                  value={discordUserId}
                  onChange={(e) => setDiscordUserId(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password Member"
                    value={memberPassword}
                    onChange={(e) => setMemberPassword(e.target.value)}
                    className="
w-full
bg-black
border
border-white/10
rounded-2xl
px-4
py-4
pr-14
text-white
placeholder:text-zinc-500
"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="
absolute
right-4
top-1/2
-transform
-translate-y-1/2
text-zinc-400
hover:text-amber-300
transition-all
duration-200
"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Harga Paket
                  </label>

                  <input
                    type="number"
                    value={memberPrice}
                    onChange={(e) => setMemberPrice(e.target.value)}
                    placeholder="127999"
                    className="
w-full
bg-black
border
border-white/10
rounded-2xl
px-4
py-4
text-white
placeholder:text-zinc-500
"
                  />
                </div>

                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                />

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                />
                <select
                  value={memberType}
                  onChange={(e) => setMemberType(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                >
                  <option value="VIP"> VIP</option>
                  <option value="VVIP"> VVIP</option>
                </select>
                <select
                  value={memberPackage}
                  onChange={(e) => setMemberPackage(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Semi Annual">6 Months</option>
                  <option value="Annual">12 Months</option>
                  <option value="Lifetime">Lifetime</option>
                </select>
                <div className="flex gap-3 mt-6">
                  {editingMemberId && (
                    <button
                      onClick={() => {
                        setEditingMemberId(null);

                        setMemberName("");
                        setDiscordUsername("");
                        setDiscordUserId("");

                        setMemberPackage("Monthly");

                        setStartDate("");
                        setEndDate("");

                        setMemberPassword("");

                        setShowPassword(false);

                        setOriginalMemberPrice("");

                        setMemberPrice(
                          financeSettings?.member_price?.toString() || "127999",
                        );
                      }}
                      className="
      bg-zinc-800
      hover:bg-zinc-700
      border
      border-white/10
      text-white
      font-bold
      px-6
      py-3
      rounded-xl
    "
                    >
                      CANCEL EDIT
                    </button>
                  )}
                  <button
                    onClick={saveMember}
                    className="
      bg-emerald-500
      hover:bg-emerald-400
      text-black
      font-bold
      px-6
      py-3
      rounded-xl
    "
                  >
                    {editingMemberId ? (
                      <span className="inline-flex items-center gap-2">
                        <Pencil className="h-4 w-4" />
                        UPDATE MEMBER
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        SIMPAN MEMBER
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-3xl p-6 mt-8 mb-6">
              <h2 className="text-2xl font-black text-amber-300 mb-5">
                <span className="inline-flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Pengaturan Keuangan
                </span>
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-zinc-900 border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-zinc-400 text-sm">Total Member</p>

                  <h2 className="text-3xl font-black text-white mt-2">
                    {totalMembers}
                  </h2>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-emerald-300 text-sm">Member Aktif</p>

                  <h2 className="text-3xl font-black text-emerald-400 mt-2">
                    {activeMembers}
                  </h2>
                </div>

                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-cyan-300 text-sm">Harga Member</p>

                  <h2 className="text-2xl font-black text-cyan-400 mt-2">
                    {formatRupiah(Number(memberPrice))}
                  </h2>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-amber-300 text-sm">Total Pemasukan</p>

                  <h2 className="text-2xl font-black text-amber-400 mt-2">
                    {formatRupiah(totalIncome)}
                  </h2>
                </div>

                <div
                  className={`
    rounded-2xl
    p-5
    border
    transition-all
    duration-1000
    ${
      warningMembers > 0
        ? "bg-rose-500/10 border-rose-500 animate-pulse shadow-[0_0_25px_rgba(239,68,68,0.45)]"
        : "bg-zinc-900 border-white/10"
    }
  `}
                >
                  <p className="text-rose-300 text-sm">Hampir Expired</p>

                  <h2 className="text-3xl font-black text-rose-400 mt-2">
                    {warningMembers}
                  </h2>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Harga Member
                  </label>

                  <input
                    type="number"
                    value={memberPrice}
                    onChange={(e) => setMemberPrice(e.target.value)}
                    className="
w-full
bg-black
border
border-white/10
rounded-2xl
px-4
py-4
text-white
"
                  />
                </div>

                <button
                  onClick={saveFinanceSettings}
                  className="
bg-amber-300
hover:bg-amber-200
text-black
font-black
rounded-2xl
py-4
transition-all
"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <Save className="h-4 w-4" />
                    SIMPAN HARGA
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-8 mb-8 bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-3xl p-6">
              <h2 className="text-2xl font-black text-emerald-400 mb-6">
                <span className="inline-flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Grafik Pemasukan Bulanan
                </span>
              </h2>

              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyIncome}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="month" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111",
                        border: "1px solid #333",
                      }}
                      itemStyle={{ color: "#fff" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="income"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ stroke: "#10b981", strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: "#10b981" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-2xl font-black text-cyan-400 mb-5">
                <span className="inline-flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Pembagian Dana
                </span>
              </h3>

              <div className="space-y-4">
                <FinanceRow
                  title="Kas"
                  percent={5}
                  amount={kasAmount}
                  color="bg-zinc-500"
                />

                <FinanceRow
                  title="Mas Ioo"
                  percent={33}
                  amount={masIoo}
                  color="bg-amber-400"
                />

                <FinanceRow
                  title="Mas Gii"
                  percent={26}
                  amount={masGii}
                  color="bg-cyan-400"
                />

                <FinanceRow
                  title="Mas Nero"
                  percent={26}
                  amount={masNero}
                  color="bg-emerald-400"
                />

                <FinanceRow
                  title="Mas Aksa"
                  percent={10}
                  amount={masAksa}
                  color="bg-violet-400"
                />
              </div>
            </div>
            <div className="mt-8">
              <h3 className="text-2xl font-black text-amber-300 mb-5">
                <span className="inline-flex items-center gap-2">
                  <ScrollText className="h-5 w-5" />
                  Riwayat Pembagian Dana
                </span>
              </h3>

              {financePayouts.length === 0 ? (
                <div className="bg-zinc-900 border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0 text-zinc-500">
                  Belum ada riwayat pembagian dana.
                </div>
              ) : (
                <div className="space-y-3">
                  {financePayouts.map((payout) => (
                    <div
                      key={payout.id}
                      className="bg-zinc-900 border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0"
                    >
                      <div className="flex justify-between">
                        <span className="font-bold text-white">
                          {payout.recipient}
                        </span>

                        <span className="font-black text-emerald-400">
                          {formatRupiah(Number(payout.amount || 0))}
                        </span>
                      </div>

                      <p className="text-sm text-zinc-500 mt-2">
                        {payout.created_at
                          ? formatDate(payout.created_at)
                          : "-"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-8 mb-8 bg-zinc-900 border border-amber-400/20 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-amber-300">
                  <span className="inline-flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Member Hampir Expired
                  </span>
                </h2>

                <button
                  onClick={sendReminder}
                  className="
      bg-amber-300
      hover:bg-amber-200
      text-black
      font-bold
      px-5
      py-2
      rounded-xl
      transition-all
    "
                >
                  <span className="inline-flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Kirim Reminder
                  </span>
                </button>
              </div>

              {expiringMembers.length === 0 ? (
                <div className="text-emerald-400 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Tidak ada member yang akan expired dalam 7 hari.
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {expiringMembers.map((member) => {
                    const daysLeft = Math.ceil(
                      (new Date(member.end_date).getTime() -
                        new Date().getTime()) /
                        (1000 * 60 * 60 * 24),
                    );

                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between bg-black border border-white/10 rounded-2xl px-5 py-4"
                      >
                        <div>
                          <p className="text-white font-bold">{member.nama}</p>

                          <p className="text-zinc-500 text-sm">
                            {member.discord_id}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-amber-400 font-black">
                            {daysLeft} Hari Lagi
                          </p>

                          <p className="text-zinc-500 text-sm">
                            Berakhir {formatDate(member.end_date)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap gap-3 mb-4">
                <button
                  onClick={() => setMemberFilter("ALL")}
                  className={`px-4 py-2 rounded-xl font-bold ${
                    memberFilter === "ALL"
                      ? "bg-white text-black"
                      : "bg-zinc-900 text-zinc-400 border border-white/10"
                  }`}
                >
                  ALL ({totalMembers})
                </button>

                <button
                  onClick={() => setMemberFilter("ACTIVE")}
                  className={`px-4 py-2 rounded-xl font-bold ${
                    memberFilter === "ACTIVE"
                      ? "bg-emerald-400 text-black"
                      : "bg-zinc-900 text-zinc-400 border border-white/10"
                  }`}
                >
                  ACTIVE ({activeMembers})
                </button>

                <button
                  onClick={() => setMemberFilter("WARNING")}
                  className={`px-4 py-2 rounded-xl font-bold ${
                    memberFilter === "WARNING"
                      ? "bg-amber-400 text-black"
                      : "bg-zinc-900 text-zinc-400 border border-white/10"
                  }`}
                >
                  WARNING ({warningMembers})
                </button>

                <button
                  onClick={() => setMemberFilter("EXPIRED")}
                  className={`px-4 py-2 rounded-xl font-bold ${
                    memberFilter === "EXPIRED"
                      ? "bg-rose-400 text-black"
                      : "bg-zinc-900 text-zinc-400 border border-white/10"
                  }`}
                >
                  EXPIRED ({expiredMembers})
                </button>
              </div>
              <h3 className="text-2xl font-black text-amber-300 mb-4">
                DAFTAR MEMBER
              </h3>

              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Cari nama atau discord..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="
      w-full
      bg-black
      border
      border-white/10
      rounded-xl
      px-4
      py-3
      text-white
    "
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-3">Nama</th>
                      <th className="text-left p-3">Discord Username</th>
                      <th className="text-left p-3">Discord User ID</th>
                      <th className="text-left p-3">Password</th>
                      <th className="text-left p-3">Paket</th>
                      <th className="text-left p-3">Tipe</th>
                      <th className="text-left p-3">Harga</th>
                      <th className="text-left p-3">Mulai</th>
                      <th className="text-left p-3">Berakhir</th>
                      <th className="text-left p-3">Sisa Hari</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="border-b border-white/5">
                        <td className="p-3">{member.nama}</td>

                        <td className="p-3">{member.discord_username}</td>

                        <td className="p-3 font-mono text-cyan-400">
                          {member.discord_user_id}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono">
                              {visiblePasswords[member.id]
                                ? member.password
                                : "••••••••"}
                            </span>

                            <button
                              onClick={() =>
                                setVisiblePasswords((prev) => ({
                                  ...prev,
                                  [member.id]: !prev[member.id],
                                }))
                              }
                              className="
text-zinc-400
hover:text-amber-300
transition-all
"
                            >
                              {visiblePasswords[member.id] ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              member.paket === "Lifetime"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {member.paket}
                          </span>
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              member.member_type === "VIP"
                                ? "bg-sky-500/20 text-sky-400 border border-sky-500/30"
                                : "bg-violet-500/20 text-violet-400 border border-violet-500/30"
                            }`}
                          >
                            {member.member_type}
                          </span>
                        </td>

                        <td className="p-3 text-emerald-400 font-bold">
                          {Number(member.harga) === 0
                            ? "-"
                            : formatRupiah(member.harga)}
                        </td>

                        <td className="p-3">{member.start_date}</td>

                        <td className="p-3">{member.end_date}</td>
                        <td className="p-3">
                          {(() => {
                            const daysLeft = Math.ceil(
                              (new Date(member.end_date).getTime() -
                                new Date().getTime()) /
                                (1000 * 60 * 60 * 24),
                            );

                            return (
                              <span
                                className={
                                  daysLeft <= 0
                                    ? "text-rose-500 font-bold"
                                    : daysLeft <= 7
                                      ? "text-red-400 font-bold"
                                      : daysLeft <= 30
                                        ? "text-yellow-400 font-bold"
                                        : "text-emerald-400 font-bold"
                                }
                              >
                                {daysLeft > 0 ? `${daysLeft} Hari` : "EXPIRED"}
                              </span>
                            );
                          })()}
                        </td>
                        <td className="p-3">
                          {(() => {
                            const daysLeft = Math.ceil(
                              (new Date(member.end_date).getTime() -
                                new Date().getTime()) /
                                (1000 * 60 * 60 * 24),
                            );

                            if (!member.is_active) {
                              return (
                                <span className="px-3 py-1 rounded-full bg-zinc-700 text-white font-bold text-xs">
                                  NONAKTIF
                                </span>
                              );
                            }

                            if (daysLeft <= 0) {
                              return (
                                <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold text-xs">
                                  EXPIRED
                                </span>
                              );
                            }

                            if (daysLeft <= 7) {
                              return (
                                <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs">
                                  WARNING
                                </span>
                              );
                            }

                            return (
                              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs">
                                ACTIVE
                              </span>
                            );
                          })()}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setMemberName(member.nama);
                                setDiscordUsername(
                                  member.discord_username ?? "",
                                );

                                setDiscordUserId(
                                  member.discord_user_id ??
                                    member.discord_id ??
                                    "",
                                );
                                setMemberPassword(member.password || "");

                                setShowPassword(false);
                                setMemberPackage(member.paket);
                                setMemberPrice(
                                  member.harga?.toString() || "127999",
                                );
                                setOriginalMemberPrice(
                                  member.harga?.toString() || "127999",
                                );
                                setStartDate(member.start_date);
                                setEndDate(member.end_date);

                                setEditingMemberId(member.id);

                                memberFormRef.current?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "start",
                                });
                              }}
                              className="bg-amber-300/10 hover:bg-amber-300/20 border border-amber-300/20 text-amber-300 px-4 py-2 rounded-xl font-bold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => extendMember(member.id, 1)}
                              className="
bg-cyan-500/10
hover:bg-cyan-500/20
border
border-cyan-500/20
text-cyan-300
px-3
py-2
rounded-xl
font-bold
"
                            >
                              +1B
                            </button>
                            <button
                              onClick={() => extendMember(member.id, 3)}
                              className="
bg-indigo-500/10
hover:bg-indigo-500/20
border
border-indigo-500/20
text-indigo-300
px-3
py-2
rounded-xl
font-bold
"
                            >
                              +3B
                            </button>
                            <button
                              onClick={() => extendMember(member.id, 6)}
                              className="
bg-violet-500/10
hover:bg-violet-500/20
border
border-violet-500/20
text-violet-300
px-3
py-2
rounded-xl
font-bold
"
                            >
                              +6B
                            </button>

                            <button
                              onClick={() => extendMember(member.id, 12)}
                              className="
bg-emerald-500/10
hover:bg-emerald-500/20
border
border-emerald-500/20
text-emerald-300
px-3
py-2
rounded-xl
font-bold
"
                            >
                              +12B
                            </button>

                            <button
                              onClick={() => extendMemberDays(member.id, 8)}
                              className="
bg-amber-500/10
hover:bg-amber-500/20
border
border-amber-500/20
text-amber-300
px-3
py-2
rounded-xl
font-bold
"
                            >
                              +8H
                            </button>

                            <button
                              onClick={() =>
                                toggleMemberStatus(member.id, !member.is_active)
                              }
                              className={`px-4 py-2 rounded-xl font-bold ${
                                member.is_active
                                  ? "bg-zinc-700 hover:bg-zinc-600 text-white"
                                  : "bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300"
                              }`}
                            >
                              {member.is_active ? "Nonaktifkan" : "Aktifkan"}
                            </button>

                            <button
                              onClick={() => deleteMember(member.id)}
                              className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 px-4 py-2 rounded-xl font-bold"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {mode === "FINANCE" && (
          <div className="w-full min-w-0 bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8">
            <h2 className="text-2xl sm:text-3xl font-black text-emerald-400 mb-5 md:mb-6">
              <span className="inline-flex items-center justify-center gap-2">
                <Wallet className="h-4 w-4" strokeWidth={1.8} />
                KEUANGAN
              </span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                <p className="text-emerald-300 text-sm">Total Income</p>

                <h2 className="text-2xl font-black text-emerald-400 mt-2">
                  {formatRupiah(totalIncome)}
                </h2>
              </div>

              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                <p className="text-rose-300 text-sm">Total Expense</p>

                <h2 className="text-2xl font-black text-rose-400 mt-2">
                  {formatRupiah(totalExpense)}
                </h2>
              </div>

              <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                <p className="text-cyan-300 text-sm">Net Profit</p>

                <h2 className="text-2xl font-black text-cyan-400 mt-2">
                  {formatRupiah(netProfit)}
                </h2>
              </div>
              <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                <p className="text-violet-300 text-sm">Dana Tersedia</p>

                <h2 className="text-2xl font-black text-violet-400 mt-2">
                  {formatRupiah(distributableFund)}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
              {[
                ["Kas", kasBalance],
                ["Ioo (33%)", masIooBalance],
                ["Gii (26%)", masGiiBalance],
                ["Nero (26%)", masNeroBalance],
                ["Aksa (10%)", masAksaBalance],
              ].map(([name, balance]) => (
                <div
                  key={String(name)}
                  className="bg-black border border-white/10 rounded-xl p-4"
                >
                  <p className="text-zinc-400 text-sm">Saldo {name}</p>
                  <p className="text-white font-bold mt-1">
                    {formatRupiah(Number(balance))}
                  </p>
                </div>
              ))}
            </div>

            <div
              id="finance-expense-form"
              className="grid md:grid-cols-2 gap-4"
            >
              <select
                value={expenseType}
                onChange={(e) =>
                  setExpenseType(e.target.value as "SHARED" | "PERSONAL")
                }
                className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              >
                <option value="SHARED">Pengeluaran bersama</option>
                <option value="PERSONAL">Pengambilan pribadi admin</option>
              </select>
              {expenseType === "PERSONAL" ? (
                <select
                  value={expenseRecipient}
                  onChange={(e) => setExpenseRecipient(e.target.value)}
                  className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
                >
                  <option value="Ioo">Ioo (33%)</option>
                  <option value="Gii">Gii (26%)</option>
                  <option value="Nero">Nero (26%)</option>
                  <option value="Aksa">Aksa (10%)</option>
                </select>
              ) : (
                <div />
              )}
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              />

              <input
                type="text"
                placeholder="Nama Pengeluaran"
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              />

              <input
                type="text"
                placeholder="Kategori"
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              />

              <input
                type="number"
                placeholder="Nominal"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              />
            </div>

            <textarea
              placeholder="Catatan"
              value={expenseNote}
              onChange={(e) => setExpenseNote(e.target.value)}
              className="w-full mt-4 bg-black border border-white/10 rounded-xl px-4 py-3 text-white"
              rows={4}
            />

            <div className="mt-6 flex flex-col md:flex-row gap-3">
              <button
                onClick={saveExpense}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-4 rounded-xl transition"
              >
                {editingExpenseId != null ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Save className="h-4 w-4" />
                    SIMPAN PERUBAHAN
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Save className="h-4 w-4" />
                    SIMPAN PENGELUARAN
                  </span>
                )}
              </button>

              {editingExpenseId != null && (
                <button
                  onClick={() => {
                    setEditingExpenseId(null);
                    setExpenseDate("");
                    setExpenseName("");
                    setExpenseCategory("");
                    setExpenseAmount("");
                    setExpenseNote("");
                    setExpenseType("SHARED");
                    setExpenseRecipient("Gii");
                  }}
                  className="bg-zinc-700 hover:bg-zinc-600 text-white font-bold px-6 py-4 rounded-xl transition"
                >
                  BATAL EDIT
                </button>
              )}

              <button
                onClick={processPayout}
                disabled={distributableFund <= 0 || alreadyPaidThisPeriod}
                className={`flex-1 text-black font-bold px-6 py-4 rounded-xl transition ${
                  distributableFund <= 0 || alreadyPaidThisPeriod
                    ? "bg-amber-400 opacity-50 cursor-not-allowed"
                    : "bg-amber-400 hover:bg-amber-300"
                }`}
              >
                {alreadyPaidThisPeriod ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    SUDAH DIBAGIKAN BULAN INI
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Wallet className="h-4 w-4" />
                    PROSES PEMBAGIAN DANA
                  </span>
                )}
              </button>
            </div>

            <button
              onClick={exportPayoutPDF}
              className="mt-3 w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3 rounded-xl"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <FileDown className="h-4 w-4" />
                EXPORT SLIP PDF
              </span>
            </button>

            <div className="mt-10">
              <h3 className="text-2xl font-black text-amber-300 mb-5">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Status Pembagian Bulan Ini
                </span>
              </h3>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-violet-300 text-sm">Periode</p>

                  <h2 className="text-2xl font-black text-violet-400 mt-2">
                    {formatPayoutPeriod(currentPayoutPeriod)}
                  </h2>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0">
                  <p className="text-emerald-300 text-sm">Total Dibagikan</p>

                  <h2 className="text-2xl font-black text-emerald-400 mt-2">
                    {formatRupiah(totalPayoutThisPeriod)}
                  </h2>
                </div>

                <div
                  className={`border rounded-xl md:rounded-2xl p-4 md:p-5 min-w-0 ${
                    alreadyPaidThisPeriod
                      ? "bg-cyan-500/10 border-cyan-500/20"
                      : "bg-zinc-800 border-white/10"
                  }`}
                >
                  <p
                    className={`text-sm ${
                      alreadyPaidThisPeriod ? "text-cyan-300" : "text-zinc-400"
                    }`}
                  >
                    Status
                  </p>

                  <h2
                    className={`text-xl font-black mt-2 ${
                      alreadyPaidThisPeriod ? "text-cyan-400" : "text-zinc-300"
                    }`}
                  >
                    {alreadyPaidThisPeriod ? (
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        {`SUDAH DIBAGIKAN (${payoutRecipientCount} PENERIMA)`}
                      </span>
                    ) : (
                      "BELUM DIBAGIKAN"
                    )}
                  </h2>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <h3 className="text-2xl font-black text-amber-300 mb-5">
                <span className="inline-flex items-center gap-2">
                  <ScrollText className="h-5 w-5" />
                  Riwayat Pembagian Dana
                </span>
              </h3>

              {financePayouts.length === 0 ? (
                <div className="bg-black border border-white/10 rounded-2xl p-6 text-zinc-400">
                  Belum ada pembagian dana.
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(payoutHistoryByPeriod)
                    .sort(([a], [b]) => b.localeCompare(a))
                    .map(([period, payouts]: [string, any]) => {
                      const totalPeriod = payouts.reduce(
                        (total: number, payout: any) =>
                          total + Number(payout.amount || 0),
                        0,
                      );

                      return (
                        <div
                          key={period}
                          className="bg-black border border-white/10 rounded-2xl overflow-hidden"
                        >
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-5 py-4 bg-zinc-900 border-b border-white/10">
                            <div>
                              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                                Periode Pembagian
                              </p>

                              <h4 className="text-xl font-black text-amber-300">
                                {formatPayoutPeriod(period)}
                              </h4>
                            </div>

                            <div className="text-left md:text-right">
                              <p className="text-xs text-zinc-500">
                                Total Dibagikan
                              </p>

                              <p className="text-lg font-black text-emerald-400">
                                {formatRupiah(totalPeriod)}
                              </p>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-zinc-950">
                                <tr className="text-left text-zinc-400 text-sm">
                                  <th className="p-4">Tanggal</th>
                                  <th className="p-4">Penerima</th>
                                  <th className="p-4">Persentase</th>
                                  <th className="p-4">Nominal</th>
                                  <th className="p-4">Status</th>
                                </tr>
                              </thead>

                              <tbody>
                                {payouts.map((payout: any) => (
                                  <tr
                                    key={payout.id}
                                    className="border-t border-white/5 hover:bg-white/[0.02]"
                                  >
                                    <td className="p-4 text-zinc-300">
                                      {formatDate(payout.payout_date)}
                                    </td>

                                    <td className="p-4 font-bold text-white">
                                      {payout.recipient}
                                    </td>

                                    <td className="p-4 text-amber-300">
                                      {payout.percentage}%
                                    </td>

                                    <td className="p-4 font-bold text-emerald-400">
                                      {formatRupiah(payout.amount)}
                                    </td>

                                    <td className="p-4">
                                      <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        {payout.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="mt-10">
              <h3 className="text-2xl font-black text-amber-300 mb-5">
                <span className="inline-flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Riwayat Transaksi
                </span>
              </h3>

              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full">
                  <thead className="bg-zinc-900">
                    <tr>
                      <th className="p-3 text-left">Tanggal</th>
                      <th className="p-3 text-left">Tipe</th>
                      <th className="p-3 text-left">Deskripsi</th>
                      <th className="p-3 text-left">Kategori</th>
                      <th className="p-3 text-left">Nominal</th>
                      <th className="p-3 text-left">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {financeTransactions.map((trx) => (
                      <tr key={trx.id} className="border-t border-white/5">
                        <td className="p-3">
                          {formatDate(trx.transaction_date)}
                        </td>

                        <td className="p-3">
                          <span
                            className={
                              trx.transaction_type === "INCOME"
                                ? "text-emerald-400 font-bold"
                                : "text-rose-400 font-bold"
                            }
                          >
                            {trx.transaction_type}
                          </span>
                        </td>

                        <td className="p-3">
                          {
                            String(trx.description || "").split(
                              "\n[[RISE_EXPENSE_META:",
                            )[0]
                          }
                          {trx.transaction_type === "EXPENSE" &&
                            trx.category !== "PAYOUT" && (
                              <span
                                className={`block text-xs mt-1 ${isPersonalExpense(trx) ? "text-amber-300" : "text-cyan-300"}`}
                              >
                                {isPersonalExpense(trx)
                                  ? `Pribadi · ${getExpenseMeta(trx).recipient} · hanya saldo penerima`
                                  : "Bersama · mengurangi alokasi semua pihak"}
                              </span>
                            )}
                          {getExpenseMeta(trx).note && (
                            <span className="block text-xs text-zinc-400 mt-1">
                              Catatan: {getExpenseMeta(trx).note}
                            </span>
                          )}
                        </td>

                        <td className="p-3">{trx.category}</td>

                        <td className="p-3 font-bold">
                          {formatRupiah(trx.amount)}
                        </td>
                        <td className="p-3">
                          {trx.transaction_type === "EXPENSE" &&
                          trx.category !== "PAYOUT" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEditExpense(trx)}
                                className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-sm font-bold text-amber-300 hover:bg-amber-500/20"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteFinanceExpense(trx)}
                                className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-sm font-bold text-rose-300 hover:bg-rose-500/20"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* BUTTON */}
        {(mode === "SIGNAL" || mode === "WATCHLIST") && (
          <div className="mt-8 mb-10 flex flex-col md:flex-row gap-4 max-w-4xl">
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);

                  setEmiten("");
                  setTradingType("");

                  setEntry1("");
                  setEntry2("");
                  setEntry3("");

                  setAvg("");

                  setTp1("");
                  setTp2("");
                  setTp3("");

                  setStatus("RUNNING");

                  setHighPrice("");

                  setProfitPercentage("");
                }}
                className="
w-full md:w-40
bg-zinc-800
hover:bg-zinc-700
border
border-white/5
transition-all
duration-200
text-white
font-bold
py-4
rounded-2xl
text-lg
"
              >
                CANCEL
              </button>
            )}

            <button
              onClick={() => {
                if (mode === "WATCHLIST") {
                  sendWatchlist();
                } else {
                  saveSignal();
                }
              }}
              className="
w-full
bg-amber-300
hover:bg-amber-200
transition-all
duration-200
hover:shadow-[0_0_30px_rgba(252,211,77,0.15)]
text-black
font-black
py-4
rounded-2xl
text-lg
shadow-lg
shadow-amber-300/10
"
            >
              {loading ? (
                "MENYIMPAN..."
              ) : mode === "WATCHLIST" ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Send className="h-4 w-4" />
                  KIRIM WATCHLIST
                </span>
              ) : editingId ? (
                "UPDATE SIGNAL"
              ) : (
                "SIMPAN SIGNAL"
              )}
            </button>
          </div>
        )}
        {mode === "SIGNAL" && (
          <>
            {/* FILTER */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <input
                type="text"
                placeholder="Search Emiten..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl px-5 py-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl px-5 py-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              >
                <option value="ALL" className="bg-black text-white">
                  ALL STATUS
                </option>

                <option value="RUNNING" className="bg-black text-white">
                  RUNNING
                </option>

                <option value="DONE" className="bg-black text-white">
                  DONE
                </option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="appearance-none w-full bg-gradient-to-b from-black to-zinc-950 border border-white/5 rounded-2xl px-5 py-4 outline-none text-zinc-100 focus:border-amber-300/30 focus:shadow-[0_0_20px_rgba(252,211,77,0.08)] transition-all"
              >
                <option value="ALL" className="bg-black text-white">
                  ALL TYPE
                </option>

                <option value="HAKA PREOPEN" className="bg-black text-white">
                  HAKA PREOPEN
                </option>

                <option value="BSJP" className="bg-black text-white">
                  BSJP
                </option>

                <option value="SNIPERAN" className="bg-black text-white">
                  SNIPERAN
                </option>

                <option value="SWING" className="bg-black text-white">
                  SWING
                </option>
              </select>
            </div>

            {/* SIGNAL TABLE */}
            <div className="bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.35)]">
              <div className="p-6 border-b border-white/5">
                <h2 className="text-3xl font-black tracking-tight text-amber-300">
                  SIGNAL TERBARU
                </h2>
              </div>
              {/* MOBILE SIGNAL CARDS */}
              <div className="md:hidden space-y-3">
                {filteredSignals.map((signal) => (
                  <div
                    key={signal.id}
                    className="bg-gradient-to-b from-zinc-900 to-black border border-white/5 rounded-3xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.2)]"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xl md:text-2xl font-black text-amber-300">
                        {signal.emiten}
                      </h2>

                      <span
                        className={`font-bold ${
                          signal.status === "DONE"
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {signal.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="text-zinc-500">Date:</span>{" "}
                        {formatDate(signal.tanggal_signal)}
                      </p>

                      <p>
                        <span className="text-zinc-500">Type:</span>{" "}
                        {signal.trading_type}
                      </p>

                      <p>
                        <span className="text-zinc-500">AVG:</span> {signal.avg}
                      </p>

                      <p className="text-emerald-400 font-bold">
                        PROFIT {signal.profit_percentage}%
                      </p>
                    </div>

                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() => {
                          setEditingId(signal.id);

                          setEmiten(signal.emiten || "");

                          setTradingType(signal.trading_type || "");

                          setSignalDate(
                            signal.tanggal_signal
                              ? new Date(signal.tanggal_signal + "t00:00:00")
                              : null,
                          );

                          setEntry1(signal.entry_1?.toString() || "");

                          setEntry2(signal.entry_2?.toString() || "");

                          setEntry3(signal.entry_3?.toString() || "");

                          setEntry1Date(
                            signal.entry_1_date
                              ? new Date(signal.entry_1_date)
                              : null,
                          );

                          setEntry2Date(
                            signal.entry_2_date
                              ? new Date(signal.entry_2_date)
                              : null,
                          );

                          setEntry3Date(
                            signal.entry_3_date
                              ? new Date(signal.entry_3_date)
                              : null,
                          );

                          setDoneDate(
                            signal.done_date
                              ? new Date(signal.done_date)
                              : null,
                          );

                          setAvg(signal.avg?.toString() || "");

                          setTp1(signal.tp_1?.toString() || "");

                          setTp2(signal.tp_2?.toString() || "");

                          setTp3(signal.tp_3?.toString() || "");

                          setStatus(signal.status || "RUNNING");

                          setHighPrice(signal.high_price?.toString() || "");

                          setProfitPercentage(
                            signal.profit_percentage?.toString() || "",
                          );

                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="
flex-1
bg-amber-300/10
hover:bg-amber-300/20
border
border-amber-300/20
text-amber-200
transition-all
duration-200
py-3
rounded-2xl
font-bold
"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteSignal(signal.id)}
                        className="flex-1 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 transition-all duration-200 py-3 rounded-2xl font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead className="bg-gradient-to-r from-zinc-900 to-black border-b border-white/5">
                    <tr>
                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Date
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Emiten
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Type
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        AVG
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Profit
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Status
                      </th>

                      <th className="p-4 text-left text-zinc-400 font-semibold tracking-wide">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSignals.map((signal) => (
                      <tr
                        key={signal.id}
                        className="border-t border-white/5 hover:bg-white/[0.02] transition-all duration-200"
                      >
                        <td className="p-4">
                          {formatDate(signal.tanggal_signal)}
                        </td>

                        <td className="p-4 font-bold text-amber-300">
                          {signal.emiten}
                        </td>

                        <td className="p-4">{signal.trading_type}</td>

                        <td className="p-4">{signal.avg}</td>

                        <td
                          className={`p-5 font-bold ${
                            Number(signal.profit_percentage) >= 0
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          {signal.profit_percentage}%
                        </td>

                        <td className="p-4">
                          <span
                            className={
                              signal.status === "DONE"
                                ? "text-emerald-400 font-bold"
                                : "text-rose-400 font-bold"
                            }
                          >
                            {signal.status}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex gap-3">
                            <button
                              onClick={async () => {
                                setSelectedSignal(signal);

                                await loadSignalHistory(signal.id);
                              }}
                              className="
bg-cyan-500/10
hover:bg-cyan-500/20
border
border-cyan-500/20
text-cyan-300
transition-all
duration-200
px-4
py-2
rounded-xl
font-bold
"
                            >
                              Journey
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(signal.id);

                                setEmiten(signal.emiten || "");

                                setTradingType(signal.trading_type || "");

                                setSignalDate(
                                  signal.tanggal_signal
                                    ? new Date(
                                        signal.tanggal_signal + "t00:00:00",
                                      )
                                    : null,
                                );

                                setEntry1(signal.entry_1?.toString() || "");

                                setEntry2(signal.entry_2?.toString() || "");

                                setEntry3(signal.entry_3?.toString() || "");

                                setEntry1Date(
                                  signal.entry_1_date
                                    ? new Date(signal.entry_1_date)
                                    : null,
                                );

                                setEntry2Date(
                                  signal.entry_2_date
                                    ? new Date(signal.entry_2_date)
                                    : null,
                                );

                                setEntry3Date(
                                  signal.entry_3_date
                                    ? new Date(signal.entry_3_date)
                                    : null,
                                );

                                setDoneDate(
                                  signal.done_date
                                    ? new Date(signal.done_date)
                                    : null,
                                );

                                setAvg(signal.avg?.toString() || "");

                                setTp1(signal.tp_1?.toString() || "");

                                setTp2(signal.tp_2?.toString() || "");

                                setTp3(signal.tp_3?.toString() || "");

                                setStatus(signal.status || "RUNNING");

                                setHighPrice(
                                  signal.high_price?.toString() || "",
                                );

                                setProfitPercentage(
                                  signal.profit_percentage?.toString() || "",
                                );

                                window.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                              className="
bg-amber-300/10
hover:bg-amber-300/20
border
border-amber-300/20
text-amber-200
transition-all
duration-200
px-4
py-2
rounded-xl
font-bold
"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => deleteSignal(signal.id)}
                              className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 transition-all duration-200 px-4 py-2 rounded-xl font-bold"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
        {selectedSignal && (
          <div
            className="
    fixed
    inset-0
    bg-black/80
    backdrop-blur-sm
    z-50
    flex
    items-center
    justify-center
    p-4
  "
          >
            <div
              className="
    bg-zinc-900
    border border-cyan-500/20
    rounded-3xl
    w-full
    max-w-3xl
    max-h-[85vh]
    overflow-y-auto
    p-8
    shadow-2xl
  "
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-cyan-300">
                  TRADE JOURNEY - {selectedSignal.emiten}
                </h2>

                <button
                  onClick={() => {
                    setSelectedSignal(null);
                    setSignalHistory([]);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 font-bold"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-4">
                {signalHistory.map((item) => (
                  <div
                    key={item.id}
                    className="border-l-4 border-cyan-400 pl-4 py-2"
                  >
                    <p className="text-zinc-500 text-sm">
                      {item.event_type === "SIGNAL_CREATED"
                        ? formatDate(selectedSignal.entry_1_date)
                        : item.event_type === "ENTRY_2_ADDED"
                          ? formatDate(selectedSignal.entry_2_date)
                          : item.event_type === "ENTRY_3_ADDED"
                            ? formatDate(selectedSignal.entry_3_date)
                            : item.event_type === "TARGET_ACHIEVED"
                              ? formatDate(selectedSignal.done_date)
                              : formatDate(item.event_date || item.created_at)}
                    </p>

                    <h3 className="font-bold text-white">
                      {item.event_type === "SIGNAL_CREATED"
                        ? "ENTRY 1"
                        : item.event_type === "ENTRY_2_ADDED"
                          ? " Entry 2 Ditambahkan"
                          : item.event_type === "ENTRY_3_ADDED"
                            ? " Entry 3 Ditambahkan"
                            : item.event_type === "TP_REVISED"
                              ? " Target Direvisi"
                              : item.event_type === "TARGET_ACHIEVED"
                                ? " Target Achieved"
                                : item.event_type}
                    </h3>

                    <p className="text-zinc-300">
                      {item.event_type === "SIGNAL_CREATED"
                        ? item.new_value
                        : `${item.old_value} → ${item.new_value}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
