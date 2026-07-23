import React, { useState, useEffect } from "react";
import { MessageSquare, Phone, Send, ShieldCheck, Truck, Check, X, CreditCard, Lock, ArrowRight, Clock } from "lucide-react";
import { ChatMessage, DeliveryProvider, Language } from "../types";
import { deliveryProviders } from "../data/mockData";

interface DirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestId?: string;
  sellerName: string;
  sellerPhone?: string;
  itemTitle: string;
  initialPrice?: number;
  userRole: "driver" | "seller" | "agent" | "mechanic";
  onCompleteEscrowPayment?: (requestId: string, amountGEL: number, providerName: string) => void;
  lang: Language;
  persistedMessages?: ChatMessage[];          // როცა გადმოცემულია — ჩატი ინახება მოთხოვნაზე
  onSendPersisted?: (text: string) => void;
  maskContacts?: boolean;                     // ნომრები იმალება გარიგების დასრულებამდე
}

export const DirectChatModal: React.FC<DirectChatModalProps> = ({
  isOpen,
  onClose,
  requestId,
  sellerName,
  sellerPhone = "599 123 456",
  itemTitle,
  initialPrice = 350,
  userRole,
  onCompleteEscrowPayment,
  lang,
  persistedMessages,
  onSendPersisted,
  maskContacts = false,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-1",
      requestId: requestId || "req-1",
      senderRole: "seller",
      senderName: sellerName,
      text: `გამარჯობა! ნაწილი "${itemTitle}" ადგილზე მაქვს იდეალურ მდგომარეობაში.`,
      createdAt: new Date(Date.now() - 600000).toISOString(),
    },
    {
      id: "m-2",
      requestId: requestId || "req-1",
      senderRole: "seller",
      senderName: sellerName,
      text: `შეგიძლიათ ჩამოხვიდეთ ადგილზე სანახავად ან გამოგიგზავნით Wolt / Glovo კურიერით უსაფრთხო ესქროუ გადახდით.`,
      createdAt: new Date(Date.now() - 300000).toISOString(),
      inChatOffer: {
        partName: itemTitle,
        priceGEL: initialPrice,
        deliveryFee: 10,
        deliveryProvider: "Wolt Express (30 წუთი)",
        totalGEL: initialPrice + 10,
        status: "pending",
      },
    },
  ]);

  const [textInput, setTextInput] = useState("");
  const [showInChatOfferBuilder, setShowInChatOfferBuilder] = useState(false);
  const [builderPrice, setBuilderPrice] = useState(initialPrice);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryProvider>(deliveryProviders[0]);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [activeCheckoutOffer, setActiveCheckoutOffer] = useState<{ priceGEL: number; deliveryFee: number; totalGEL: number; provider: string } | null>(null);

  useEffect(() => {
    if (persistedMessages) setMessages(prev => {
      // შენახული ისტორია + საწყისი მისალმება, თუ ისტორია ცარიელია
      return persistedMessages.length > 0 ? persistedMessages : prev;
    });
  }, [persistedMessages]);

  const maskText = (t: string) =>
    maskContacts ? t.replace(/(\+?995[\s-]?)?5\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}|\b\d{9}\b/g, "•••-••-••") : t;

  const [cardNumber, setCardNumber] = useState("4000 1234 5678 9010");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = () => {
    if (!textInput.trim()) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      requestId: requestId || "req-1",
      senderRole: userRole,
      senderName: userRole === "driver" ? "მძღოლი" : sellerName,
      text: textInput,
      createdAt: new Date().toISOString(),
    };
    if (onSendPersisted) onSendPersisted(textInput);
    else setMessages((prev) => [...prev, newMsg]);
    setTextInput("");
  };

  const handleSendInChatOffer = () => {
    const offerMsg: ChatMessage = {
      id: `msg-off-${Date.now()}`,
      requestId: requestId || "req-1",
      senderRole: "seller",
      senderName: sellerName,
      text: `ახალი ოფიციალური შეთავაზება: ${itemTitle}`,
      createdAt: new Date().toISOString(),
      inChatOffer: {
        partName: itemTitle,
        priceGEL: Number(builderPrice),
        deliveryFee: selectedDelivery.fee,
        deliveryProvider: `${selectedDelivery.name} (${selectedDelivery.eta})`,
        totalGEL: Number(builderPrice) + selectedDelivery.fee,
        status: "pending",
      },
    };
    setMessages((prev) => [...prev, offerMsg]);
    setShowInChatOfferBuilder(false);
  };

  const handlePayEscrow = (offer: { priceGEL: number; deliveryFee: number; totalGEL: number; provider: string }) => {
    setActiveCheckoutOffer(offer);
    setShowCheckoutModal(true);
  };

  const processPayment = () => {
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      setPaymentDone(true);

      // Update offer status in chat
      setMessages((prev) =>
        prev.map((m) =>
          m.inChatOffer ? { ...m, inChatOffer: { ...m.inChatOffer, status: "accepted" } } : m
        )
      );

      if (activeCheckoutOffer && requestId) {
        onCompleteEscrowPayment(requestId, activeCheckoutOffer.totalGEL, activeCheckoutOffer.provider);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                {sellerName}
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> VERIFIED SELLER
                </span>
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Phone className="w-3 h-3 text-emerald-400" />
                ტელეფონი: <strong className="text-slate-200">{maskContacts ? "•••-••-•• 🔒" : sellerPhone}</strong>
                {maskContacts && <span className="ml-1 text-[10px] text-amber-400">იხსნება გარიგების დასრულებისას</span>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Part Context Banner */}
        <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
          <span className="font-medium truncate">ნაწილი: <strong>{itemTitle}</strong></span>
          {userRole === "seller" && (
            <button
              onClick={() => setShowInChatOfferBuilder(true)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shrink-0"
            >
              + შეთავაზების გაგზავნა
            </button>
          )}
        </div>

        {/* Chat Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.senderRole === userRole ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-sm ${
                  msg.senderRole === userRole
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-none"
                }`}
              >
                <div className="text-[11px] opacity-75 font-semibold mb-1">
                  {msg.senderName}
                </div>
                <div>{maskText(msg.text)}</div>

                {/* In-Chat Payment Card */}
                {msg.inChatOffer && (
                  <div className="mt-3 p-3 bg-slate-900 text-white rounded-xl border border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-400">
                      <span>ოფიციალური ინვოისი / შეთავაზება</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Escrow
                      </span>
                    </div>
                    <div className="text-xs space-y-1 text-slate-300">
                      <div className="flex justify-between">
                        <span>ნაწილის ფასი:</span>
                        <span className="font-bold text-white">{msg.inChatOffer.priceGEL} GEL</span>
                      </div>
                      <div className="flex justify-between">
                        <span>მიწოდება ({msg.inChatOffer.deliveryProvider}):</span>
                        <span className="font-bold text-white">{msg.inChatOffer.deliveryFee} GEL</span>
                      </div>
                      <div className="border-t border-slate-800 pt-1 flex justify-between font-extrabold text-sm text-blue-400">
                        <span>სულ გადასახდელი:</span>
                        <span>{msg.inChatOffer.totalGEL} GEL</span>
                      </div>
                    </div>

                    {msg.inChatOffer.status === "accepted" ? (
                      <div className="p-2 bg-emerald-900/60 border border-emerald-500/40 rounded-lg text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-400" />
                        გადახდილია! თანხა გაყინულია ესქროუზე
                      </div>
                    ) : userRole === "driver" ? (
                      <button
                        onClick={() =>
                          handlePayEscrow({
                            priceGEL: msg.inChatOffer!.priceGEL,
                            deliveryFee: msg.inChatOffer!.deliveryFee,
                            totalGEL: msg.inChatOffer!.totalGEL,
                            provider: msg.inChatOffer!.deliveryProvider,
                          })
                        }
                        className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <CreditCard className="w-4 h-4" />
                        ყიდვა ესქროუ გარანტიით ({msg.inChatOffer.totalGEL} GEL)
                      </button>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic text-center">
                        მყიდველის გადახდის მოლოდინში...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="მოწერე შეტყობინება..."
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendMessage}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Seller Offer Builder Modal Overlay */}
      {showInChatOfferBuilder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-md w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h4 className="font-bold text-slate-900 dark:text-white text-base">
              ინ-ჩათ შეთავაზების მომზადება
            </h4>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                ნაწილის ფასი (GEL):
              </label>
              <input
                type="number"
                value={builderPrice}
                onChange={(e) => setBuilderPrice(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                მიწოდების სერვისი:
              </label>
              <div className="mt-1 space-y-1.5 max-h-36 overflow-y-auto">
                {deliveryProviders.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedDelivery(p)}
                    className={`w-full p-2.5 rounded-xl text-left text-xs flex items-center justify-between border transition-all ${
                      selectedDelivery.id === p.id
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div>
                      <div>{p.name}</div>
                      <div className="text-[10px] opacity-70">ETA: {p.eta}</div>
                    </div>
                    <span className="font-bold">{p.fee} GEL</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setShowInChatOfferBuilder(false)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
              >
                გაუქმება
              </button>
              <button
                onClick={handleSendInChatOffer}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                გაგზავნა ინ-ჩათში
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Escrow Checkout Overlay */}
      {showCheckoutModal && activeCheckoutOffer && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-md w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h4 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                ესქროუ უსაფრთხო გადახდა
              </h4>
              <button onClick={() => setShowCheckoutModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {paymentDone ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h5 className="font-bold text-slate-900 dark:text-white text-lg">
                  თანხა წარმატებით გაიყინა!
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  კურიერი ({activeCheckoutOffer.provider}) უკვე მიემართება გამყიდველთან. ნაწილის მიღების შემდეგ გექნებათ 15 წუთი შემოწმებისთვის!
                </p>
                <button
                  onClick={() => {
                    setShowCheckoutModal(false);
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs shadow-md"
                >
                  გაგება
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>ნაწილი:</span>
                    <span className="font-bold">{activeCheckoutOffer.priceGEL} GEL</span>
                  </div>
                  <div className="flex justify-between">
                    <span>მიწოდება ({activeCheckoutOffer.provider}):</span>
                    <span className="font-bold">{activeCheckoutOffer.deliveryFee} GEL</span>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-1 flex justify-between font-extrabold text-sm text-blue-600 dark:text-blue-400">
                    <span>სულ:</span>
                    <span>{activeCheckoutOffer.totalGEL} GEL</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    ბარათის ნომერი (სიმულაცია TBC/BOG / Apple Pay)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono text-slate-900 dark:text-white"
                  />
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs space-y-1 border border-emerald-200 dark:border-emerald-800">
                  <div className="font-bold flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    როგორ გიცავთ ესქროუ?
                  </div>
                  <p className="opacity-90 leading-relaxed text-[11px]">
                    თანხა გამყიდველს არ გადაეცემა, სანამ კურიერი არ მოგიტანთ ნაწილს და თქვენ არ დაადასტურებთ მის გამართულობას!
                  </p>
                </div>

                <button
                  onClick={processPayment}
                  disabled={isPaying}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isPaying ? (
                    <span>მიმდინარეობს ტრანზაქცია...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      გადახდა {activeCheckoutOffer.totalGEL} GEL
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
