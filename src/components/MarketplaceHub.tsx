import React, { useState } from "react";
import { Search, Filter, ShieldCheck, CheckCircle2, ShoppingBag, MessageSquare, Tag, Phone, MapPin, Truck, ExternalLink } from "lucide-react";
import { CatalogItem, Language, PartCondition } from "../types";
import { popularCategories } from "../data/mockData";

interface MarketplaceHubProps {
  catalogItems: CatalogItem[];
  onStartChatWithSeller: (sellerName: string, itemTitle: string, price: number) => void;
  onRequestImport: (partName: string) => void;
  lang: Language;
}

export const MarketplaceHub: React.FC<MarketplaceHubProps> = ({
  catalogItems,
  onStartChatWithSeller,
  onRequestImport,
  lang,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCondition, setSelectedCondition] = useState<string>("all");
  const [onlyEscrow, setOnlyEscrow] = useState(false);

  const filteredItems = catalogItems.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(query) ||
      item.oemCode.toLowerCase().includes(query) ||
      item.carBrand.toLowerCase().includes(query) ||
      item.carModel.toLowerCase().includes(query);

    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesCondition = selectedCondition === "all" || item.condition === selectedCondition;
    const matchesEscrow = !onlyEscrow || item.escrowBadge;

    return matchesSearch && matchesCategory && matchesCondition && matchesEscrow;
  });

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            100% ესქროუ დაცული ლოკალური მარკეტფლეისი
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            იპოვე ავტონაწილი OEM კოდით ან მოდელით
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            თბილისის, ქუთაისის და ბათუმის ავტოდაშლილების პირდაპირი კატალოგი. გადაიხადე ესქროუთი და მიიღე Wolt / Glovo კურიერით 30 წუთში!
          </p>

          {/* Search Input Bar */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ჩაწერე ნაწილის დასახელება, OEM კოდი (მაგ: 47070-47060) ან მოდელი..."
                className="w-full pl-11 pr-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
              />
            </div>
            <button
              onClick={() => {}}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm shrink-0"
            >
              <Search className="w-4 h-4" />
              ძებნა
            </button>
          </div>
        </div>
      </div>

      {/* Filters bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
            <Filter className="w-4 h-4 text-blue-600" />
            ფილტრები:
          </div>

          {/* Category Selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">ყველა კატეგორია</option>
            {popularCategories.map((cat, i) => (
              <option key={i} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Condition Selector */}
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">ყველა მდგომარეობა</option>
            <option value="used">მეორადი</option>
            <option value="new">ახალი</option>
            <option value="rebuilt">აღდგენილი</option>
            <option value="oem">ორიგინალი OEM</option>
          </select>

          {/* Escrow toggle */}
          <label className="flex items-center gap-2 cursor-pointer px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg border border-emerald-200 dark:border-emerald-800/60 font-medium">
            <input
              type="checkbox"
              checked={onlyEscrow}
              onChange={(e) => setOnlyEscrow(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>მხოლოდ ესქროუ გარანტიით</span>
          </label>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          მოიძებნა <strong>{filteredItems.length}</strong> ნაწილი
        </div>
      </div>

      {/* Catalog Items Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-medium rounded-md">
                      {item.carBrand} {item.carModel}
                    </span>
                    <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-semibold rounded-md flex items-center gap-1 w-fit">
                      <Tag className="w-3 h-3" />
                      OEM: {item.oemCode}
                    </span>
                  </div>
                  {item.escrowBadge && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold rounded-md flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3" />
                      Escrow
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">
                    {item.title}
                  </h3>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="truncate">{item.sellerName} ({item.sellerLocation})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] font-medium">
                        {item.condition === "used" ? "მეორადი" : item.condition === "new" ? "ახალი" : "აღდგენილი"}
                      </span>
                      <span className="text-amber-500 font-semibold">★ {item.sellerRating}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price & Action */}
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/60 mt-2">
                <div className="flex items-center justify-between my-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">ფასი:</span>
                  <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                    {item.priceGEL} GEL
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onStartChatWithSeller(item.sellerName, item.title, item.priceGEL)}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                    ჩათი
                  </button>
                  <button
                    onClick={() => onStartChatWithSeller(item.sellerName, item.title, item.priceGEL)}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    ყიდვა
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            სასურველი ნაწილი ლოკალურ კატალოგში ვერ მოიძებნა.
          </p>
          <button
            onClick={() => onRequestImport(searchQuery || "სპეციფიკური ავტონაწილი")}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-all inline-flex items-center gap-2 shadow-md"
          >
            <Truck className="w-4 h-4" />
            გააგზავნე მოთხოვნა ბაზარზე ან გამოიწერე იმპორტით
          </button>
        </div>
      )}
    </div>
  );
};
