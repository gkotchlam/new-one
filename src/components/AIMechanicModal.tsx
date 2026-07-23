import React, { useState } from "react";
import { Wrench, Bot, Sparkles, Send, ArrowRight, ShieldCheck, CheckCircle, AlertTriangle, X } from "lucide-react";
import { CarDetails, AIMechanicMessage, Language } from "../types";

interface AIMechanicModalProps {
  isOpen: boolean;
  onClose: () => void;
  carDetails?: CarDetails;
  onSelectPartForRequest?: (partName: string, oemCode: string, category: string) => void;
  onAutoFillRequest?: (partInfo: { partName: string; oemCode?: string; category?: string }) => void;
  lang: Language;
}

export const AIMechanicModal: React.FC<AIMechanicModalProps> = ({
  isOpen,
  onClose,
  carDetails,
  onSelectPartForRequest,
  onAutoFillRequest,
  lang,
}) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AIMechanicMessage[]>([
    {
      id: "msg-welcome",
      sender: "ai",
      text: "გამარჯობა! მე ვარ PARTNERI AI - შენი ონლაინ ავტომექანიკოსი. აღმიწერე რა პრობლემა აქვს შენს ავტომობილს (მაგ. 'ტორმუზის დაჭერისას აქვს ხმა', 'Prius C1256 შეცდომას ანთებს', 'BMW N52 ძრავი ცახცახებს') და მე დაგეხმარები დიაგნოსტიკაში, OEM კოდების მოძიებასა და ნაწილის შეკვეთაში!",
    },
  ]);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!query.trim() || loading) return;

    const userMsgText = query;
    const userMsg: AIMechanicMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: userMsgText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/ai-mechanic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userQuery: userMsgText,
          carInfo: carDetails,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to consult AI mechanic");
      }

      const data = await res.json();
      const aiMsg: AIMechanicMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.diagnosticMessage,
        suggestedParts: data.suggestedParts || [],
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "ai",
          text: "ბოდიში, სერვერთან კავშირი შეფერხდა. გთხოვთ სცადოთ თავიდან ან გადაამოწმოთ ინტერნეტ კავშირი.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 backdrop-blur-md rounded-xl text-yellow-300 border border-white/20">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-wide">PARTNERI AI ავტომექანიკოსი</h3>
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-300" />
                  Gemini 3.5
                </span>
              </div>
              <p className="text-xs text-blue-100">
                {carDetails?.brand ? `${carDetails.brand} ${carDetails.model} (${carDetails.year})` : "ონლაინ დიაგნოსტიკა და OEM კოდების მოძიება"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">სწრაფი შეკითხვები:</span>
          <button
            onClick={() => setQuery("Prius ABS C1256 შეცდომა რა არის და რა ჯდება შეცვლა?")}
            className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-600 whitespace-nowrap transition-colors"
          >
            Prius ABS C1256
          </button>
          <button
            onClick={() => setQuery("BMW E60 N52 ძრავზე ზეთის კლება და ცახცახი")}
            className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-600 whitespace-nowrap transition-colors"
          >
            BMW N52 დიაგნოსტიკა
          </button>
          <button
            onClick={() => setQuery("როგორ გავიგო ჩემი მანქანის OEM ნაწილის კოდი?")}
            className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-600 whitespace-nowrap transition-colors"
          >
            OEM კოდის ძებნა
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-bl-none"
                }`}
              >
                {msg.sender === "ai" && (
                  <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold mb-1.5 text-xs">
                    <Wrench className="w-3.5 h-3.5" />
                    PARTNERI AI ექპერტი
                  </div>
                )}
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Suggested Parts Cards */}
                {msg.suggestedParts && msg.suggestedParts.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      რეკომენდებული ნაწილები დასაკვეთად:
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.suggestedParts.map((part, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                              {part.partName}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                              <span>OEM: <strong className="text-blue-600 dark:text-blue-400">{part.oemCode || 'არ არის'}</strong></span>
                              <span>•</span>
                              <span>{part.category}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {part.description}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (onSelectPartForRequest) {
                                onSelectPartForRequest(part.partName, part.oemCode, part.category);
                              } else if (onAutoFillRequest) {
                                onAutoFillRequest({ partName: part.partName, oemCode: part.oemCode, category: part.category });
                              }
                              onClose();
                            }}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-1 shrink-0 shadow-sm"
                          >
                            მოთხოვნის გაგზავნა
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-2">
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-bl-none border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs text-slate-500">
                <Sparkles className="w-4 h-4 text-blue-500 animate-spin" />
                <span>PARTNERI AI აანალიზებს სიმპტომებს და ეძებს OEM კოდებს...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="აღწერე პრობლემა (მაგ: ABS ტუმბო წრიპინებს)..."
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSend}
            disabled={!query.trim() || loading}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
