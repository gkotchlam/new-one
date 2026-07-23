import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Wrench, Car, PlusCircle, Link2, Copy, CheckCircle2, Clock, Package,
  Banknote, Lock, Unlock, TrendingUp, ChevronRight, Send, Sparkles, ShieldCheck,
  Handshake, Star, UserPlus, X, Megaphone, Zap,
} from "lucide-react";
import { PartRequest, Offer, PaymentLink, MechanicProfile, TrustedSupplier } from "../types";
import { PlatformConfig, retailFromWholesale, wholesaleFromRetail, fmtGEL } from "../data/economy";

interface Props {
  requests: PartRequest[];              // მხოლოდ ამ ხელოსნის შეკვეთები
  paymentLinks: PaymentLink[];          // მხოლოდ ამ ხელოსნის ლინკები
  profile: MechanicProfile;
  config: PlatformConfig;
  onSubmitOrder: (order: {
    brand: string; model: string; year: string; vin?: string;
    clientLabel: string; partName: string; category: string; urgent: boolean;
    directSupplierId?: string; directSupplierName?: string;
  }) => void;
  onOpenChat?: (requestId: string, counterpartLabel: string) => void;
  supplierDirectory: TrustedSupplier[];
  onAddTrustedSupplier: (s: TrustedSupplier) => void;
  onRemoveTrustedSupplier: (id: string) => void;
  onAcceptWholesaleOffer: (requestId: string, offerId: string) => void;
  onConfirmInstalled: (linkId: string) => void;
  onRequestPayout: () => void;
  t: (k: string) => string;
}

const CATEGORIES = [
  "ძრავი / კვება", "სამუხრუჭე სისტემა", "სავალი ნაწილი", "ტრანსმისია",
  "ოპტიკა / განათება", "კუზაო / ექსტერიერი", "ელექტრო / სენსორები", "სალონი", "სხვა",
];

