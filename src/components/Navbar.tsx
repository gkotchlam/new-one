import React from "react";
import { Language } from "../types";
import { Globe, User, ShieldCheck, Wrench, Bot, ShoppingBag, Shield, Sparkles, Hammer, Coins } from "lucide-react";

type AppRole = "driver" | "seller" | "mechanic" | "agent" | "admin";

interface NavbarProps {
  currentRole: AppRole;
  setRole: (role: AppRole) => void;
  activeView: "dashboard" | "marketplace";
  setActiveView: (view: "dashboard" | "marketplace") => void;
  lang: Language;
  setLang: (lang: Language) => void;
  onOpenAIMechanic: () => void;
  onOpenEscrowCenter: () => void;
  coinBalance: number;
  onOpenWallet: () => void;
  t: (key: string) => string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setRole,
  activeView,
  setActiveView,
  lang,
  setLang,
  onOpenAIMechanic,
  onOpenEscrowCenter,
  coinBalance,
  onOpenWallet,
  t,
}) => {
  return (
    <nav className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Brand Logo & Main Views */}
          <div className="flex items-center space-x-6">
            <div
              onClick={() => setActiveView("dashboard")}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-600/20 text-white font-black text-xl tracking-tighter group-hover:scale-105 transition-transform">
                P
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  PARTNERI
                </span>
                <span className="text-[10px] block text-emerald-600 dark:text-emerald-400 font-bold tracking-wider -mt-1 uppercase">
                  {t("appSlogan")}
                </span>
              </div>
            </div>

            {/* View Switchers (Dashboard vs Marketplace) */}
            <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveView("dashboard")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeView === "dashboard"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                მოთხოვნების ჰაბი
              </button>
              <button
                onClick={() => setActiveView("marketplace")}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeView === "marketplace"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 text-blue-500" />
                კატალოგი
              </button>
            </div>
          </div>

          {/* Quick Action Tools: PartCoin + AI Mechanic + Escrow Center */}
          <div className="flex items-center gap-2">
            {(currentRole === "driver" || currentRole === "admin") && (
              <button
                onClick={onOpenWallet}
                className="px-3 py-1.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold rounded-xl text-xs shadow-md shadow-violet-500/20 flex items-center gap-1.5 transition-all"
                title="PartCoin საფულე"
              >
                <Coins className="w-4 h-4 text-amber-300" />
                <span>{coinBalance} 🪙</span>
              </button>
            )}
            <button
              onClick={onOpenAIMechanic}
              className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
            >
              <Bot className="w-4 h-4 text-yellow-300 animate-pulse" />
              <span className="hidden sm:inline">AI მექანიკოსი</span>
            </button>

            <button
              onClick={onOpenEscrowCenter}
              className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="hidden md:inline">Escrow დაცვა</span>
            </button>

            {/* Role Switcher (Tabs) */}
            <div className="hidden lg:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl space-x-1 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setRole("driver")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  currentRole === "driver"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <User size={14} className={currentRole === "driver" ? "text-emerald-500" : ""} />
                <span>{t("driverMode")}</span>
              </button>
              <button
                onClick={() => setRole("seller")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  currentRole === "seller"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Wrench size={14} className={currentRole === "seller" ? "text-blue-500" : ""} />
                <span>{t("sellerMode")}</span>
              </button>
              <button
                onClick={() => setRole("mechanic")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  currentRole === "mechanic"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Hammer size={14} className={currentRole === "mechanic" ? "text-orange-500" : ""} />
                <span>{t("mechanicMode")}</span>
              </button>
              <button
                onClick={() => setRole("agent")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  currentRole === "agent"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <ShieldCheck size={14} className={currentRole === "agent" ? "text-amber-500" : ""} />
                <span>{t("agentMode")}</span>
              </button>
              <button
                onClick={() => setRole("admin")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  currentRole === "admin"
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Shield size={14} className={currentRole === "admin" ? "text-violet-500" : ""} />
                <span>{t("adminMode")}</span>
              </button>
            </div>

            {/* Mobile Role Picker */}
            <div className="lg:hidden">
              <select
                value={currentRole}
                onChange={(e) => setRole(e.target.value as any)}
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-lg px-2 py-1.5 font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="driver">🚗 {t("driverMode")}</option>
                <option value="seller">🛠️ {t("sellerMode")}</option>
                <option value="mechanic">🔧 {t("mechanicMode")}</option>
                <option value="agent">🛡️ {t("agentMode")}</option>
                <option value="admin">👑 {t("adminMode")}</option>
              </select>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {(["ka", "en", "ru"] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-md transition-all uppercase ${
                    lang === l
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

