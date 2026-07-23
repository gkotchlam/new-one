import React, { useState } from "react";
import { Clock, ShieldAlert, CheckCircle2, Ticket, DollarSign, Send, RefreshCw, Filter, Sparkles, Truck, Search } from "lucide-react";
import { PartRequest, PromoCode, Dispute, Language } from "../types";

interface AdminConciergePanelProps {
  requests: PartRequest[];
  promoCodes: PromoCode[];
  onCreatePromoCode: (code: string, discountMonths: number, quota: number) => void;
  onSendConciergeImportQuote: (requestId: string, priceUSD: number, shippingUSD: number, deliveryDays: number) => void;
  onResolveDispute: (requestId: string, action: "refund" | "payout_seller") => void;
  lang: Language;
}

export const AdminConciergePanel: React.FC<AdminConciergePanelProps> = ({
  requests,
  promoCodes,
  onCreatePromoCode,
  onSendConciergeImportQuote,
  onResolveDispute,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<"queue24h" | "disputes" | "promos">("queue24h");

  // Filter 24-hour unanswered requests (requests created >24h ago or marked with unansweredHours >= 24 and 0 offers)
  const unanswered24hRequests = requests.filter(
    (r) => (r.unansweredHours && r.unansweredHours >= 24) || (r.offers.length === 0 && r.searchType === "import")
  );

  const disputedRequests = requests.filter((r) => r.dispute || r.status === "disputed");

  // Import Quote Builder state
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [priceUSD, setPriceUSD] = useState(180);
  const [shippingUSD, setShippingUSD] = useState(45);
  const [deliveryDays, setDeliveryDays] = useState(7);

  // New Promo Code state
  const [newCode, setNewCode] = useState("");
  const [newQuota, setNewQuota] = useState(50);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-2xl text-white shadow-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            PARTNER CONCIERGE & ADMIN HQ
          </div>
          <h2 className="text-2xl font-bold tracking-tight">ადმინისტრატორის მართვის პანელი</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            24-საათიანი უპასუხო მოთხოვნების რიგი, დავების გადაწყვეტა და პრომო კოდების მართვა
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700 text-xs font-medium">
          <button
            onClick={() => setActiveTab("queue24h")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === "queue24h"
                ? "bg-blue-600 text-white font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Clock className="w-4 h-4" />
            24სთ რიგი ({unanswered24hRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("disputes")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === "disputes"
                ? "bg-rose-600 text-white font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            დავები ({disputedRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("promos")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === "promos"
                ? "bg-amber-600 text-white font-bold shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Ticket className="w-4 h-4" />
            პრომო კოდები
          </button>
        </div>
      </div>

      {/* Tab 1: Unanswered 24H Queue */}
      {activeTab === "queue24h" && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong>24-საათიანი კონსიერჟის გარანტია:</strong> მოთხოვნები, რომლებზეც ლოკალურმა მაღაზიებმა 24 საათში პასუხი ვერ გასცეს. ადმინი ავტომატურად ამზადებს საერთაშორისო იმპორტის შეთავაზებას 50%-იანი დეპოზიტით.
            </div>
          </div>

          {unanswered24hRequests.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unanswered24hRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2 py-0.5 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold rounded">
                        24სთ+ უპასუხო
                      </span>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                        {req.partName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {req.car.brand} {req.car.model} ({req.car.year}) | OEM: {req.oemCode || 'არ არის'}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-100 dark:border-slate-700">
                    "{req.description}"
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    {selectedReqId === req.id ? (
                      <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-3 border border-slate-200 dark:border-slate-700 text-xs">
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          იმპორტის პირობების მომზადება (50% დეპოზიტი)
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-500">ნაწილის ფასი ($):</label>
                            <input
                              type="number"
                              value={priceUSD}
                              onChange={(e) => setPriceUSD(Number(e.target.value))}
                              className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-500">ტრანსპორტირება ($):</label>
                            <input
                              type="number"
                              value={shippingUSD}
                              onChange={(e) => setShippingUSD(Number(e.target.value))}
                              className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-500">ჩამოტანის ვადა (დღე):</label>
                            <input
                              type="number"
                              value={deliveryDays}
                              onChange={(e) => setDeliveryDays(Number(e.target.value))}
                              className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-bold"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => setSelectedReqId(null)}
                            className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs"
                          >
                            გაუქმება
                          </button>
                          <button
                            onClick={() => {
                              onSendConciergeImportQuote(req.id, priceUSD, shippingUSD, deliveryDays);
                              setSelectedReqId(null);
                            }}
                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-sm flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            შეთავაზების გაგზავნა
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedReqId(req.id)}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Truck className="w-4 h-4" />
                        კონსიერჟის იმპორტის შეთავაზების მომზადება
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
              24-საათიანი უპასუხო მოთხოვნების რიგი ცარიელია!
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Dispute Resolution */}
      {activeTab === "disputes" && (
        <div className="space-y-4">
          {disputedRequests.length > 0 ? (
            disputedRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-rose-200 dark:border-rose-900/60 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 font-extrabold text-[11px] rounded-md">
                      აქტიური დავა (DISPUTE)
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                      {req.partName}
                    </h3>
                  </div>
                </div>

                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-xs text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800 space-y-1">
                  <strong>მძღოლის საჩივარი:</strong>
                  <p>"{req.dispute?.driverNote || 'ნაწილი არ შეესაბამება აღწერას ან დაზიანებულია'}"</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => onResolveDispute(req.id, "refund")}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md"
                  >
                    100% თანხის დაბრუნება მყიდველთან (Refund)
                  </button>
                  <button
                    onClick={() => onResolveDispute(req.id, "payout_seller")}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs"
                  >
                    გამყიდველის სასარგებლოდ გადაწყვეტა (Payout)
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
              აქტიური დავები არ არის.
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Promo Codes */}
      {activeTab === "promos" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-500" />
              ახალი პრომო კოდის გენერირება (1-თვიანი უფასო გამყიდველის გამონაწერი)
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="პრომო კოდი (მაგ: ELIAVA2026)"
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono font-bold text-slate-900 dark:text-white"
              />
              <input
                type="number"
                value={newQuota}
                onChange={(e) => setNewQuota(Number(e.target.value))}
                placeholder="რაოდენობა (Quota)"
                className="w-full sm:w-36 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
              />
              <button
                onClick={() => {
                  if (newCode.trim()) {
                    onCreatePromoCode(newCode, 1, newQuota);
                    setNewCode("");
                  }
                }}
                className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shrink-0"
              >
                + კოდის შექმნა
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-3">
              აქტიური პრომო კოდები:
            </h4>
            <div className="space-y-2">
              {promoCodes.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between text-xs border border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                      {p.code}
                    </span>
                    <span className="text-slate-500">
                      1 თვიანი უფასო წვდომა
                    </span>
                  </div>
                  <span className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded font-bold">
                    დარჩენილია: {p.quotaRemaining}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
