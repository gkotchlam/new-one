import React, { useState } from "react";
import { PartRequest, ImportCalculation } from "../types";
import { 
  ShieldAlert, Settings, TrendingUp, Sparkles, Send, DollarSign, 
  Truck, ArrowRight, CheckCircle, RefreshCw, Layers
} from "lucide-react";

interface AgentDashboardProps {
  requests: PartRequest[];
  onCalculateImport: (requestId: string, calculation: ImportCalculation) => void;
  onUpdateTracking: (requestId: string, trackingNumber: string) => void;
  t: (key: string) => string;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({
  requests,
  onCalculateImport,
  onUpdateTracking,
  t,
}) => {
  const [selectedRequest, setSelectedRequest] = useState<PartRequest | null>(null);
  
  // Pricing states
  const [priceUSD, setPriceUSD] = useState("150");
  const [shippingUSD, setShippingUSD] = useState("50");
  const [customsGEL, setCustomsGEL] = useState("120");
  const [serviceFeeGEL, setServiceFeeGEL] = useState("60");
  const [deliveryDays, setDeliveryDays] = useState("10");

  // Tracking states
  const [trackingNumber, setTrackingNumber] = useState("");

  const importRequests = requests.filter((req) => req.searchType === "import");

  const handleCalculateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    // Convert USD to GEL (let's assume 1 USD = 2.65 GEL for calculations)
    const usdToGelRate = 2.65;
    const partsGEL = parseFloat(priceUSD) * usdToGelRate;
    const shippingGEL = parseFloat(shippingUSD) * usdToGelRate;
    const totalGEL = Math.round(partsGEL + shippingGEL + parseFloat(customsGEL) + parseFloat(serviceFeeGEL));

    onCalculateImport(selectedRequest.id, {
      priceUSD: parseFloat(priceUSD),
      shippingUSD: parseFloat(shippingUSD),
      customsTaxGEL: parseFloat(customsGEL),
      serviceFeeGEL: parseFloat(serviceFeeGEL),
      totalGEL,
      deliveryDays: parseInt(deliveryDays),
    });

    setSelectedRequest(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Agent Banner */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-amber-950/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <Settings size={320} />
        </div>
        <div className="max-w-2xl relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t("agentMode")} — {t("importHubTitle")}
          </h1>
          <p className="mt-3 text-amber-100 text-lg sm:text-xl">
            მართე საერთაშორისო შეკვეთები, დაიანგარიშე ტრანსპორტირება/განბაჟება, განათავსე თრექინგის კოდები და აკონტროლე ესქროუ ტრანზაქციები.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed: Import Requests needing pricing */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
            <h2 className="text-xl font-black text-gray-900 flex items-center space-x-2">
              <Layers className="text-amber-600" />
              <span>საერთაშორისო იმპორტის მოთხოვნები ({importRequests.length})</span>
            </h2>
          </div>

          <div className="space-y-4">
            {importRequests.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
                <ShieldAlert size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">საიმპორტო მოთხოვნები არ არის შესული.</p>
              </div>
            ) : (
              importRequests.map((req) => (
                <div
                  key={req.id}
                  onClick={() => {
                    setSelectedRequest(req);
                    if (req.trackingNumber) setTrackingNumber(req.trackingNumber);
                  }}
                  className={`bg-white border rounded-3xl p-6 hover:border-amber-300 transition-all cursor-pointer flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between ${
                    selectedRequest?.id === req.id ? "border-amber-500 ring-2 ring-amber-50" : "border-gray-100 shadow-sm"
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 overflow-hidden flex-shrink-0 border border-gray-100">
                      <img src={req.image} className="w-full h-full object-cover" alt="part" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-100 font-bold px-2 py-0.5 rounded-full">
                          {req.car.brand} {req.car.model}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">{req.car.year}</span>
                      </div>
                      <h3 className="text-base font-black text-gray-900 mt-1">{req.partName}</h3>
                      <p className="text-xs text-gray-500 mt-1 truncate max-w-sm">"{req.description}"</p>
                      
                      {req.trackingNumber && (
                        <p className="text-xs text-amber-700 font-bold mt-2">
                          თრექინგი: {req.trackingNumber} ({req.status === "delivering" ? "გზაშია" : "დასრულებული"})
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <span className="text-xs text-amber-700 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full font-bold">
                      {req.status === "pending" ? "გასაანგარიშებელი" : "დაანგარიშებულია"}
                    </span>
                    <button className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl mt-2 transition-all">
                      მართვა
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Pricing Engine or Actions */}
        <div className="space-y-8">
          {selectedRequest ? (
            /* Calculation form */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-gray-900">იმპორტის დაანგარიშება</h3>
                  <p className="text-xs text-gray-500">{selectedRequest.partName}</p>
                </div>
                <button onClick={() => setSelectedRequest(null)} className="text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              </div>

              {selectedRequest.status === "pending" ? (
                /* Cost Pricing Form */
                <form onSubmit={handleCalculateSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">ნაწილის ფასი (USD) *</label>
                      <input
                        type="number"
                        required
                        value={priceUSD}
                        onChange={(e) => setPriceUSD(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">ტრანსპორტირება (USD)</label>
                      <input
                        type="number"
                        value={shippingUSD}
                        onChange={(e) => setShippingUSD(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">განბაჟება (GEL)</label>
                      <input
                        type="number"
                        value={customsGEL}
                        onChange={(e) => setCustomsGEL(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">მომსახურება (GEL)</label>
                      <input
                        type="number"
                        value={serviceFeeGEL}
                        onChange={(e) => setServiceFeeGEL(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">მიწოდების ვადა (დღეებში)</label>
                    <input
                      type="number"
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5"
                  >
                    <Send size={14} />
                    <span>{t("sendToBuyer")}</span>
                  </button>
                </form>
              ) : (
                /* Tracking number updates for paid orders */
                <div className="space-y-4">
                  <div className="bg-amber-50 text-amber-800 text-xs p-4 rounded-xl border border-amber-100">
                    მომხმარებელმა თანხა უკვე გადაიხადა და ის გაყინულია ესქროუ ანგარიშზე. შეუკვეთეთ ნაწილი საზღვარგარეთ და მიუთითეთ თრექინგის კოდი მძღოლის საინფორმაციოდ.
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("trackingNum")}</label>
                    <input
                      type="text"
                      placeholder="მაგ: DHL-87361278"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (!trackingNumber) {
                        alert("შეიყვანეთ თრექინგი");
                        return;
                      }
                      onUpdateTracking(selectedRequest.id, trackingNumber);
                      setSelectedRequest(null);
                    }}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all"
                  >
                    კოდის განახლება / სტატუსი გზაშია
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Agent Admin Panel instructions */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-black text-gray-900">კონსიერჟის მუშაობის პრინციპი</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                თქვენ ხართ Partner-ის ოფიციალური აგენტი. თქვენი მოვალეობაა მძღოლების მიერ გამოგზავნილი საერთაშორისო იმპორტის მოთხოვნების დამუშავება, მსოფლიო ბაზარზე ნაწილების მოძიება, ოპტიმალური ფასებისა და ტრანსპორტირების დაანგარიშება, მომხმარებელთან შეთანხმება და ესქროუ უსაფრთხოების მონიტორინგი.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
