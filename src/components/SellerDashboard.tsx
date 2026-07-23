import React, { useState } from "react";
import { PartRequest, PartCondition, Offer } from "../types";
import { compressImageFile } from "../utils/photos";
import { 
  Wrench, Filter, Star, CheckCircle, Activity, Globe, Sparkles, 
  Send, DollarSign, Clock, List, FileText, Check, AlertCircle, RefreshCw
} from "lucide-react";
import { popularBrands } from "../data/mockData";
import { PlatformConfig, defaultConfig, retailFromWholesale, fmtGEL } from "../data/economy";

interface SellerDashboardProps {
  requests: PartRequest[];
  onAddOffer: (requestId: string, offer: Partial<Offer>) => void;
  onOpenChat?: (requestId: string, counterpartLabel: string) => void;
  onOpenSubscriptionModal?: () => void;
  config?: PlatformConfig;
  t: (key: string) => string;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  requests,
  onAddOffer,
  onOpenChat,
  onOpenSubscriptionModal,
  config = defaultConfig,
  t,
}) => {
  const [selectedRequestState, setSelectedRequest] = useState<PartRequest | null>(null);
  const selectedRequest = selectedRequestState
    ? requests.find(r => r.id === selectedRequestState.id) ?? selectedRequestState
    : null;
  const [brandFilter, setBrandFilter] = useState<string>("All");
  
  // Submit Offer form states
  const [price, setPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("1");
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("delivery");
  const [deliveryFee, setDeliveryFee] = useState("10");
  const [message, setMessage] = useState("");
  const [offerSuccess, setOfferSuccess] = useState(false);
  const [offerPhotos, setOfferPhotos] = useState<string[]>([]);


  // Filter requests (only local ones, as sellers don't handle concierge international imports directly)
  const filteredRequests = requests.filter((req) => {
    if (req.searchType !== "local") return false;
    if (brandFilter === "All") return true;
    return req.car.brand.toLowerCase() === brandFilter.toLowerCase();
  });

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !price) return;

    const isMechanicChannel = selectedRequest.channel === "mechanic";
    const entered = parseFloat(price);

    onAddOffer(selectedRequest.id, {
      sellerName: "ავტონაწილები ელიავა (თქვენი მაღაზია)",
      sellerRating: 4.9,
      sellerPhone: "595 555 555",
      sellerLocation: "ელიავა, მე-5 რიგი",
      // ხელოსნის არხზე შეყვანილი ფასი = საბითუმო; მძღოლის საცალო ავტომატურად ითვლება
      wholesalePrice: isMechanicChannel ? entered : undefined,
      price: isMechanicChannel ? retailFromWholesale(entered, config) : entered,
      deliveryDays: parseInt(deliveryDays),
      deliveryType,
      deliveryFee: deliveryType === "delivery" ? parseFloat(deliveryFee) : 0,
      condition: "used",
      message,
      photos: offerPhotos,
    });

    setPrice("");
    setDeliveryDays("1");
    setMessage("");
    setOfferPhotos([]);
    setOfferSuccess(true);
    setTimeout(() => {
      setOfferSuccess(false);
      setSelectedRequest(null);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Seller Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-indigo-950/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <Wrench size={320} />
        </div>
        <div className="max-w-2xl relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t("sellerMode")} — {t("sellerDashboardTitle")}
          </h1>
          <p className="mt-3 text-blue-100 text-lg sm:text-xl">
            მოემსახურე ასობით მძღოლს მთელი საქართველოდან, დადე შეთავაზება, გაყინე თანხა დაცულად და გაზარდე შენი გაყიდვები!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed: Driver Requests */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
            <h2 className="text-xl font-black text-gray-900 flex items-center space-x-2">
              <List className="text-blue-600" />
              <span>{t("sellerDashboardTitle")}</span>
            </h2>

            {/* Specialty Brand filter */}
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-gray-400" />
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-xs rounded-xl px-2.5 py-1.5 font-bold text-gray-700"
              >
                <option value="All">{t("allBrands")}</option>
                {popularBrands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredRequests.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
                <FileText size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">შემოსული მოთხოვნები არ მოიძებნა.</p>
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className={`bg-white border rounded-3xl p-6 hover:border-blue-300 transition-all cursor-pointer flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between ${
                    selectedRequest?.id === req.id ? "border-blue-500 ring-2 ring-blue-50" : "border-gray-100 shadow-sm"
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 overflow-hidden flex-shrink-0 border border-gray-100">
                      <img src={req.image} className="w-full h-full object-cover" alt="part" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 font-bold px-2 py-0.5 rounded-full">
                          {req.car.brand} {req.car.model}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">{req.car.year}</span>
                        {req.channel === "mechanic" && (
                          <span className="text-[10px] bg-orange-50 text-orange-700 border border-orange-200 font-black uppercase px-2 py-0.5 rounded-full">
                            🔧 ხელოსანი · საბითუმო
                          </span>
                        )}
                        {req.directSupplierName && (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-black uppercase px-2 py-0.5 rounded-full">
                            🤝 პირდაპირ შენთვის
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-black text-gray-900 mt-1">{req.partName}</h3>
                      <p className="text-xs text-gray-500 mt-1 max-w-md line-clamp-2">
                        "{req.description}"
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <span className="text-xs text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full font-bold">
                      {req.offers.length} შეთავაზება
                    </span>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl mt-2 transition-all">
                      შეთავაზება
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Interaction Cards & Global Export Tool */}
        <div className="space-y-8">
          {selectedRequest ? (
            /* Submit Offer Form Card */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-gray-900">{t("submitOfferTitle")}</h3>
                  <p className="text-xs text-gray-500">{selectedRequest.partName}</p>
                </div>
                <button onClick={() => setSelectedRequest(null)} className="text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              </div>

              {offerSuccess ? (
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-center text-emerald-800 space-y-2">
                  <CheckCircle size={32} className="text-emerald-500 mx-auto" />
                  <p className="font-extrabold">{t("offerSuccess")}</p>
                </div>
              ) : (
                <form onSubmit={handleOfferSubmit} className="space-y-4">
                  {selectedRequest.channel === "mechanic" && (
                    <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-xs space-y-1.5">
                      <p className="font-black text-orange-700 uppercase tracking-wide">🔧 საბითუმო არხი — უკვეთავს ხელოსანი {selectedRequest.mechanicName}</p>
                      <p className="text-orange-800/80 leading-relaxed">
                        შეიყვანე <b>საბითუმო (B2B) ფასი</b> — ეს არის ზუსტად ის, რასაც მიიღებ.
                        კლიენტის საცალო ფასი დაითვლება ავტომატურად (+{config.mechanicMarginPct}% ხელოსნის სპრედი).
                      </p>
                      {price && !isNaN(parseFloat(price)) && (
                        <p className="font-bold text-orange-900 bg-white/70 rounded-lg px-2.5 py-1.5 inline-block">
                          შენ მიიღებ {fmtGEL(parseFloat(price))} · კლიენტი გადაიხდის {fmtGEL(retailFromWholesale(parseFloat(price), config))}
                        </p>
                      )}
                      <p className="text-orange-700/70">სანაცვლოდ: მუდმივი B2B ნაკადი და შემცირებული საკომისიო ({config.mechanicChannelFeePct}% ჩვეულებრივი {config.escrowFeePct}%-ის ნაცვლად).</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {selectedRequest.vin && (
                      <span className="text-[10px] font-black bg-slate-100 border border-slate-200 text-slate-600 px-2 py-1 rounded-lg tracking-wider">VIN: {selectedRequest.vin}</span>
                    )}
                    <button type="button"
                      onClick={() => onOpenChat?.(selectedRequest.id, selectedRequest.channel === "mechanic" ? (selectedRequest.mechanicName ?? "ხელოსანი") : "მძღოლი")}
                      className="ml-auto px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all">
                      💬 დაზუსტება ჩატში
                    </button>
                  </div>

                  {/* ნაწილის რეალური ფოტოები — ნდობის მთავარი ბერკეტი */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">ნაწილის ფოტოები (მკვეთრად ზრდის არჩევის შანსს)</label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {offerPhotos.map((p, i) => (
                        <div key={i} className="relative">
                          <img src={p} className="w-14 h-14 object-cover rounded-xl border border-gray-200" alt="part" />
                          <button type="button" onClick={() => setOfferPhotos(ph => ph.filter((_, j) => j !== i))}
                            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-4 h-4 text-[9px] font-black leading-none">✕</button>
                        </div>
                      ))}
                      {offerPhotos.length < 3 && (
                        <label className="w-14 h-14 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xl cursor-pointer hover:border-blue-400 hover:text-blue-400 transition-all">
                          +
                          <input type="file" accept="image/*" multiple className="hidden"
                            onChange={async e => {
                              if (!e.target.files) return;
                              const arr = await Promise.all([...e.target.files].slice(0, 3 - offerPhotos.length).map(compressImageFile));
                              setOfferPhotos(ph => [...ph, ...arr].slice(0, 3));
                            }} />
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">
                      {selectedRequest.channel === "mechanic" ? "საბითუმო ფასი (₾) *" : t("yourPriceGEL") + " *"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-gray-400 font-bold text-sm">GEL</span>
                      <input
                        type="number"
                        required
                        placeholder="მაგ: 350"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("deliveryDaysEst")}</label>
                      <input
                        type="number"
                        value={deliveryDays}
                        onChange={(e) => setDeliveryDays(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5">მიწოდება საფასური</label>
                      <input
                        type="number"
                        disabled={deliveryType === "pickup"}
                        value={deliveryFee}
                        onChange={(e) => setDeliveryFee(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">მიწოდების ვარიანტი</label>
                    <div className="flex bg-gray-100 rounded-xl p-1 border border-gray-200/50 text-xs">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("delivery")}
                        className={`flex-1 text-center py-2 font-bold rounded-lg transition-all ${
                          deliveryType === "delivery" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
                        }`}
                      >
                        კურიერი
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeliveryType("pickup");
                          setDeliveryFee("0");
                        }}
                        className={`flex-1 text-center py-2 font-bold rounded-lg transition-all ${
                          deliveryType === "pickup" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
                        }`}
                      >
                        გატანა
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">თქვენი პირობები (აღწერა)</label>
                    <textarea
                      rows={3}
                      placeholder="მაგ: გერმანულია, ორიგინალი, ძალიან კარგ მდგომარეობაში..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-blue-600/10 transition-all flex items-center justify-center space-x-1.5"
                  >
                    <Send size={14} />
                    <span>შეთავაზების გაგზავნა</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* არჩეული მოთხოვნა არ არის — მინიშნება */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm text-center space-y-3">
              <Wrench className="mx-auto text-gray-300" size={36} />
              <p className="text-sm font-bold text-gray-700">აირჩიე მოთხოვნა სიიდან</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                გახსენი ნებისმიერი ცოცხალი მოთხოვნა, ატვირთე ნაწილის ფოტოები და გააგზავნე შეთავაზება —
                ფოტოიანი შეთავაზება გაცილებით ხშირად ირჩევა.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