const linkStatusMeta: Record<PaymentLink["status"], { label: string; cls: string }> = {
  pending:   { label: "ელოდება გადახდას",  cls: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300" },
  paid:      { label: "გადახდილია · ესქროუ", cls: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" },
  delivered: { label: "მიტანილია სახელოსნოში", cls: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300" },
  installed: { label: "დამონტაჟებულია ✓", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" },
  cancelled: { label: "გაუქმებული", cls: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400" },
};

export const MechanicDashboard: React.FC<Props> = ({
  requests, paymentLinks, profile, config,
  onSubmitOrder, onAcceptWholesaleOffer, onConfirmInstalled, onRequestPayout, t,
  supplierDirectory, onAddTrustedSupplier, onRemoveTrustedSupplier, onOpenChat,
}) => {
  const [showForm, setShowForm] = useState(requests.length === 0);
  const [copied, setCopied] = useState<string | null>(null);
  const [form, setForm] = useState({
    brand: "", model: "", year: "", vin: "", clientLabel: "", partName: "", category: CATEGORIES[0], urgent: false,
  });
  const [targetSupplierId, setTargetSupplierId] = useState<string>("");   // "" = ყველა დაშლილს
  const [showDirectory, setShowDirectory] = useState(false);

  const pendingGEL = useMemo(
    () => profile.earnings.filter(e => e.status === "pending").reduce((s, e) => s + e.amountGEL, 0),
    [profile.earnings]
  );
  const availableGEL = useMemo(
    () => profile.earnings.filter(e => e.status === "available").reduce((s, e) => s + e.amountGEL, 0),
    [profile.earnings]
  );
  const unlocked = profile.completedOrders >= config.mechanicPayoutUnlockOrders;
  const progress = Math.min(100, (profile.completedOrders / config.mechanicPayoutUnlockOrders) * 100);

  const copyLink = (l: PaymentLink) => {
    const url = `https://partner.ge/pay/${l.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(l.id);
    setTimeout(() => setCopied(null), 1800);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand || !form.model || !form.partName || !form.clientLabel) return;
    const target = profile.trustedSuppliers.find(ts => ts.id === targetSupplierId);
    onSubmitOrder({ ...form, directSupplierId: target?.id, directSupplierName: target?.name });
    setForm({ brand: "", model: "", year: "", vin: "", clientLabel: "", partName: "", category: CATEGORIES[0], urgent: false });
    setTargetSupplierId("");
    setShowForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* ── სახელოსნოს ჰერო ─────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-amber-600 to-orange-700 text-white p-6 sm:p-8 shadow-xl shadow-orange-600/20">
        <div className="absolute -right-8 -top-8 opacity-10"><Wrench size={180} /></div>
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-orange-200 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
              <Wrench size={13} /> {t("mechanicMode")} · {profile.garageName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">{profile.name}</h1>
            <p className="text-orange-100/90 text-sm mt-2 max-w-lg leading-relaxed">
              შეუკვეთე ნაწილი კლიენტის მანქანაზე, მიიღე <b>საბითუმო ფასი</b> დაშლილებისგან,
              გაუგზავნე მძღოლს გადახდის ლინკი — და გამოიმუშავე <b>{config.mechanicMarginPct}% სპრედი</b> ყოველ ნაწილზე.
              აღარც შენ კარგავ დროს, აღარც კლიენტი დადის ელიავაზე.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 min-w-[280px]">
            <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
              <p className="text-2xl font-black">{profile.completedOrders}</p>
              <p className="text-[10px] text-orange-100 font-bold uppercase">დასრულებული</p>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
              <p className="text-2xl font-black">{fmtGEL(pendingGEL + availableGEL)}</p>
              <p className="text-[10px] text-orange-100 font-bold uppercase">გამომუშავებული</p>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
              <p className="text-2xl font-black">{config.mechanicMarginPct}%</p>
              <p className="text-[10px] text-orange-100 font-bold uppercase">შენი მარჟა</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* ── მარცხენა: ახალი შეკვეთა + ჩემი შეკვეთები ───── */}
        <div className="lg:col-span-2 space-y-6">

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="text-orange-500" size={20} /> კლიენტების შეკვეთები
            </h2>
            <button
              onClick={() => setShowForm(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold rounded-xl shadow-md shadow-orange-600/25 transition-all"
            >
              <PlusCircle size={16} /> ახალი შეკვეთა
            </button>
          </div>

          {/* ახალი შეკვეთის ფორმა */}
          <AnimatePresence>
            {showForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                onSubmit={submit}
                className="overflow-hidden bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-900/50 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <p className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Car size={14} /> კლიენტის მანქანა
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input required placeholder="მარკა *" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none" />
                  <input required placeholder="მოდელი *" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none" />
                  <input placeholder="წელი" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none" />
                  <input placeholder="VIN (ზუსტი კომპლექტაციისთვის)" value={form.vin} onChange={e => setForm({ ...form, vin: e.target.value.toUpperCase() })}
                    className="col-span-2 sm:col-span-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-mono tracking-wider focus:ring-2 focus:ring-orange-500 outline-none" />
                  <input required placeholder="კლიენტი (მაგ. „გიო · Camry“) *" value={form.clientLabel} onChange={e => setForm({ ...form, clientLabel: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input required placeholder="ნაწილის სახელი *" value={form.partName} onChange={e => setForm({ ...form, partName: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none" />
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm font-medium outline-none">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                {/* ვის გაეგზავნოს — აუქციონი თუ სანდო პარტნიორი */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">ვის გაეგზავნოს</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setTargetSupplierId("")}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                        targetSupplierId === ""
                          ? "bg-orange-600 border-orange-600 text-white shadow-md shadow-orange-600/25"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-300"
                      }`}>
                      <Megaphone size={13} /> ყველა დაშლილს (აუქციონი)
                    </button>
                    {profile.trustedSuppliers.map(ts => (
                      <button key={ts.id} type="button" onClick={() => setTargetSupplierId(ts.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                          targetSupplierId === ts.id
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300"
                        }`}>
                        <Handshake size={13} /> {ts.name.length > 24 ? ts.name.slice(0, 24) + "…" : ts.name}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {targetSupplierId === ""
                      ? "აუქციონი: რამდენიმე დაშლილი ერთმანეთს ეჯიბრება — საუკეთესო ფასის შანსი."
                      : "პირდაპირი არხი: შენი მუდმივი პარტნიორი პასუხობს პრიორიტეტულად და სწრაფად. 🤝"}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={form.urgent} onChange={e => setForm({ ...form, urgent: e.target.checked })}
                      className="w-4 h-4 rounded accent-orange-600" />
                    სასწრაფოა — მანქანა ლიფტზეა 🔥
                  </label>
                  <button type="submit" className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-sm font-bold rounded-xl hover:opacity-90 transition-all">
                    <Send size={15} /> {targetSupplierId ? "პირდაპირ გაგზავნა" : "გაგზავნა დაშლილებთან"}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  მოთხოვნა მიდის ვერიფიცირებულ გამყიდველებთან <b>საბითუმო არხით</b> — ისინი ხედავენ, რომ ხელოსანი უკვეთავს, და გიგზავნიან B2B ფასს.
                </p>
              </motion.form>
            )}
          </AnimatePresence>

          {/* შეკვეთების სია */}
          {requests.length === 0 && !showForm && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
              <Wrench className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={40} />
              <p className="text-sm text-slate-500">ჯერ შეკვეთები არ გაქვს. დაამატე პირველი — და აღარასდროს გაუშვა კლიენტი ნაწილზე ფეხით.</p>
            </div>
          )}

          <div className="space-y-4">
            {requests.map(req => {
              const link = paymentLinks.find(l => l.requestId === req.id);
              return (
                <motion.div key={req.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-extrabold text-slate-900 dark:text-white">{req.partName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {req.car.brand} {req.car.model} {req.car.year}{req.vin ? ` · VIN ${req.vin.slice(-6)}` : ""} · <span className="text-orange-600 dark:text-orange-400 font-bold">{req.clientLabel}</span>
                        {req.urgency === "urgent_express" && <span className="ml-2 text-red-500 font-bold">🔥 სასწრაფო</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      {req.directSupplierName && (
                        <span className="text-[10px] font-black uppercase tracking-wide px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 flex items-center gap-1">
                          <Handshake size={11} /> პირდაპირ: {req.directSupplierName.length > 18 ? req.directSupplierName.slice(0, 18) + "…" : req.directSupplierName}
                        </span>
                      )}
                      <span className="text-[10px] font-black uppercase tracking-wide px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900">
                        საბითუმო არხი
                      </span>
                    </div>
                  </div>

                  {/* შემოსული საბითუმო შეთავაზებები */}
                  {!link && (
                    req.offers.length === 0 ? (
                      <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2.5">
                        <Clock size={14} className="animate-pulse" /> {req.directSupplierName
                          ? <>ელოდება პასუხს პარტნიორისგან: <b className="text-emerald-600 dark:text-emerald-400">{req.directSupplierName}</b>…</>
                          : "ელოდება საბითუმო შეთავაზებებს დაშლილებისგან…"}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {req.offers.map((o: Offer) => {
                          const wholesale = o.wholesalePrice ?? wholesaleFromRetail(o.price, config);
                          const retail = o.wholesalePrice ? retailFromWholesale(o.wholesalePrice, config) : o.price;
                          const spread = retail - wholesale;
                          return (
                            <div key={o.id} className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-4 py-3 flex-wrap">
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{o.sellerName} <span className="text-amber-500">★ {o.sellerRating}</span></p>
                                <p className="text-[11px] text-slate-500">{o.sellerLocation} · {o.condition === "used" ? "მეორადი" : o.condition === "new" ? "ახალი" : o.condition.toUpperCase()} · მიწოდება {o.deliveryDays} დღე</p>
                                {o.message && <p className="text-[11px] text-emerald-600 dark:text-emerald-400 italic mt-0.5 line-clamp-1">„{o.message}"</p>}
                                {o.photos && o.photos.length > 0 && (
                                  <div className="flex gap-1.5 mt-1.5">
                                    {o.photos.map((ph, i) => <img key={i} src={ph} className="w-10 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700" alt="part" />)}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-sm font-black text-slate-900 dark:text-white">საბითუმო: {fmtGEL(wholesale)}</p>
                                  <p className="text-[11px] text-slate-500">კლიენტი იხდის {fmtGEL(retail)} → <span className="text-emerald-600 dark:text-emerald-400 font-bold">შენი +{fmtGEL(spread)}</span></p>
                                </div>
                                {onOpenChat && (
                                  <button onClick={() => onOpenChat(req.id, o.sellerName)}
                                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-blue-500 hover:border-blue-300 transition-all" title="დაზუსტება ჩატში">
                                    💬
                                  </button>
                                )}
                                {!profile.trustedSuppliers.some(ts => ts.name === o.sellerName) && (
                                  <button
                                    onClick={() => onAddTrustedSupplier({
                                      id: `sup-${o.id}`, name: o.sellerName, location: o.sellerLocation ?? "",
                                      rating: o.sellerRating, phone: o.sellerPhone ?? "", specialties: [],
                                      dealsTogether: 0, avgResponseMin: 20, addedAt: "",
                                    })}
                                    className="p-2 rounded-xl border border-amber-200 dark:border-amber-900 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all"
                                    title="სანდო დაშლილებში დამატება">
                                    <Star size={15} />
                                  </button>
                                )}
                                <button onClick={() => onAcceptWholesaleOffer(req.id, o.id)}
                                  className="flex items-center gap-1 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap">
                                  არჩევა <ChevronRight size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  )}

                  {/* გადახდის ლინკი და სტატუსი */}
                  {link && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/60 flex-wrap">
                        <div className="flex items-center gap-2 min-w-0">
                          <Link2 size={15} className="text-orange-500 shrink-0" />
                          <code className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">partner.ge/pay/{link.id}</code>
                          <button onClick={() => copyLink(link)} className="text-slate-400 hover:text-orange-500 transition-colors" title="ლინკის კოპირება">
                            {copied === link.id ? <CheckCircle2 size={15} className="text-emerald-500" /> : <Copy size={15} />}
                          </button>
                        </div>
                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${linkStatusMeta[link.status].cls}`}>
                          {linkStatusMeta[link.status].label}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-700 text-center text-xs py-3">
                        <div><p className="text-slate-400">კლიენტი იხდის</p><p className="font-black text-slate-900 dark:text-white mt-0.5">{fmtGEL(link.retailGEL)}</p></div>
                        <div><p className="text-slate-400">გამყიდველი იღებს</p><p className="font-black text-slate-900 dark:text-white mt-0.5">{fmtGEL(link.wholesaleGEL)}</p></div>
                        <div><p className="text-slate-400">შენი სარგებელი</p><p className="font-black text-emerald-600 dark:text-emerald-400 mt-0.5">+{fmtGEL(link.spreadGEL)}</p></div>
                      </div>
                      {link.status === "pending" && (
                        <p className="px-4 pb-3 text-[11px] text-slate-400">გაუგზავნე ლინკი კლიენტს — ის იხდის აპიდან ან ბმულით, თანხა იბლოკება ესქროუზე.</p>
                      )}
                      {link.status === "delivered" && (
                        <div className="px-4 pb-4">
                          <button onClick={() => onConfirmInstalled(link.id)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-all">
                            <CheckCircle2 size={16} /> დამონტაჟდა — გარიგების დასრულება
                          </button>
                          <p className="text-[11px] text-slate-400 mt-2 text-center">დადასტურებისას: გამყიდველს ეხსნება ესქროუ, შენ გერიცხება სპრედი, კლიენტს — PartCoin.</p>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── მარჯვენა: საფულე ─────────────────────────────── */}
        <div className="space-y-6">

          {/* ჩემი სანდო დაშლილები */}
          <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Handshake size={14} /> ჩემი სანდო დაშლილები
              </p>
              <button onClick={() => setShowDirectory(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all">
                <UserPlus size={12} /> დამატება
              </button>
            </div>

            {profile.trustedSuppliers.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                ჯერ არავინ გყავს. დაამატე კატალოგიდან, ან დააჭირე ⭐-ს ნებისმიერ შეთავაზებაზე —
                და შემდეგ ჯერზე ნაწილი <b>პირდაპირ</b> შენს პარტნიორთან შეუკვეთე.
              </p>
            ) : (
              <div className="space-y-2.5">
                {profile.trustedSuppliers.map(ts => (
                  <div key={ts.id} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{ts.name}</p>
                        <p className="text-[11px] text-slate-500">{ts.location} · <span className="text-amber-500 font-bold">★ {ts.rating}</span></p>
                      </div>
                      <button onClick={() => onRemoveTrustedSupplier(ts.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all shrink-0" title="სიიდან ამოღება">
                        <X size={14} />
                      </button>
                    </div>
                    {ts.specialties.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ts.specialties.map(sp => (
                          <span key={sp} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500">{sp}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Zap size={11} className="text-emerald-500" /> ~{ts.avgResponseMin} წთ პასუხი · <b className="text-slate-700 dark:text-slate-300">{ts.dealsTogether}</b> გარიგება ერთად
                      </span>
                      <button
                        onClick={() => { setTargetSupplierId(ts.id); setShowForm(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                        className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                        პირდაპირი მოთხოვნა →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
              პირდაპირი არხი = სწრაფი პასუხი და პარტნიორული ფასი. აუქციონი = კონკურენცია. ორივე შენს ხელშია.
            </p>
          </div>

          <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-3xl p-6 shadow-xl border border-slate-800">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Banknote size={14} className="text-emerald-400" /> ხელოსნის საფულე
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-slate-400">დაგროვილი (დაბლოკილი)</span>
                <span className="text-xl font-black text-amber-400">{fmtGEL(pendingGEL)}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-slate-400">გასატანად ხელმისაწვდომი</span>
                <span className="text-xl font-black text-emerald-400">{fmtGEL(availableGEL)}</span>
              </div>
            </div>

            {/* 10-შეკვეთის ბარიერი */}
            <div className="mt-5 bg-slate-800/80 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-slate-300">
                  {unlocked ? <Unlock size={13} className="text-emerald-400" /> : <Lock size={13} className="text-amber-400" />}
                  გატანის განბლოკვა
                </span>
                <span className={unlocked ? "text-emerald-400" : "text-amber-400"}>
                  {profile.completedOrders} / {config.mechanicPayoutUnlockOrders}
                </span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full mt-2 overflow-hidden">
                <motion.div animate={{ width: `${progress}%` }} className={`h-full rounded-full ${unlocked ? "bg-emerald-500" : "bg-amber-500"}`} />
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                {unlocked
                  ? "სტატუსი: სანდო პარტნიორი ✓ — თანხის გატანა შეგიძლია ნებისმიერ დროს."
                  : `დაასრულე ${config.mechanicPayoutUnlockOrders - profile.completedOrders} შეკვეთა და გაიხსნება გატანა — სპრედი ინახება და არ იკარგება.`}
              </p>
            </div>

            <button
              disabled={!unlocked || availableGEL === 0 || profile.payoutRequested}
              onClick={onRequestPayout}
              className="w-full mt-4 py-3 rounded-xl text-sm font-bold transition-all disabled:bg-slate-800 disabled:text-slate-500 bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {profile.payoutRequested ? "მოთხოვნა გაგზავნილია · განიხილება" : `თანხის გატანა (${fmtGEL(availableGEL)})`}
            </button>
          </div>

          {/* ისტორია */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-3">
              <TrendingUp size={14} className="text-orange-500" /> გამომუშავების ისტორია
            </p>
            {profile.earnings.length === 0 ? (
              <p className="text-xs text-slate-400">ჯერ ცარიელია — პირველი დასრულებული მონტაჟი აქ გამოჩნდება.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {profile.earnings.map(e => (
                  <div key={e.id} className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">
                    <span className="text-slate-600 dark:text-slate-300 truncate mr-2">{e.partName}</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">+{fmtGEL(e.amountGEL)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* რატომ ღირს */}
          <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 rounded-2xl p-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-2">
            <p className="font-bold text-orange-700 dark:text-orange-400 flex items-center gap-1.5"><Sparkles size={14} /> როგორ მუშაობს სპრედი</p>
            <p>კლიენტი იხდის <b>იმავე საცალო ფასს</b>, რასაც თავად ყიდვისას გადაიხდიდა — არავინ ზარალობს.</p>
            <p>გამყიდველი გაძლევს საბითუმო ფასს, რადგან შენგან <b>სტაბილური მოცულობა</b> მოდის.</p>
            <p className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-500 shrink-0" /> სხვაობა ({config.mechanicMarginPct}%) შენი ლეგალური, გამჭვირვალე შემოსავალია — პლატფორმა მას ესქროუდან ავტომატურად გირიცხავს.</p>
          </div>
        </div>
      </div>

      {/* ── კატალოგი: დაშლილის დამატება ─────────────────── */}
      <AnimatePresence>
        {showDirectory && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowDirectory(false)}>
            <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Handshake size={18} className="text-emerald-500" /> ვერიფიცირებული დაშლილები
                </p>
                <button onClick={() => setShowDirectory(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={18} /></button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2.5">
                {supplierDirectory.filter(d => !profile.trustedSuppliers.some(ts => ts.id === d.id)).length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">კატალოგიდან ყველა უკვე შენს სიაშია 🤝</p>
                )}
                {supplierDirectory.filter(d => !profile.trustedSuppliers.some(ts => ts.id === d.id)).map(d => (
                  <div key={d.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{d.name}</p>
                      <p className="text-[11px] text-slate-500">{d.location} · <span className="text-amber-500 font-bold">★ {d.rating}</span> · ~{d.avgResponseMin} წთ</p>
                      {d.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {d.specialties.map(sp => (
                            <span key={sp} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500">{sp}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => onAddTrustedSupplier(d)}
                      className="flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0">
                      <UserPlus size={13} /> დამატება
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
