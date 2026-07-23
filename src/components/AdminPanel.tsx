import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard, Users, Landmark, Wrench, Coins, Megaphone, Settings2,
  ShieldCheck, Ban, BadgeCheck, CheckCircle2, XCircle, Gift, TrendingUp,
  CircleDollarSign, PackageSearch, Percent, Zap, RotateCcw,
} from "lucide-react";
import { PartRequest, PaymentLink, MechanicProfile, AdminUser, PromoCode, CoinWallet } from "../types";
import { PlatformConfig, fmtGEL, platformFee } from "../data/economy";

interface Props {
  requests: PartRequest[];
  paymentLinks: PaymentLink[];
  mechanics: MechanicProfile[];
  users: AdminUser[];
  promoCodes: PromoCode[];
  config: PlatformConfig;
  driverWallet: CoinWallet;
  onUpdateConfig: (cfg: PlatformConfig) => void;
  onToggleUserFlag: (userId: string, flag: "verified" | "blocked") => void;
  onApprovePayout: (mechanicId: string) => void;
  onAddPromoCode: (p: PromoCode) => void;
  onTogglePromo: (code: string) => void;
  onGrantCoins: (amount: number, note: string) => void;
  onResolveEscrow: (requestId: string, action: "release" | "refund") => void;
}

type Tab = "overview" | "users" | "transactions" | "mechanics" | "partcoin" | "promos" | "config";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview",     label: "მიმოხილვა",     icon: <LayoutDashboard size={15} /> },
  { id: "users",        label: "მომხმარებლები", icon: <Users size={15} /> },
  { id: "transactions", label: "ტრანზაქციები",  icon: <Landmark size={15} /> },
  { id: "mechanics",    label: "ხელოსნები",     icon: <Wrench size={15} /> },
  { id: "partcoin",     label: "PartCoin",      icon: <Coins size={15} /> },
  { id: "promos",       label: "პრომო",         icon: <Megaphone size={15} /> },
  { id: "config",       label: "კონფიგურაცია",  icon: <Settings2 size={15} /> },
];

