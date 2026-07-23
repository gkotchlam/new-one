import React, { useState, useEffect } from "react";
import { ShieldCheck, Lock, Clock, CheckCircle2, AlertTriangle, ArrowRight, Truck, FileText, RefreshCw, X } from "lucide-react";
import { PartRequest, Language } from "../types";

interface EscrowCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: PartRequest[];
  onConfirmPayout: (requestId: string) => void;
  onOpenDispute: (requestId: string, reason: string) => void;
  lang: Language;
}

export const EscrowCenterModal: React.FC<EscrowCenterModalProps> = ({
  isOpen,
  onClose,
  requests,
  onConfirmPayout,
  onOpenDispute,
  lang,
}) => {
  const [selectedDisputeReqId, setSelectedDisputeReqId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");

  const escrowRequests = requests.filter(
    (r) => r.paymentStatus === "escrow_paid" || r.paymentStatus === "partially_paid_50" || r.status === "inspecting" || r.status === "disputed"
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl text-emerald-300 border border-white/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-wide flex items-center gap-2">
                PARTNERI ESCROW ცენტრი
                <span className="px-2 py-0.5 text-xs bg-emerald-400/20 text-emerald-200 rounded-full border border-emerald-300/30">
                  PROTECTED
                </span>
              </h3>
              <p className="text-xs text-emerald-100">
                თანხის გაყინვა, 15-წუთიანი შემოწმების გარანტია და დავების მართვა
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

        {/* Info Banner */}
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-sm">
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            როგორ მუშაობს "შავი ხვრელების საწინააღმდეგო" ესქროუ?
          </div>
          <p className="opacity-90 leading-relaxed">
            1. თქვენი გადახდილი თანხა ინახება ნეიტრალურ ესქროუ ანგარიშზე. 2. კურიერი მოგიტანთ ნაწილს. 3. გაქვთ 15 წუთი ნაწილის დასათვალიერებლად. 4. თუ ნაწილი გამართულია, აჭერთ "დადასტურებას". თუ არა - ხსნით დავას და თანხა გიბრუნდებათ 100%-ით!
          </p>
        </div>

        {/* Requests List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {escrowRequests.length > 0 ? (
            escrowRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {req.car.brand} {req.car.model} ({req.car.year})
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {req.partName}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-bold text-xs rounded-lg flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      {req.paymentStatus === "partially_paid_50" ? "50% დეპოზიტი გაყინულია" : "თანხა გაყინულია ესქროუზე"}
                    </span>
                  </div>
                </div>

                {/* Progress Pipeline */}
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold py-2">
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    1. გადახდილია
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    2. კურიერი გზაშია
                  </div>
                  <div className={`p-2 rounded-lg border ${
                    req.status === "inspecting"
                      ? "bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-200 border-amber-300 animate-pulse"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600"
                  }`}>
                    3. 15-წთ შემოწმება
                  </div>
                  <div className={`p-2 rounded-lg border ${
                    req.status === "completed"
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200"
                      : req.status === "disputed"
                      ? "bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 border-rose-300"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600"
                  }`}>
                    4. გადარიცხვა
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-700">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>ტაიმერი: ავტომატური დადასტურება 15 წუთში</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => setSelectedDisputeReqId(req.id)}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl transition-colors border border-rose-200 dark:border-rose-800/60 flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      დავის გახსნა
                    </button>
                    <button
                      onClick={() => onConfirmPayout(req.id)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      ხარისხის დადასტურება
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400 space-y-2">
              <ShieldCheck className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm">ამჟამად აქტიური ესქროუ ტრანზაქციები არ გაქვთ.</p>
            </div>
          )}
        </div>
      </div>

      {/* Dispute Modal Overlay */}
      {selectedDisputeReqId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-md w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h4 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              დავის გახსნა (Escrow Dispute)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              მიუთითეთ რა პრობლემა აქვს ნაწილს (მაგ: გაბზარულია, არ ემთხვევა OEM კოდს, არ მუშაობს). ჩვენი ადმინისტრატორი შეაჩერებს გადარიცხვას და დაგიბრუნებთ თანხას.
            </p>
            <textarea
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="ჩაწერეთ მიზეზი დეტალურად..."
              rows={3}
              className="w-full p-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedDisputeReqId(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
              >
                გაუქმება
              </button>
              <button
                onClick={() => {
                  if (disputeReason.trim()) {
                    onOpenDispute(selectedDisputeReqId, disputeReason);
                    setSelectedDisputeReqId(null);
                    setDisputeReason("");
                  }
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md"
              >
                დავის გაგზავნა
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
