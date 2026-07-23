import React, { useState, useRef } from "react";
import { PartRequest, PartCondition, SearchType, Offer } from "../types";
import { 
  PlusCircle, Search, Sparkles, Upload, FileText, Check, ShieldCheck, 
  Truck, HelpCircle, ArrowRight, CornerDownRight, Smartphone, AlertCircle, RefreshCw, Star
} from "lucide-react";
import { popularBrands, popularCategories } from "../data/mockData";

interface DriverDashboardProps {
  requests: PartRequest[];
  onSubmitRequest: (newReq: Partial<PartRequest>) => void;
  onSelectOffer: (requestId: string, offerId: string, deliveryAddress: string) => void;
  onConfirmReceipt: (requestId: string) => void;
  onStartChatWithSeller: (sellerName: string, itemTitle: string, price: number, requestId?: string) => void;
  onOpenDispute: (requestId: string) => void;
  onOpenAIMechanic: () => void;
  t: (key: string) => string;
}

export const DriverDashboard: React.FC<DriverDashboardProps> = ({
  requests,
  onSubmitRequest,
  onSelectOffer,
  onConfirmReceipt,
  onStartChatWithSeller,
  onOpenDispute,
  onOpenAIMechanic,
  t,
}) => {
  const [showNewRequestForm, setShowNewRequestForm] = useState(false);
  const [selectedRequestState, setSelectedRequest] = useState<PartRequest | null>(null);
  // ცოცხალი ვერსია — სტატუსი/შეთავაზებები ავტომატურად ახლდება
  const selectedRequest = selectedRequestState
    ? requests.find(r => r.id === selectedRequestState.id) ?? selectedRequestState
    : null;

  // Form states
  const [vin, setVin] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [engine, setEngine] = useState("");
  const [partName, setPartName] = useState("");
  const [oemCode, setOemCode] = useState("");
  const [category, setCategory] = useState("");
  const [conditionPreference, setConditionPreference] = useState<PartCondition | "any">("any");
  const [urgency, setUrgency] = useState<"normal" | "urgent_express">("normal");
  const [description, setDescription] = useState("");
  const [searchType, setSearchType] = useState<SearchType>("local");
  const [imageBase64, setImageBase64] = useState<string>("");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  // Loading and helper states
  const [isVinAnalyzing, setIsVinAnalyzing] = useState(false);
  const [isImageAnalyzing, setIsImageAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vinSuccessMsg, setVinSuccessMsg] = useState("");
  const [imageSuccessMsg, setImageSuccessMsg] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Trigger Gemini API to parse VIN
  const handleScanVin = async () => {
    if (!vin.trim()) return;
    setIsVinAnalyzing(true);
    setVinSuccessMsg("");
    try {
      const res = await fetch("/api/gemini/parse-vin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vin }),
      });
      const data = await res.json();
      if (res.ok) {
        setBrand(data.brand || "");
        setModel(data.model || "");
        setYear(data.year || "");
        setEngine(data.engine || "");
        setVinSuccessMsg(t("vinSuccess"));
      } else {
        alert(data.error || "Failed to parse VIN");
      }
    } catch (e) {
      console.error(e);
      alert("Error calling server. Please ensure GEMINI_API_KEY is configured.");
    } finally {
      setIsVinAnalyzing(false);
    }
  };

  // Trigger Gemini API to identify part from uploaded image
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setImageBase64(base64String);
      
      // Call identification API
      setIsImageAnalyzing(true);
      setImageSuccessMsg("");
      try {
        const res = await fetch("/api/gemini/identify-part", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64String, userPrompt: partName }),
        });
        const data = await res.json();
        if (res.ok) {
          setPartName(data.partName || "");
          setCategory(data.category || "");
          setImageSuccessMsg(`AI: ${data.partName} (${data.englishPartName})`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsImageAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand || !model || !partName || !category) {
      alert("გთხოვთ შეავსოთ სავალდებულო ველები");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      onSubmitRequest({
        car: { brand, model, year, vin, engine },
        partName,
        oemCode,
        category,
        conditionPreference,
        urgency,
        description,
        image: imageBase64 || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=400",
        searchType,
      });

      // Reset form states
      setVin("");
      setBrand("");
      setModel("");
      setYear("");
      setEngine("");
      setPartName("");
      setOemCode("");
      setCategory("");
      setConditionPreference("any");
      setUrgency("normal");
      setDescription("");
      setImageBase64("");
      setSearchType("local");
      setVinSuccessMsg("");
      setImageSuccessMsg("");
      
      setIsSubmitting(false);
      setShowNewRequestForm(false);
    }, 800);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-50 text-amber-700 border-amber-200";
      case "offered": return "bg-blue-50 text-blue-700 border-blue-200 animate-pulse";
      case "accepted": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "delivering": return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "completed": return "bg-gray-50 text-gray-700 border-gray-200";
      default: return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-emerald-900/10 mb-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <Smartphone size={320} />
        </div>
        <div className="max-w-2xl relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t("appName")} — {t("tagline")}
          </h1>
          <p className="mt-3 text-emerald-100 text-lg sm:text-xl">
            ავტომატურად გაუგზავნე მოთხოვნა ასობით ადგილობრივ დაშლილს ან შეუკვეთე საერთაშორისო იმპორტი გარანტიით.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => {
                setShowNewRequestForm(true);
                setSelectedRequest(null);
              }}
              className="flex items-center space-x-2 bg-white text-emerald-800 font-bold px-6 py-3 rounded-2xl shadow-lg shadow-black/5 hover:bg-emerald-50 transition-all"
            >
              <PlusCircle size={20} />
              <span>{t("newRequest")}</span>
            </button>
            <a
              href="#how-it-works"
              className="flex items-center space-x-2 border border-white/30 bg-white/10 text-white font-medium px-5 py-3 rounded-2xl hover:bg-white/20 transition-all"
            >
              <span>{t("howItWorks")}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Main content / form */}
        <div className="lg:col-span-2 space-y-8">
          {showNewRequestForm ? (
            /* New Request Form Card */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                  <Sparkles className="text-emerald-500" />
                  <span>{t("newRequest")}</span>
                </h2>
                <button
                  onClick={() => setShowNewRequestForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-medium"
                >
                  გაუქმება
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                {/* VIN scanner helper */}
                <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100/50">
                  <label className="block text-xs font-extrabold text-emerald-800 uppercase tracking-wider mb-2">
                    {t("vinScanPrompt")}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="მაგ: WBANE71040CXXXXXX"
                      value={vin}
                      onChange={(e) => setVin(e.target.value.toUpperCase())}
                      className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono tracking-wider uppercase focus:outline-none focus:border-emerald-500 transition-all"
                    />
                    <button
                      type="button"
                      disabled={isVinAnalyzing || !vin}
                      onClick={handleScanVin}
                      className="flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-gray-300 font-bold px-4 py-2 rounded-xl transition-all"
                    >
                      {isVinAnalyzing ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Sparkles size={16} />
                      )}
                      <span className="text-xs hidden sm:inline">{t("scanVinBtn")}</span>
                    </button>
                  </div>
                  {vinSuccessMsg && (
                    <p className="text-xs text-emerald-700 font-semibold mt-2 flex items-center space-x-1">
                      <Check size={14} /> <span>{vinSuccessMsg}</span>
                    </p>
                  )}
                </div>

                {/* Car Details row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("brand")} *</label>
                    <input
                      type="text"
                      placeholder="Toyota, BMW..."
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      required
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("model")} *</label>
                    <input
                      type="text"
                      placeholder="Prius, E60..."
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      required
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("year")}</label>
                    <input
                      type="text"
                      placeholder="2012"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("engine")}</label>
                    <input
                      type="text"
                      placeholder="3.0 L"
                      value={engine}
                      onChange={(e) => setEngine(e.target.value)}
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Part Name & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("partName")} *</label>
                    <input
                      type="text"
                      placeholder="მაგ: წინა ფარი, კარნიზი, ამორტიზატორი..."
                      value={partName}
                      onChange={(e) => setPartName(e.target.value)}
                      required
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("category")} *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">-- აირჩიეთ კატეგორია --</option>
                      {popularCategories.map((c) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Image upload and AI parsing */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("photo")}</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-2xl p-6 hover:border-emerald-500 transition-all cursor-pointer flex flex-col items-center justify-center bg-gray-50/35"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    {imageBase64 ? (
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden shadow-sm">
                        <img src={imageBase64} className="w-full h-full object-cover" alt="part spec" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-all">
                          <span className="text-white text-xs font-bold">შეცვლა</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload size={32} className="text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500 font-medium">{t("partImagePrompt")}</span>
                      </>
                    )}
                    {isImageAnalyzing && (
                      <div className="flex items-center space-x-1.5 mt-2 text-emerald-700 text-xs font-bold">
                        <RefreshCw size={14} className="animate-spin" />
                        <span>AI აანალიზებს ნაწილის ფოტოს...</span>
                      </div>
                    )}
                    {imageSuccessMsg && (
                      <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full font-semibold flex items-center space-x-1">
                        <Sparkles size={12} />
                        <span>{imageSuccessMsg}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Condition and description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("condition")}</label>
                    <select
                      value={conditionPreference}
                      onChange={(e) => setConditionPreference(e.target.value as any)}
                      className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="any">{t("anyCondition")}</option>
                      <option value="used">{t("used")}</option>
                      <option value="new">{t("new")}</option>
                      <option value="oem">{t("oem")}</option>
                      <option value="aftermarket">{t("aftermarket")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("searchType")}</label>
                    <div className="flex bg-gray-100 rounded-xl p-1 border border-gray-200/50">
                      <button
                        type="button"
                        onClick={() => setSearchType("local")}
                        className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${
                          searchType === "local"
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-500"
                        }`}
                      >
                        {t("used")} / ლოკალური
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchType("import")}
                        className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${
                          searchType === "import"
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-500"
                        }`}
                      >
                        {t("importPart")}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5">{t("description")}</label>
                  <textarea
                    rows={3}
                    placeholder="დამატებითი დეტალები, მარცხენა თუ მარჯვენა, ფერი და სხვა სასარგებლო ინფორმაცია გამყიდველებისთვის..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Dynamic Explanations depending on SearchType */}
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <h4 className="text-sm font-bold text-gray-800 flex items-center space-x-1.5 mb-1.5">
                    <Truck size={16} className="text-emerald-600" />
                    <span>{searchType === "local" ? t("localSearch") : t("internationalImport")}</span>
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {searchType === "local" ? t("localSearchDesc") : t("importDesc")}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-emerald-600/10 transition-all flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <RefreshCw className="animate-spin" />
                  ) : (
                    <Check size={20} />
                  )}
                  <span>{isSubmitting ? t("submitting") : t("submit")}</span>
                </button>
              </form>
            </div>
          ) : (
            /* Active Requests List */
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                  {t("myRequests")}
                </h2>
                <button
                  onClick={() => {
                    setShowNewRequestForm(true);
                    setSelectedRequest(null);
                  }}
                  className="flex items-center space-x-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 font-bold px-4 py-2 rounded-xl transition-all"
                >
                  <PlusCircle size={16} />
                  <span>{t("newRequest")}</span>
                </button>
              </div>

              {requests.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
                  <FileText size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">{t("noRequests")}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      onClick={() => setSelectedRequest(req)}
                      className={`bg-white border rounded-3xl p-5 hover:border-emerald-300 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                        selectedRequest?.id === req.id ? "border-emerald-500 ring-2 ring-emerald-50" : "border-gray-100 shadow-sm"
                      }`}
                    >
                      {/* Part Image */}
                      <div className="w-16 h-16 rounded-2xl bg-gray-50 overflow-hidden flex-shrink-0 border border-gray-100">
                        <img
                          src={req.image || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=100"}
                          className="w-full h-full object-cover"
                          alt="part"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <span className="text-sm font-bold text-gray-900">
                            {req.car.brand} {req.car.model} ({req.car.year})
                          </span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                            {req.searchType === "local" ? "ლოკალური" : "იმპორტი"}
                          </span>
                        </div>
                        <h3 className="text-base font-black text-gray-900 mt-1 truncate">
                          {req.partName}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 truncate max-w-md">
                          {req.description}
                        </p>
                      </div>

                      {/* Status / Offers badge */}
                      <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2 flex-shrink-0 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 sm:justify-center">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadgeClass(req.status)}`}>
                          {t(`status${req.status.charAt(0).toUpperCase() + req.status.slice(1)}`)}
                        </span>
                        {req.offers.length > 0 && (
                          <span className="text-xs text-emerald-600 font-extrabold flex items-center space-x-0.5">
                            <Sparkles size={12} />
                            <span>{req.offers.length} {t("offersReceived")}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Active Request details or Info widgets */}
        <div className="space-y-8">
          {selectedRequest ? (
            /* Selected Request detail card */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                <div>
                  <span className="text-xs text-emerald-600 font-bold uppercase tracking-wide">
                    {selectedRequest.searchType === "local" ? "ლოკალური ძებნა" : "კონსიერჟ იმპორტი"}
                  </span>
                  <h3 className="text-xl font-extrabold text-gray-900 mt-0.5">
                    {selectedRequest.partName}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {selectedRequest.car.brand} {selectedRequest.car.model} ({selectedRequest.car.year})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              {/* Status Stepper */}
              <div className="space-y-3 bg-gray-50 p-4 rounded-2xl">
                <span className="text-xs font-bold text-gray-500">შეკვეთის სტატუსი:</span>
                <div className="flex items-center space-x-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    selectedRequest.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    1
                  </div>
                  <div className="flex-1 h-0.5 bg-gray-200" />
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    ["offered", "accepted", "ordered", "delivering", "completed"].includes(selectedRequest.status)
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-100 text-gray-400"
                  }`}>
                    2
                  </div>
                  <div className="flex-1 h-0.5 bg-gray-200" />
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    ["delivering", "completed"].includes(selectedRequest.status)
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-100 text-gray-400"
                  }`}>
                    3
                  </div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">
                  <span>განთავსდა</span>
                  <span>შეთავაზება</span>
                  <span>გზაშია / მიღებულია</span>
                </div>
              </div>

              {/* VIN and Description Info */}
              <div className="space-y-2 text-sm border-b border-gray-100 pb-4">
                {selectedRequest.car.vin && (
                  <p className="text-xs font-mono text-gray-600 bg-gray-50 px-2 py-1 rounded">
                    <strong>VIN:</strong> {selectedRequest.car.vin}
                  </p>
                )}
                {selectedRequest.car.engine && (
                  <p className="text-xs text-gray-600">
                    <strong>ძრავი:</strong> {selectedRequest.car.engine}
                  </p>
                )}
                <p className="text-gray-600 text-xs italic bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                  "{selectedRequest.description}"
                </p>
              </div>

              {/* International Import Calculation Quote */}
              {selectedRequest.searchType === "import" && selectedRequest.importCalculation && (
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 space-y-3">
                  <h4 className="text-sm font-bold text-amber-800 flex items-center space-x-1.5">
                    <Sparkles size={16} />
                    <span>საერთაშორისო იმპორტის გაანგარიშება</span>
                  </h4>
                  <div className="text-xs space-y-1 text-amber-900 font-medium">
                    <div className="flex justify-between">
                      <span>ნაწილის ფასი:</span>
                      <span>${selectedRequest.importCalculation.priceUSD}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ტრანსპორტირება:</span>
                      <span>${selectedRequest.importCalculation.shippingUSD}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>განბაჟება (მიახლ.):</span>
                      <span>{selectedRequest.importCalculation.customsTaxGEL} GEL</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ჩვენი მომსახურება:</span>
                      <span>{selectedRequest.importCalculation.serviceFeeGEL} GEL</span>
                    </div>
                    <div className="border-t border-amber-200/50 my-1.5 pt-1.5 flex justify-between text-sm font-bold">
                      <span>ჯამური ფასი:</span>
                      <span>{selectedRequest.importCalculation.totalGEL} GEL</span>
                    </div>
                  </div>

                  {selectedRequest.status === "shipping_calculated" && (
                    <div className="space-y-2 pt-2">
                      <label className="block text-[10px] font-extrabold uppercase text-amber-800 tracking-wider">
                        {t("deliveryAddressInput")} *
                      </label>
                      <input
                        type="text"
                        placeholder="მაგ: თბილისი, ვაჟა-ფშაველას 45"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                      />
                      <button
                        onClick={() => {
                          if (!deliveryAddress) {
                            alert("შეიყვანეთ მიწოდების მისამართი");
                            return;
                          }
                          // Accept calculations
                          onSelectOffer(selectedRequest.id, "import-offer", deliveryAddress);
                        }}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 rounded-xl text-xs transition-all shadow-sm shadow-amber-600/10"
                      >
                        {t("acceptAndPay")}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Delivery / Escrow action once accepted (დავის დროსაც ჩანს) */}
              {(selectedRequest.paymentStatus === "escrow_paid" || selectedRequest.paymentStatus === "disputed") && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 space-y-3">
                  <h4 className="text-sm font-extrabold text-emerald-800 flex items-center space-x-1.5">
                    <ShieldCheck size={18} />
                    <span>{t("escrowProtected")}</span>
                  </h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    თანხა გაყინულია უსაფრთხო ესქროუ ანგარიშზე. {selectedRequest.searchType === "local" ? "კურიერი მოგიტანთ ნაწილს." : "ნაწილი შეკვეთილია დაშლილიდან."} გთხოვთ დაადასტუროთ მხოლოდ მას შემდეგ, რაც ხელში გეჭირებათ და დარწმუნდებით მის ხარისხში.
                  </p>
                  
                  {selectedRequest.status === "delivering" && (
                    <div className="space-y-2">
                      <button
                        onClick={() => onConfirmReceipt(selectedRequest.id)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center space-x-1"
                      >
                        <Check size={14} />
                        <span>{t("confirmReceivedPart")}</span>
                      </button>
                      {!selectedRequest.dispute && (
                        <button
                          onClick={() => onOpenDispute(selectedRequest.id)}
                          className="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold py-2 rounded-xl text-xs transition-all"
                        >
                          ⚠️ პრობლემა მაქვს — დავის გახსნა
                        </button>
                      )}
                      {selectedRequest.dispute && (
                        <p className="text-[11px] text-center font-bold text-red-500 bg-red-50 border border-red-200 rounded-xl py-2">
                          დავა გახსნილია — თანხა ესქროუზეა გაყინული, ადმინი განიხილავს
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Offers list section */}
              {selectedRequest.searchType === "local" && (
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles size={16} className="text-amber-500" />
                    <span>მიღებული შემოთავაზებები ({selectedRequest.offers.length})</span>
                  </h4>

                  {selectedRequest.offers.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-xs text-gray-400 font-medium leading-relaxed px-4">
                        შემოთავაზებები მალე გამოჩნდება. ჩვენი ელიავას და სხვა პარტნიორი გამყიდველები უკვე ეძებენ თქვენს ნაწილს...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedRequest.offers.map((offer) => (
                        <div key={offer.id} className="border border-gray-100 rounded-2xl p-4 bg-gray-50/50 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="text-xs font-black text-gray-900">{offer.sellerName}</h5>
                              <div className="flex items-center space-x-1 text-amber-500 text-[10px] font-bold">
                                <Star size={10} fill="currentColor" />
                                <span>{offer.sellerRating}</span>
                                <span className="text-gray-400">({offer.sellerLocation})</span>
                              </div>
                            </div>
                            <span className="text-sm font-black text-emerald-600">{offer.price} GEL</span>
                          </div>

                          {offer.photos && offer.photos.length > 0 && (
                            <div className="flex gap-2">
                              {offer.photos.map((ph, i) => (
                                <img key={i} src={ph} alt="part photo" className="w-16 h-16 object-cover rounded-xl border border-gray-200" />
                              ))}
                            </div>
                          )}

                          <p className="text-xs text-gray-600 leading-relaxed italic bg-white p-2.5 rounded-xl border border-gray-50">
                            "{offer.message}"
                          </p>

                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">
                            <span>ვადა: {offer.deliveryDays} დღე</span>
                            <span>კურიერი: {offer.deliveryFee} GEL</span>
                          </div>

                          {selectedRequest.status === "offered" && (
                            <div className="space-y-2 pt-1">
                              <label className="block text-[9px] font-extrabold uppercase text-gray-500 tracking-wider">
                                {t("deliveryAddressInput")} *
                              </label>
                              <input
                                type="text"
                                placeholder="მაგ: თბილისი, ალ. ყაზბეგის 12"
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => onStartChatWithSeller(offer.sellerName, selectedRequest.partName, offer.price, selectedRequest.id)}
                                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1"
                                >
                                  💬 ჩათი
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!deliveryAddress) {
                                      alert("გთხოვთ შეიყვანოთ მიწოდების მისამართი");
                                      return;
                                    }
                                    onSelectOffer(selectedRequest.id, offer.id, deliveryAddress);
                                  }}
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition-all shadow-sm"
                                >
                                  {t("acceptAndPay")}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Informational / Marketing Sidecards */
            <div className="space-y-6">
              {/* Security Escrow protection details */}
              <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 space-y-4">
                <div className="flex items-center space-x-2.5 text-emerald-800">
                  <ShieldCheck size={24} className="text-emerald-600" />
                  <h3 className="text-lg font-extrabold tracking-tight">
                    {t("antiBlackHoleTitle")}
                  </h3>
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  {t("antiBlackHoleDesc")}
                </p>
                <div className="flex items-center space-x-2 bg-white/60 p-2.5 rounded-xl border border-emerald-100">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                    {t("escrowPayment")} აქტიურია
                  </span>
                </div>
              </div>

              {/* Delivery system integration widget */}
              <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center space-x-2 text-gray-900">
                  <Truck size={22} className="text-emerald-600" />
                  <h3 className="text-base font-extrabold tracking-tight">
                    ინტეგრირებული მიწოდება
                  </h3>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  ჩვენ ვთანამშრომლობთ წამყვან საკურიერო სერვისებთან (Glovo, Wolt, Partner Delivery). ნებისმიერი შერჩეული ნაწილი თქვენს სასურველ მისამართზე მოვა 1 საათიდან 1 დღემდე ვადაში.
                </p>
              </div>

              {/* Step by step help */}
              <div id="how-it-works" className="bg-gray-50 rounded-3xl p-6 space-y-4 border border-gray-100">
                <h3 className="text-base font-bold text-gray-900">{t("howItWorks")}</h3>
                <div className="space-y-3.5">
                  <div className="flex items-start space-x-3">
                    <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] flex items-center justify-center mt-0.5 flex-shrink-0">
                      1
                    </span>
                    <p className="text-xs text-gray-600 font-medium">
                      {t("step1")}
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] flex items-center justify-center mt-0.5 flex-shrink-0">
                      2
                    </span>
                    <p className="text-xs text-gray-600 font-medium">
                      {t("step2")}
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] flex items-center justify-center mt-0.5 flex-shrink-0">
                      3
                    </span>
                    <p className="text-xs text-gray-600 font-medium">
                      {t("step3")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