const Kpi = ({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent: string }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className={`text-2xl font-black mt-1 ${accent}`}>{value}</p>
    {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
  </div>
);

export const AdminPanel: React.FC<Props> = ({
  requests, paymentLinks, mechanics, users, promoCodes, config, driverWallet,
  onUpdateConfig, onToggleUserFlag, onApprovePayout, onAddPromoCode, onTogglePromo,
  onGrantCoins, onResolveEscrow,
}) => {
  const [tab, setTab] = useState<Tab>("overview");
  const [cfgDraft, setCfgDraft] = useState<PlatformConfig>(config);
  const [newPromo, setNewPromo] = useState({ code: "", months: 1, quota: 20 });
  const [grant, setGrant] = useState({ amount: 10, note: "ბონუს-კამპანია" });

  // ── ანალიტიკა (ცოცხალი მონაცემებიდან) ─────────────────────
  const stats = useMemo(() => {
    const completed = requests.filter(r => r.status === "completed");
    const inEscrow = requests.filter(r => r.paymentStatus === "escrow_paid" && r.status !== "completed");
    const gmv = completed.reduce((s, r) => {
      const o = r.offers.find(o => o.id === r.selectedOfferId);
      return s + (o?.price ?? 0);
    }, 0);
    const commission = completed.reduce((s, r) => {
      const o = r.offers.find(o => o.id === r.selectedOfferId);
      return s + (o ? platformFee(o.price, r.channel ?? "driver", config) : 0);
    }, 0);
    const proSellers = users.filter(u => u.role === "seller" && u.meta.includes("Pro")).length;
    const subRevenue = proSellers * config.sellerProPriceGEL;
    const mechanicGMV = paymentLinks.filter(l => l.status === "installed").reduce((s, l) => s + l.retailGEL, 0);
    const coinsIssued = driverWallet.history.filter(h => h.amount > 0).reduce((s, h) => s + h.amount, 0);
    const coinsSpent = -driverWallet.history.filter(h => h.amount < 0).reduce((s, h) => s + h.amount, 0);
    return { completed: completed.length, inEscrow: inEscrow.length, gmv, commission, subRevenue, mechanicGMV, coinsIssued, coinsSpent, proSellers };
  }, [requests, paymentLinks, users, driverWallet, config]);

  // მოთხოვნების დინამიკა კვირის ჭრილში (CSS ბარები)
  const weekBars = useMemo(() => {
    const base = [6, 9, 7, 12, 15, 11, 8]; // საბაზისო დემო-ტრენდი
    const todayIdx = new Date().getDay();
    return base.map((v, i) => i === (todayIdx + 6) % 7 ? v + requests.length : v);
  }, [requests.length]);
  const maxBar = Math.max(...weekBars);

  const openDisputes = requests.filter(r => r.status === "disputed" || r.dispute?.status === "open");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ჰედერი */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-violet-600" size={24} /> მართვის ცენტრი
          </h1>
          <p className="text-xs text-slate-500 mt-1">ყველა რგოლი · ერთი პულტი — მძღოლები, გამყიდველები, ხელოსნები, ესქროუ, ქოინები, პრომო</p>
        </div>
        {openDisputes.length > 0 && (
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 animate-pulse">
            ⚠ {openDisputes.length} ღია დავა ელოდება გადაწყვეტას
          </span>
        )}
      </div>

      {/* ტაბები */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-6">
        {TABS.map(x => (
          <button key={x.id} onClick={() => setTab(x.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              tab === x.id
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
            }`}>
            {x.icon} {x.label}
          </button>
        ))}
      </div>

      {/* ── მიმოხილვა ── */}
      {tab === "overview" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="GMV (დასრულებული)" value={fmtGEL(stats.gmv + stats.mechanicGMV)} sub={`${stats.completed + paymentLinks.filter(l=>l.status==="installed").length} გარიგება`} accent="text-slate-900 dark:text-white" />
            <Kpi label="პლატფორმის შემოსავალი" value={fmtGEL(stats.commission + stats.subRevenue)} sub={`საკომისიო ${fmtGEL(stats.commission)} · გამოწერები ${fmtGEL(stats.subRevenue)}`} accent="text-emerald-600" />
            <Kpi label="ესქროუზე დაბლოკილი" value={String(stats.inEscrow)} sub="აქტიური დაცული გარიგება" accent="text-blue-600" />
            <Kpi label="ხელოსნის არხის GMV" value={fmtGEL(stats.mechanicGMV)} sub={`${paymentLinks.length} გადახდის ლინკი`} accent="text-orange-600" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* კვირის დინამიკა */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-4">
                <TrendingUp size={14} className="text-violet-500" /> მოთხოვნების დინამიკა · ბოლო 7 დღე
              </p>
              <div className="flex items-end gap-2 h-36">
                {weekBars.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400">{v}</span>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(v / maxBar) * 100}%` }}
                      className={`w-full rounded-t-lg ${i === 6 ? "bg-violet-500" : "bg-violet-200 dark:bg-violet-900/60"}`} />
                    <span className="text-[10px] text-slate-400">{["ორშ","სამ","ოთხ","ხუთ","პარ","შაბ","კვ"][i]}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* შემოსავლის სტრუქტურა */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-4">
                <CircleDollarSign size={14} className="text-emerald-500" /> შემოსავლის სტრუქტურა
              </p>
              {[
                { l: "Pro გამოწერები", v: stats.subRevenue, c: "bg-emerald-500" },
                { l: "ესქროუ საკომისიო", v: stats.commission, c: "bg-blue-500" },
                { l: "ხელოსნის არხის საკომისიო", v: Math.round(stats.mechanicGMV * config.mechanicChannelFeePct / 100), c: "bg-orange-500" },
              ].map(x => {
                const total = Math.max(1, stats.subRevenue + stats.commission + Math.round(stats.mechanicGMV * config.mechanicChannelFeePct / 100));
                return (
                  <div key={x.l} className="mb-3">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <span>{x.l}</span><span>{fmtGEL(x.v)}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
                      <div className={`h-full ${x.c} rounded-full`} style={{ width: `${(x.v / total) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                გამოწერა = პროგნოზირებადი ბაზა; საკომისიო მხოლოდ იქ, სადაც პლატფორმა რეალურ სერვისს აწვდის.
              </p>
            </div>
          </div>

          {/* ეკოსისტემის ჯანმრთელობა */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="Pro გამყიდველი" value={String(stats.proSellers)} sub={`${fmtGEL(config.sellerProPriceGEL)}/თვე`} accent="text-blue-600" />
            <Kpi label="აქტიური ხელოსანი" value={String(mechanics.length)} sub={`${mechanics.reduce((s,m)=>s+m.completedOrders,0)} დასრულებული მონტაჟი`} accent="text-orange-600" />
            <Kpi label="გაცემული PartCoin" value={`${stats.coinsIssued} 🪙`} sub={`დახარჯულია ${stats.coinsSpent} · ვალდებულება ${fmtGEL(driverWallet.balance)}`} accent="text-violet-600" />
            <Kpi label="ღია დავა" value={String(openDisputes.length)} sub="SLA: რეაქცია 15 წუთში" accent={openDisputes.length ? "text-red-600" : "text-emerald-600"} />
          </div>
        </motion.div>
      )}

      {/* ── მომხმარებლები ── */}
      {tab === "users" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="text-left px-4 py-3 font-bold">მომხმარებელი</th>
                <th className="text-left px-4 py-3 font-bold hidden sm:table-cell">როლი</th>
                <th className="text-left px-4 py-3 font-bold hidden md:table-cell">დეტალები</th>
                <th className="text-right px-4 py-3 font-bold">მართვა</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map(u => (
                <tr key={u.id} className={u.blocked ? "opacity-50" : ""}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {u.name}
                      {u.verified && <BadgeCheck size={14} className="text-blue-500" />}
                    </p>
                    <p className="text-[11px] text-slate-400">{u.phone} · {u.joinedAt}</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${
                      u.role === "driver" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : u.role === "seller" ? "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                      : "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"}`}>
                      {u.role === "driver" ? "მძღოლი" : u.role === "seller" ? "გამყიდველი" : "ხელოსანი"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{u.meta}</td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => onToggleUserFlag(u.id, "verified")}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${u.verified ? "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-blue-600"}`}>
                      {u.verified ? "ვერიფიცირებულია" : "ვერიფიკაცია"}
                    </button>
                    <button onClick={() => onToggleUserFlag(u.id, "blocked")}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${u.blocked ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-600"}`}>
                      <Ban size={12} className="inline -mt-0.5 mr-0.5" />{u.blocked ? "განბლოკვა" : "ბლოკი"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* ── ტრანზაქციები / ესქროუ ── */}
      {tab === "transactions" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {requests.filter(r => r.paymentStatus !== "unpaid").length === 0 && (
            <p className="text-sm text-slate-400 text-center py-10">ტრანზაქციები ჯერ არ არის.</p>
          )}
          {requests.filter(r => r.paymentStatus !== "unpaid").map(r => {
            const offer = r.offers.find(o => o.id === r.selectedOfferId);
            const price = offer?.price ?? r.importCalculation?.totalGEL ?? 0;
            const isMech = r.channel === "mechanic";
            return (
              <div key={r.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">{r.partName}
                    {isMech && <span className="ml-2 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">ხელოსანი: {r.mechanicName}</span>}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {r.car.brand} {r.car.model} · {fmtGEL(price)}
                    {r.coinsUsedGEL ? <span className="text-violet-500 font-bold"> · −{r.coinsUsedGEL} 🪙</span> : null}
                    {" · "}საკომისიო {fmtGEL(platformFee(price, r.channel ?? "driver", config))}
                  </p>
                  {r.dispute && (
                    <div className={`mt-2 rounded-xl border p-2.5 space-y-1.5 ${r.dispute.status === "open" ? "border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900" : "border-slate-200 bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"}`}>
                      <p className="text-[11px] font-bold text-red-700 dark:text-red-300">
                        ⚠️ დავა ({r.dispute.status === "open" ? "ღიაა" : r.dispute.status === "resolved_refund" ? "გადაწყდა: დაბრუნება" : "გადაწყდა: გატანა"}): <span className="font-medium text-slate-700 dark:text-slate-200">{r.dispute.reason}</span>
                      </p>
                      {(r.dispute.evidencePhotos?.length ?? 0) > 0 && (
                        <div className="flex gap-1.5">
                          {r.dispute.evidencePhotos!.map((p, i) => (
                            <img key={i} src={p} className="w-10 h-10 object-cover rounded-lg border border-red-200 dark:border-red-900" alt="evidence" />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                    r.paymentStatus === "completed" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : r.status === "disputed" ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"}`}>
                    {r.paymentStatus === "completed" ? "დახურულია" : r.status === "disputed" ? "დავა" : "ესქროუ · დაბლოკილია"}
                  </span>
                  {(r.paymentStatus === "escrow_paid" || r.paymentStatus === "disputed" || r.dispute?.status === "open") && r.status !== "completed" && (
                    <>
                      <button onClick={() => onResolveEscrow(r.id, "release")}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-all">
                        <CheckCircle2 size={12} /> გატანა გამყიდველზე
                      </button>
                      <button onClick={() => onResolveEscrow(r.id, "refund")}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600 text-white hover:bg-red-500 transition-all">
                        <XCircle size={12} /> დაბრუნება მყიდველზე
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* ── ხელოსნები ── */}
      {tab === "mechanics" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {(() => {
            const counts: Record<string, number> = {};
            requests.filter(r => r.channel === "mechanic" && r.clientLabel).forEach(r => { counts[r.clientLabel!] = (counts[r.clientLabel!] ?? 0) + 1; });
            const flagged = Object.entries(counts).filter(([, n]) => n >= 3);
            return flagged.length > 0 ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4">
                <p className="text-xs font-black text-amber-700 dark:text-amber-300 uppercase tracking-wide">🚩 ანტი-ფროდ სიგნალი</p>
                <p className="text-[11px] text-amber-800 dark:text-amber-200 mt-1 leading-relaxed">
                  ერთი და იგივე „კლიენტი" მეორდება ხელოსნის შეკვეთებში: {flagged.map(([l, n]) => `„${l}" ×${n}`).join(", ")}.
                  შეამოწმე — ხელოვნური ბრუნვა ბარიერის გადასალახად ბლოკირებადია.
                </p>
              </div>
            ) : null;
          })()}
          {mechanics.map(m => {
            const pending = m.earnings.filter(e => e.status === "pending").reduce((s, e) => s + e.amountGEL, 0);
            const available = m.earnings.filter(e => e.status === "available").reduce((s, e) => s + e.amountGEL, 0);
            const unlocked = m.completedOrders >= config.mechanicPayoutUnlockOrders;
            return (
              <div key={m.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Wrench size={14} className="text-orange-500" /> {m.name}
                    {m.verified && <BadgeCheck size={14} className="text-blue-500" />}
                  </p>
                  <p className="text-[11px] text-slate-400">{m.garageName} · {m.location} · {m.phone} · 🤝 {m.trustedSuppliers?.length ?? 0} სანდო დაშლილი</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-1.5 w-32 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${unlocked ? "bg-emerald-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.min(100, (m.completedOrders / config.mechanicPayoutUnlockOrders) * 100)}%` }} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">{m.completedOrders}/{config.mechanicPayoutUnlockOrders} შეკვეთა</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-xs">
                    <p className="text-slate-400">დაბლოკილი: <b className="text-amber-600">{fmtGEL(pending)}</b></p>
                    <p className="text-slate-400">ხელმისაწვდომი: <b className="text-emerald-600">{fmtGEL(available)}</b></p>
                  </div>
                  {m.payoutRequested ? (
                    <button onClick={() => onApprovePayout(m.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-all animate-pulse">
                      გატანის დამტკიცება ({fmtGEL(available)})
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">{unlocked ? "სანდო პარტნიორი ✓" : "აგროვებს ბარიერს"}</span>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* ── PartCoin ── */}
      {tab === "partcoin" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <Coins size={14} className="text-violet-500" /> დარიცხვის წესები (1 🪙 = 1 ₾)
            </p>
            {[
              { k: "coinEarnRatePct" as const, l: "დარიცხვა შესყიდვიდან (%)", step: 0.5 },
              { k: "coinBonusSignup" as const, l: "ბონუსი რეგისტრაციაზე (🪙)", step: 1 },
              { k: "coinBonusFirstOrder" as const, l: "ბონუსი პირველ შესყიდვაზე (🪙)", step: 1 },
              { k: "coinBonusReview" as const, l: "ბონუსი შეფასებაზე (🪙)", step: 1 },
            ].map(f => (
              <label key={f.k} className="flex items-center justify-between gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                {f.l}
                <input type="number" step={f.step} value={cfgDraft[f.k]}
                  onChange={e => setCfgDraft({ ...cfgDraft, [f.k]: parseFloat(e.target.value) || 0 })}
                  className="w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold text-right outline-none focus:ring-2 focus:ring-violet-500" />
              </label>
            ))}
            <label className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5"><Zap size={14} className="text-amber-500" /> „ორმაგი ქოინების" კამპანია</span>
              <button onClick={() => setCfgDraft({ ...cfgDraft, coinCampaignMultiplier: cfgDraft.coinCampaignMultiplier === 2 ? 1 : 2 })}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${cfgDraft.coinCampaignMultiplier === 2 ? "bg-amber-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                {cfgDraft.coinCampaignMultiplier === 2 ? "აქტიურია ×2" : "გამორთულია"}
              </button>
            </label>
            <button onClick={() => onUpdateConfig(cfgDraft)}
              className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold transition-all">
              წესების შენახვა
            </button>
          </div>

          <div className="space-y-6">
            <div className="bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/50 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-400 flex items-center gap-1.5 mb-3">
                <Gift size={14} /> ქოინების ხელით დარიცხვა (კამპანია / კომპენსაცია)
              </p>
              <div className="flex gap-2">
                <input type="number" value={grant.amount} onChange={e => setGrant({ ...grant, amount: parseInt(e.target.value) || 0 })}
                  className="w-24 rounded-xl border border-violet-200 dark:border-violet-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold outline-none" />
                <input value={grant.note} onChange={e => setGrant({ ...grant, note: e.target.value })}
                  className="flex-1 rounded-xl border border-violet-200 dark:border-violet-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none" />
                <button onClick={() => onGrantCoins(grant.amount, grant.note)}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all whitespace-nowrap">
                  დარიცხვა 🪙
                </button>
              </div>
              <p className="text-[11px] text-violet-500/80 mt-2">ირიცხება დემო-მძღოლის საფულეზე. ქოინი ვერ განაღდდება — მხოლოდ პლატფორმაზე იხარჯება.</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-3">მიმდინარე ვალდებულება</p>
              <p className="text-3xl font-black text-violet-600">{driverWallet.balance} 🪙 <span className="text-sm text-slate-400 font-bold">≈ {fmtGEL(driverWallet.balance)}</span></p>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                ქოინები ფინანსდება პლატფორმის საკომისიოდან (მარკეტინგის ბიუჯეტი) — ეს CAC-ზე იაფი შენარჩუნების ინსტრუმენტია: {config.coinEarnRatePct}% ქეშბექი აბრუნებს მყიდველს შემდეგ შესყიდვაზე.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── პრომო ── */}
      {tab === "promos" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-4">
              <Megaphone size={14} className="text-pink-500" /> ახალი პრომო-კოდი (გამყიდველის უფასო თვეები)
            </p>
            <div className="flex gap-2 flex-wrap">
              <input placeholder="კოდი, მაგ. ELIAVA30" value={newPromo.code}
                onChange={e => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                className="flex-1 min-w-[140px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold outline-none" />
              <input type="number" min={1} value={newPromo.months} onChange={e => setNewPromo({ ...newPromo, months: parseInt(e.target.value) || 1 })}
                className="w-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold outline-none" title="თვეები" />
              <input type="number" min={1} value={newPromo.quota} onChange={e => setNewPromo({ ...newPromo, quota: parseInt(e.target.value) || 1 })}
                className="w-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold outline-none" title="კვოტა" />
              <button
                onClick={() => {
                  if (!newPromo.code) return;
                  onAddPromoCode({ code: newPromo.code, discountMonths: newPromo.months, quotaRemaining: newPromo.quota, active: true });
                  setNewPromo({ code: "", months: 1, quota: 20 });
                }}
                className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold transition-all">
                შექმნა
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">გამოიყენე ელიავას seed-კამპანიისთვის: პირველი გამყიდველები Pro-ს უფასოდ იღებენ — მიწოდების მხარე პირველია.</p>
          </div>
          <div className="space-y-2">
            {promoCodes.map(p => (
              <div key={p.code} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex items-center justify-between">
                <div>
                  <code className="font-black text-slate-900 dark:text-white">{p.code}</code>
                  <p className="text-[11px] text-slate-400">{p.discountMonths} თვე უფასოდ · დარჩა {p.quotaRemaining}</p>
                </div>
                <button onClick={() => onTogglePromo(p.code)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${p.active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-slate-100 dark:bg-slate-800 text-slate-400"}`}>
                  {p.active ? "აქტიურია" : "გათიშულია"}
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── კონფიგურაცია ── */}
      {tab === "config" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <Percent size={14} className="text-violet-500" /> ეკონომიკის ბერკეტები
            </p>
            {[
              { k: "mechanicMarginPct" as const, l: "ხელოსნის სპრედი საცალო ფასიდან (%)", hint: "რეკომენდებული: 10–15%. 12% = 36₾ სარგებელი 300₾ ნაწილზე." },
              { k: "escrowFeePct" as const, l: "ესქროუ საკომისიო, ჩვეულებრივი არხი (%)", hint: "იხდის გამყიდველი მხოლოდ ონლაინ-გარიგებაზე." },
              { k: "mechanicChannelFeePct" as const, l: "საკომისიო ხელოსნის არხზე (%)", hint: "შემცირებულია — B2B არხის წახალისება." },
              { k: "mechanicPayoutUnlockOrders" as const, l: "გატანის ბარიერი (შეკვეთა)", hint: "რამდენი დასრულებული მონტაჟის შემდეგ იხსნება გატანა." },
              { k: "sellerProPriceGEL" as const, l: "Pro გამოწერის ფასი (₾/თვე)", hint: "" },
              { k: "courierCityFeeGEL" as const, l: "ქალაქის კურიერი (₾)", hint: "Wolt / Glovo ინტეგრაცია" },
              { k: "courierRegionFeeGEL" as const, l: "რეგიონული მიწოდება (₾)", hint: "OnWay / ფოსტა" },
              { k: "coinExpiryMonths" as const, l: "PartCoin-ის ვადა (თვე უმოქმედობის შემდეგ)", hint: "ბუღალტრული ვალდებულების კონტროლი — ძველი ბალანსი იწვება." },
              { k: "coinMaxPerOrderGEL" as const, l: "მაქს. ქოინი ერთ გარიგებაზე (🪙)", hint: "დარიცხვის ჭერი დიდი ჩეკებისთვის." },
            ].map(f => (
              <div key={f.k} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{f.l}</p>
                  {f.hint && <p className="text-[11px] text-slate-400">{f.hint}</p>}
                </div>
                <input type="number" value={cfgDraft[f.k]}
                  onChange={e => setCfgDraft({ ...cfgDraft, [f.k]: parseFloat(e.target.value) || 0 })}
                  className="w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold text-right outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <button onClick={() => onUpdateConfig(cfgDraft)}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold transition-all">
                ცვლილებების შენახვა
              </button>
              <button onClick={() => setCfgDraft(config)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 text-sm font-bold transition-all flex items-center gap-1.5">
                <RotateCcw size={14} /> გაუქმება
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed px-1">
            <PackageSearch size={12} className="inline -mt-0.5 mr-1" />
            ყველა ბერკეტი ცოცხლად აისახება ეკოსისტემაზე: სპრედის ცვლილება მყისვე ცვლის ხელოსნის კალკულაციას, საკომისიო — შემოსავლის ანალიტიკას.
          </p>
        </motion.div>
      )}
    </div>
  );
};
