import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coins, X, Wrench, ShieldCheck, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { CoinWallet, PaymentLink } from "../types";
import { PlatformConfig, fmtGEL } from "../data/economy";

// ─────────────────────────────────────────────────────────────
// PartCoin საფულის მოდალი
// ─────────────────────────────────────────────────────────────
export const PartCoinWalletModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  wallet: CoinWallet;
  config: PlatformConfig;
  onToggleApply: () => void;
}> = ({ isOpen, onClose, wallet, config, onToggleApply }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl">
          {/* ჰედერი */}
          <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white p-6">
            <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white"><X size={20} /></button>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-200 flex items-center gap-1.5">
              <Coins size={14} /> PartCoin · ლოიალობის საფულე
            </p>
            <p className="text-4xl font-black mt-2">{wallet.balance} <span className="text-2xl">🪙</span></p>
            <p className="text-violet-200 text-sm mt-1">≈ {fmtGEL(wallet.balance)} ფასდაკლება · ვერ განაღდდება, მაგრამ ყიდულობს ყველაფერს</p>
          </div>

          <div className="p-5 space-y-4">
            {/* გამოყენების ჩამრთველი */}
            <button onClick={onToggleApply}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 transition-all ${
                wallet.applyAtCheckout
                  ? "border-violet-500 bg-violet-50 dark:bg-violet-950/40"
                  : "border-slate-200 dark:border-slate-700"}`}>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles size={16} className="text-violet-500" /> გამოიყენე შემდეგ გადახდაზე
              </span>
              <span className={`w-11 h-6 rounded-full p-0.5 transition-colors ${wallet.applyAtCheckout ? "bg-violet-600" : "bg-slate-300 dark:bg-slate-600"}`}>
                <span className={`block w-5 h-5 bg-white rounded-full shadow transition-transform ${wallet.applyAtCheckout ? "translate-x-5" : ""}`} />
              </span>
            </button>
            <p className="text-[11px] text-slate-400 leading-relaxed -mt-2 px-1">
              ჩართვისას ბალანსი ავტომატურად ჩამოაკლდება შემდეგი გადახდის ჯამს — თუ საკმარისია, ნაწილს <b>სრულად ქოინებით</b> იყიდი.
            </p>

            {/* როგორ ვაგროვებ */}
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { v: `${config.coinEarnRatePct}%`, l: "ყოველი შესყიდვიდან" },
                { v: `+${config.coinBonusFirstOrder}`, l: "პირველი შესყიდვა" },
                { v: `+${config.coinBonusReview}`, l: "შეფასების დატოვება" },
              ].map(x => (
                <div key={x.l} className="bg-slate-50 dark:bg-slate-800/70 rounded-xl py-2.5 px-1">
                  <p className="font-black text-violet-600 dark:text-violet-400">{x.v} 🪙</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{x.l}</p>
                </div>
              ))}
            </div>

            {/* ისტორია */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-2">ისტორია</p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {wallet.history.length === 0 && <p className="text-xs text-slate-400">ჯერ ცარიელია — პირველი დასრულებული გარიგება ქოინებს დაგირიცხავს.</p>}
                {[...wallet.history].reverse().map(h => (
                  <div key={h.id} className="flex justify-between items-center text-xs bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3 py-2">
                    <span className="text-slate-600 dark:text-slate-300 truncate mr-2">{h.note}</span>
                    <span className={`font-black whitespace-nowrap ${h.amount > 0 ? "text-emerald-600" : "text-red-500"}`}>
                      {h.amount > 0 ? "+" : ""}{h.amount} 🪙
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ─────────────────────────────────────────────────────────────
// ხელოსნის ინვოისები (გადახდის ლინკები) მძღოლის დაფაზე
// ─────────────────────────────────────────────────────────────
export const PaymentLinksPanel: React.FC<{
  links: PaymentLink[];
  wallet: CoinWallet;
  onPayLink: (linkId: string) => void;
}> = ({ links, wallet, onPayLink }) => {
  const visible = links.filter(l => l.status !== "cancelled");
  if (visible.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 -mb-2">
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 border border-orange-200 dark:border-orange-900/50 rounded-2xl p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-400 flex items-center gap-1.5 mb-3">
          <Wrench size={14} /> შენი ხელოსნის ინვოისები
        </p>
        <div className="space-y-2.5">
          {visible.map(l => {
            const coinsToUse = wallet.applyAtCheckout ? Math.min(wallet.balance, l.retailGEL + l.deliveryFee) : 0;
            const toPay = l.retailGEL + l.deliveryFee - coinsToUse;
            return (
              <div key={l.id} className="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap shadow-sm">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{l.partName}</p>
                  <p className="text-[11px] text-slate-500">
                    {l.carLabel} · {l.garageName} ({l.mechanicName}) · <code className="font-bold">{l.id}</code>
                  </p>
                </div>
                {l.status === "pending" ? (
                  <div className="flex items-center gap-3">
                    <div className="text-right text-xs">
                      <p className="font-black text-slate-900 dark:text-white">{fmtGEL(l.retailGEL)} <span className="text-slate-400 font-medium">+ {fmtGEL(l.deliveryFee)} მიწოდება</span></p>
                      {coinsToUse > 0 && (
                        <p className="text-violet-600 dark:text-violet-400 font-bold">−{coinsToUse} 🪙 → გადასახდელი {fmtGEL(toPay)}</p>
                      )}
                    </div>
                    <button onClick={() => onPayLink(l.id)}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold rounded-xl hover:opacity-90 transition-all whitespace-nowrap">
                      <ShieldCheck size={14} className="text-emerald-500" /> {toPay === 0 ? "ყიდვა ქოინებით" : "ესქროუთი გადახდა"} <ArrowRight size={13} />
                    </button>
                  </div>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={15} />
                    {l.status === "paid" ? "გადახდილია · ესქროუ იცავს" : l.status === "delivered" ? "მიტანილია სახელოსნოში" : "დამონტაჟებულია ✓"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-orange-600/70 dark:text-orange-400/60 mt-3 leading-relaxed">
          იხდი იმავე საცალო ფასს, რასაც თავად ყიდვისას — ოღონდ ნაწილზე სიარულის გარეშე: ის პირდაპირ ხელოსანთან მიდის და მონტაჟდება. თანხა ესქროუზეა, სანამ ხელოსანი მონტაჟს დაადასტურებს.
        </p>
      </div>
    </div>
  );
};

// ── დავის მოდალი: მიზეზი + ფოტო-მტკიცებულება ─────────────────
import { AlertTriangle, Camera, X as XIcon } from "lucide-react";
import { compressImageFile } from "../utils/photos";

export const DisputeModal: React.FC<{
  isOpen: boolean;
  partName: string;
  onClose: () => void;
  onSubmit: (reason: string, evidencePhotos: string[]) => void;
}> = ({ isOpen, partName, onClose, onSubmit }) => {
  const [reason, setReason] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  if (!isOpen) return null;

  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    const arr = await Promise.all([...files].slice(0, 3 - photos.length).map(compressImageFile));
    setPhotos(p => [...p, ...arr].slice(0, 3));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-red-200 dark:border-red-900/50 overflow-hidden">
        <div className="px-5 py-4 bg-red-50 dark:bg-red-950/40 border-b border-red-100 dark:border-red-900/50 flex items-center justify-between">
          <p className="font-extrabold text-red-700 dark:text-red-300 flex items-center gap-2 text-sm">
            <AlertTriangle size={17} /> დავის გახსნა · {partName}
          </p>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><XIcon size={17} /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3">
            თანხა <b>ესქროუზე გაიყინება</b> — გამყიდველი ვერ მიიღებს, სანამ ადმინი დავას არ განიხილავს.
            ფოტო/ვიდეო მტკიცებულება მკვეთრად აჩქარებს გადაწყვეტას.
          </p>
          <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
            placeholder="აღწერე პრობლემა: არ დაჯდა, არ მუშაობს, სხვა ნაწილი ჩამოვიდა…"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-400" />
          <div className="flex items-center gap-2 flex-wrap">
            {photos.map((p, i) => (
              <div key={i} className="relative">
                <img src={p} className="w-16 h-16 object-cover rounded-xl border border-slate-200" alt="evidence" />
                <button onClick={() => setPhotos(ph => ph.filter((_, j) => j !== i))}
                  className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"><XIcon size={10} /></button>
              </div>
            ))}
            {photos.length < 3 && (
              <label className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:border-red-400 hover:text-red-400 transition-all">
                <Camera size={18} />
                <span className="text-[9px] font-bold mt-0.5">ფოტო</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={e => addPhotos(e.target.files)} />
              </label>
            )}
          </div>
          <button disabled={!reason.trim()}
            onClick={() => { onSubmit(reason.trim(), photos); setReason(""); setPhotos([]); }}
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-sm font-bold transition-all">
            დავის გახსნა და თანხის გაყინვა
          </button>
        </div>
      </div>
    </div>
  );
};
