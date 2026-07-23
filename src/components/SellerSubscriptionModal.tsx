import React, { useState } from "react";
import { CreditCard, Ticket, Check, ShieldCheck, DollarSign, BarChart2, Zap, X } from "lucide-react";
import { SellerSubscription, PromoCode, Language } from "../types";

interface SellerSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription?: SellerSubscription;
  promoCodes: PromoCode[];
  onActivateSubscription: (promoCode?: string) => void;
  lang: Language;
}

export const SellerSubscriptionModal: React.FC<SellerSubscriptionModalProps> = ({
  isOpen,
  onClose,
  subscription,
  promoCodes,
  onActivateSubscription,
  lang,
}) => {
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  if (!isOpen) return null;

  const handleApplyPromo = () => {
    setPromoError("");
    setPromoSuccess("");
    const matched = promoCodes.find(
      (p) => p.code.toUpperCase() === promoInput.trim().toUpperCase() && p.active && p.quotaRemaining > 0
    );

    if (matched) {
      onActivateSubscription(matched.code);
      setPromoSuccess(`პრომო კოდი ${matched.code} წარმატებით გააქტიურდა! 1 თვიანი უფასო წვდომა ჩაირთო.`);
      setPromoInput("");
    } else {
      setPromoError("არასწორი ან ვადაგასული პრომო კოდი!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <Zap className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">
                დაშლილების / გამყიდველის აბონემენტი
              </h3>
              <p className="text-xs text-slate-400">
                10 GEL / თვეში ან პრომო კოდით 1 თვე უფასოდ!
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Subscription Status */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">სტატუსი:</span>
              <span
                className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                  subscription?.active
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                }`}
              >
                {subscription?.active ? "აქტიური აბონემენტი" : "არააქტიური"}
              </span>
            </div>
            {subscription?.active && (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                მოქმედების ვადა: <strong>30 დღე</strong> (გაგზავნილია {subscription.totalBidsSent} შეთავაზება)
              </p>
            )}
          </div>

          {/* Promo Code Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Ticket className="w-4 h-4 text-amber-500" />
              გაქვთ პრომო კოდი? (მაგ: ELIAVA2026, PARTNER30)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="ჩაწერეთ პრომო კოდი..."
                className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
              />
              <button
                onClick={handleApplyPromo}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              >
                გააქტიურება
              </button>
            </div>
            {promoError && <p className="text-[11px] text-rose-500 font-bold">{promoError}</p>}
            {promoSuccess && <p className="text-[11px] text-emerald-500 font-bold">{promoSuccess}</p>}
          </div>

          {/* Standard Payment Option */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">
                სტანდარტული ტარიფი: 10 GEL / თვეში
              </div>
              <p className="text-[11px]">
                მოიცავს ულიმიტო შეთავაზებების გაგზავნას მძღოლებთან, ექსპორტის თარგმანის ინსტრუმენტებს და გაყიდვების რეესტრს.
              </p>
            </div>

            <button
              onClick={() => {
                onActivateSubscription();
                onClose();
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              გამოწერა 10 GEL/თვეში (ბარათით გადახდა)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
