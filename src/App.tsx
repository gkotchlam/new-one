import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import {
  Language, PartRequest, Offer, ImportCalculation, SellerSubscription, PromoCode,
  PaymentLink, MechanicProfile, AdminUser, CoinWallet, CoinTransaction, TrustedSupplier, ChatMessage, Dispute,
} from "./types";
import { Navbar } from "./components/Navbar";
import { DriverDashboard } from "./components/DriverDashboard";
import { SellerDashboard } from "./components/SellerDashboard";
const AgentDashboard = lazy(() => import("./components/AgentDashboard").then(m => ({ default: m.AgentDashboard })));
const MechanicDashboard = lazy(() => import("./components/MechanicDashboard").then(m => ({ default: m.MechanicDashboard })));
const AdminPanel = lazy(() => import("./components/AdminPanel").then(m => ({ default: m.AdminPanel })));
const MarketplaceHub = lazy(() => import("./components/MarketplaceHub").then(m => ({ default: m.MarketplaceHub })));
import { AIMechanicModal } from "./components/AIMechanicModal";
import { DirectChatModal } from "./components/DirectChatModal";
import { EscrowCenterModal } from "./components/EscrowCenterModal";
import { AdminConciergePanel } from "./components/AdminConciergePanel";
import { SellerSubscriptionModal } from "./components/SellerSubscriptionModal";
import { PartCoinWalletModal, PaymentLinksPanel, DisputeModal } from "./components/DriverExtras";
import { translations } from "./data/translations";
import {
  initialRequests, mockCatalogItems, mockPromoCodes,
  initialMechanic, initialAdminUsers, initialCoinWallet, supplierDirectory,
} from "./data/mockData";
import {
  PlatformConfig, defaultConfig, wholesaleFromRetail, retailFromWholesale, coinsForPurchase,
} from "./data/economy";
import { motion, AnimatePresence } from "motion/react";

export type AppRole = "driver" | "seller" | "mechanic" | "agent" | "admin";

// ერთიანი ეკოსისტემის მდგომარეობა (localStorage-ში)
interface EcoState {
  config: PlatformConfig;
  wallet: CoinWallet;
  paymentLinks: PaymentLink[];
  mechanic: MechanicProfile;
  users: AdminUser[];
}

const ECO_KEY = "partner_ecosystem_v2";
const REQ_KEY = "partner_requests_v2";

const loadEco = (): EcoState => {
  try {
    const raw = localStorage.getItem(ECO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const merged = { ...defaultEco(), ...parsed, config: { ...defaultConfig, ...parsed.config } };
      // მიგრაცია: ძველ შენახულ პროფილს სანდო დაშლილების სია არ ჰქონდა
      merged.mechanic = {
        ...initialMechanic,
        ...merged.mechanic,
        trustedSuppliers: merged.mechanic?.trustedSuppliers ?? initialMechanic.trustedSuppliers,
      };
      // PartCoin-ის ვადა: ხანგრძლივი უმოქმედობის შემდეგ ბალანსი იწვება
      const months = merged.config.coinExpiryMonths ?? 12;
      const last = merged.wallet?.lastActivityAt ? new Date(merged.wallet.lastActivityAt).getTime() : Date.now();
      if (merged.wallet && merged.wallet.balance > 0 && Date.now() - last > months * 30 * 86400000) {
        merged.wallet = {
          ...merged.wallet,
          balance: 0,
          history: [...merged.wallet.history, { id: `ct-exp-${Date.now()}`, type: "spend", amount: -merged.wallet.balance, note: `ქოინებს ვადა გაუვიდა (${months} თვე უმოქმედობა)`, createdAt: new Date().toISOString() }],
        };
      }
      return merged;
    }
  } catch {}
  return defaultEco();
};
const defaultEco = (): EcoState => ({
  config: defaultConfig,
  wallet: initialCoinWallet,
  paymentLinks: [],
  mechanic: initialMechanic,
  users: initialAdminUsers,
});

const shortId = () => "PL-" + Math.random().toString(36).slice(2, 6).toUpperCase();

export default function App() {
  const [lang, setLang] = useState<Language>("ka");
  const [currentRole, setRole] = useState<AppRole>("driver");
  const [activeView, setActiveView] = useState<"dashboard" | "marketplace">("dashboard");
  const [requests, setRequests] = useState<PartRequest[]>([]);
  const [eco, setEco] = useState<EcoState>(loadEco);

  // Modals
  const [isAIMechanicOpen, setIsAIMechanicOpen] = useState(false);
  const [isEscrowCenterOpen, setIsEscrowCenterOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);

  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [chatConfig, setChatConfig] = useState<{ isOpen: boolean; sellerName: string; itemTitle: string; price: number; requestId?: string; role?: "driver" | "seller" | "mechanic" }>({ isOpen: false, sellerName: "", itemTitle: "", price: 0 });

  const [sellerSubscription, setSellerSubscription] = useState<SellerSubscription>({
    active: true,
    planName: "Pro · 79 GEL",
    totalBidsSent: 42,
    totalSalesGEL: 8140,
  });
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(mockPromoCodes);

  // ── ჩატვირთვა / შენახვა ────────────────────────────────────
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REQ_KEY);
      setRequests(saved ? JSON.parse(saved) : initialRequests);
    } catch { setRequests(initialRequests); }
  }, []);
  useEffect(() => {
    if (requests.length) localStorage.setItem(REQ_KEY, JSON.stringify(requests));
  }, [requests]);
  useEffect(() => { localStorage.setItem(ECO_KEY, JSON.stringify(eco)); }, [eco]);

  const t = (key: string): string => translations[lang]?.[key] ?? key;
  const cfg = eco.config;

  // ── PartCoin დამხმარეები ───────────────────────────────────
  const coinTx = (type: CoinTransaction["type"], amount: number, note: string): CoinTransaction => ({
    id: `ct-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    type, amount, note, createdAt: new Date().toISOString(),
  });
  const earnCoins = (paidGEL: number, note: string) => {
    const amount = Math.min(coinsForPurchase(paidGEL, cfg), cfg.coinMaxPerOrderGEL);
    setEco(p => ({ ...p, wallet: { ...p.wallet, balance: p.wallet.balance + amount, lastActivityAt: new Date().toISOString(), history: [...p.wallet.history, coinTx("earn_purchase", amount, note)] } }));
    return amount;
  };
  const spendCoins = (amount: number, note: string) => {
    if (amount <= 0) return;
    setEco(p => ({
      ...p,
      wallet: {
        ...p.wallet,
        balance: p.wallet.balance - amount,
        lastActivityAt: new Date().toISOString(),
        applyAtCheckout: false, // გამოყენების შემდეგ ჩამრთველი ითიშება
        history: [...p.wallet.history, coinTx("spend", -amount, note)],
      },
    }));
  };

  // ── ჩატი: შეტყობინება ინახება მოთხოვნაზე ──────────────────
  const handleSendChat = (requestId: string, senderRole: ChatMessage["senderRole"], senderName: string, text: string) => {
    const msg: ChatMessage = { id: `cm-${Date.now()}`, requestId, senderRole, senderName, text, createdAt: new Date().toISOString() };
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, chat: [...(r.chat ?? []), msg] } : r));
  };

  // ── დავა: მძღოლი ხსნის პრობლემას მტკიცებულებით ────────────
  const handleOpenDispute = (requestId: string, reason: string, evidencePhotos: string[]) => {
    const d: Dispute = {
      id: `disp-${Date.now()}`, requestId, openedBy: "driver", reason, driverNote: reason,
      evidencePhotos, status: "open", createdAt: new Date().toISOString(),
    };
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, dispute: d, paymentStatus: "disputed" as const } : r));
  };

  // ── 1. მძღოლის მოთხოვნა ────────────────────────────────────
  const handleSubmitRequest = (newReq: Partial<PartRequest>) => {
    const newRequest: PartRequest = {
      id: `req-${Date.now()}`,
      userId: "driver-user",
      car: newReq.car || { brand: "", model: "", year: "" },
      partName: newReq.partName || "",
      oemCode: newReq.oemCode,
      category: newReq.category || "",
      conditionPreference: newReq.conditionPreference || "any",
      urgency: newReq.urgency || "normal",
      description: newReq.description || "",
      image: newReq.image,
      searchType: newReq.searchType || "local",
      status: "pending",
      createdAt: new Date().toISOString(),
      offers: [],
      paymentStatus: "unpaid",
    };
    setRequests(prev => [newRequest, ...prev]);

    if (newRequest.searchType === "local") {
      setTimeout(() => {
        const simulatedOffer: Offer = {
          id: `off-sim-${Date.now()}`,
          requestId: newRequest.id,
          sellerName: `ავტო ნაწილები ელიავა (${newRequest.car.brand} სპეციალისტი)`,
          sellerRating: 4.8,
          sellerPhone: "599 99 88 77",
          sellerLocation: "ელიავა, ბოქსი N10",
          price: Math.floor(Math.random() * 200) + 150,
          deliveryDays: 1,
          condition: "used",
          deliveryType: "delivery",
          deliveryFee: cfg.courierCityFeeGEL,
          message: "მაქვს იდეალური მეორადი ორიგინალი, მოხსნილია უპრობლემო მანქანიდან. კურიერი მოგიტანთ 40 წუთში!",
          createdAt: new Date().toISOString(),
        };
        setRequests(prev => prev.map(r => r.id === newRequest.id
          ? { ...r, offers: [...r.offers, simulatedOffer], status: "offered" } : r));
      }, 3000);
    }
  };

  // ── 2. გამყიდველის შეთავაზება ──────────────────────────────
  const handleAddOffer = (requestId: string, offerDetails: Partial<Offer>) => {
    setRequests(prev => prev.map(req => req.id === requestId
      ? {
          ...req,
          status: "offered" as const,
          offers: [...req.offers, {
            id: `off-${Date.now()}`,
            requestId,
            sellerName: offerDetails.sellerName || "ავტონაწილები",
            sellerRating: offerDetails.sellerRating || 4.5,
            sellerPhone: offerDetails.sellerPhone || "",
            sellerLocation: offerDetails.sellerLocation || "",
            wholesalePrice: offerDetails.wholesalePrice,
            price: offerDetails.price || 0,
            deliveryDays: offerDetails.deliveryDays || 1,
            condition: offerDetails.condition || "used",
            deliveryType: offerDetails.deliveryType || "delivery",
            deliveryFee: offerDetails.deliveryFee || 0,
            message: offerDetails.message || "",
            createdAt: new Date().toISOString(),
          }],
        }
      : req));
  };

  // ── 3. მძღოლი ირჩევს შეთავაზებას (ესქროუ + PartCoin) ───────
  const handleSelectOffer = (requestId: string, offerId: string, deliveryAddress: string) => {
    const req = requests.find(r => r.id === requestId);
    const offer = req?.offers.find(o => o.id === offerId);
    const total = (offer?.price ?? req?.importCalculation?.totalGEL ?? 0) + (offer?.deliveryFee ?? 0);
    const coinsUsed = eco.wallet.applyAtCheckout ? Math.min(eco.wallet.balance, total) : 0;
    if (coinsUsed > 0) spendCoins(coinsUsed, `გამოყენებულია გადახდაზე: ${req?.partName ?? ""}`);

    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, selectedOfferId: offerId, deliveryAddress, coinsUsedGEL: coinsUsed, paymentStatus: "escrow_paid" as const, status: "accepted" as const }
      : r));
    setTimeout(() => {
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: "delivering" as const } : r));
    }, 3000);
  };

  // ── 4. მიღების დადასტურება → ესქროუს გახსნა + ქოინები ──────
  const handleConfirmReceipt = (requestId: string) => {
    const req = requests.find(r => r.id === requestId);
    const offer = req?.offers.find(o => o.id === req?.selectedOfferId);
    const paid = Math.max(0, (offer?.price ?? req?.importCalculation?.totalGEL ?? 0) - (req?.coinsUsedGEL ?? 0));

    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: "completed" as const, paymentStatus: "completed" as const } : r));

    if (paid > 0 && req) {
      const earned = earnCoins(paid, `შესყიდვა: ${req.partName}`);
      alert(`${t("payoutReleased")}\n\n🪙 +${earned} PartCoin დაგერიცხა!`);
    } else {
      alert(t("payoutReleased"));
    }
  };

  // ── 5-6. კონსიერჟი: იმპორტი / თრექინგი ─────────────────────
  const handleCalculateImport = (requestId: string, calculation: ImportCalculation) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, importCalculation: calculation, status: "shipping_calculated" as const } : r));
  };
  const handleUpdateTracking = (requestId: string, trackingNumber: string) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, trackingNumber, status: "delivering" as const } : r));
  };

  // ── 7. გამყიდველის გამოწერა ────────────────────────────────
  const handleActivateSubscription = (codeUsed?: string) => {
    setSellerSubscription(prev => ({ ...prev, active: true, expiryDate: new Date(Date.now() + 30 * 86400000).toISOString() }));
    if (codeUsed) setPromoCodes(prev => prev.map(p => p.code === codeUsed ? { ...p, quotaRemaining: p.quotaRemaining - 1 } : p));
  };

  // ── 8. ხელოსნის შეკვეთა (საბითუმო არხი) ────────────────────
  const handleMechanicOrder = (order: { brand: string; model: string; year: string; vin?: string; clientLabel: string; partName: string; category: string; urgent: boolean; directSupplierId?: string; directSupplierName?: string }) => {
    const direct = order.directSupplierId
      ? eco.mechanic.trustedSuppliers.find(s => s.id === order.directSupplierId)
      : undefined;
    const req: PartRequest = {
      id: `req-m-${Date.now()}`,
      userId: eco.mechanic.id,
      channel: "mechanic",
      mechanicId: eco.mechanic.id,
      mechanicName: eco.mechanic.name,
      clientLabel: order.clientLabel,
      directSupplierId: direct?.id,
      directSupplierName: direct?.name,
      car: { brand: order.brand, model: order.model, year: order.year },
      vin: order.vin || undefined,
      partName: order.partName,
      category: order.category,
      conditionPreference: "any",
      urgency: order.urgent ? "urgent_express" : "normal",
      description: direct
        ? `პირდაპირი საბითუმო შეკვეთა სანდო პარტნიორთან (${direct.name}). სახელოსნო: ${eco.mechanic.garageName}. კლიენტი: ${order.clientLabel}.`
        : `საბითუმო შეკვეთა სახელოსნოდან: ${eco.mechanic.garageName}. კლიენტი: ${order.clientLabel}.`,
      searchType: "local",
      status: "pending",
      createdAt: new Date().toISOString(),
      offers: [],
      paymentStatus: "unpaid",
    };
    setRequests(prev => [req, ...prev]);

    // სიმულაცია: პასუხობენ დაშლილები საბითუმო ფასით
    const simulate = (delay: number, seller: { name: string; rating: number; loc: string; msg?: string }, base: number) =>
      setTimeout(() => {
        const wholesale = base;
        setRequests(prev => prev.map(r => r.id === req.id
          ? {
              ...r,
              status: "offered" as const,
              offers: [...r.offers, {
                id: `off-w-${Date.now()}-${delay}`,
                requestId: req.id,
                sellerName: seller.name,
                sellerRating: seller.rating,
                sellerPhone: "595 000 000",
                sellerLocation: seller.loc,
                wholesalePrice: wholesale,
                price: retailFromWholesale(wholesale, cfg),
                deliveryDays: 1,
                condition: "used" as const,
                deliveryType: "delivery" as const,
                deliveryFee: cfg.courierCityFeeGEL,
                message: seller.msg ?? "საბითუმო ფასი სახელოსნოსთვის — მუდმივ პარტნიორობაზე ვართ ღია.",
                createdAt: new Date().toISOString(),
              }],
            }
          : r));
      }, delay);
    const base = Math.floor(Math.random() * 180) + 160;
    if (direct) {
      // პირდაპირი არხი: სანდო პარტნიორი პასუხობს სწრაფად და უკეთესი ფასით
      simulate(1500, {
        name: direct.name, rating: direct.rating, loc: direct.location,
        msg: `მუდმივი პარტნიორისთვის — პრიორიტეტული ფასი. ${direct.dealsTogether} გარიგება გვაქვს ერთად. 🤝`,
      }, Math.round(base * 0.92));
    } else {
      simulate(2500, { name: "ავტო ნაწილები ელიავა (დათო)", rating: 4.9, loc: "ელიავა, ბოქსი N10" }, base);
      simulate(4200, { name: "Universal Parts გლდანი", rating: 4.7, loc: "გლდანის დაშლილები" }, Math.round(base * 0.94));
    }
  };

  // ── სანდო დაშლილების მართვა ──
  const handleAddTrustedSupplier = (s: TrustedSupplier) => {
    setEco(prev => prev.mechanic.trustedSuppliers.some(x => x.id === s.id) ? prev : ({
      ...prev,
      mechanic: {
        ...prev.mechanic,
        trustedSuppliers: [...prev.mechanic.trustedSuppliers, { ...s, addedAt: new Date().toISOString() }],
      },
    }));
  };
  const handleRemoveTrustedSupplier = (id: string) => {
    setEco(prev => ({
      ...prev,
      mechanic: { ...prev.mechanic, trustedSuppliers: prev.mechanic.trustedSuppliers.filter(s => s.id !== id) },
    }));
  };

  // ── 9. ხელოსანი ირჩევს საბითუმო შეთავაზებას → გადახდის ლინკი ──
  const handleAcceptWholesaleOffer = (requestId: string, offerId: string) => {
    const req = requests.find(r => r.id === requestId);
    const offer = req?.offers.find(o => o.id === offerId);
    if (!req || !offer) return;
    const wholesale = offer.wholesalePrice ?? wholesaleFromRetail(offer.price, cfg);
    const retail = offer.wholesalePrice ? retailFromWholesale(offer.wholesalePrice, cfg) : offer.price;

    const link: PaymentLink = {
      id: shortId(),
      requestId, offerId,
      mechanicId: eco.mechanic.id,
      mechanicName: eco.mechanic.name,
      garageName: eco.mechanic.garageName,
      partName: req.partName,
      carLabel: `${req.car.brand} ${req.car.model} · ${req.clientLabel ?? ""}`,
      retailGEL: retail,
      wholesaleGEL: wholesale,
      spreadGEL: retail - wholesale,
      deliveryFee: offer.deliveryFee,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setEco(p => ({ ...p, paymentLinks: [link, ...p.paymentLinks] }));
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, selectedOfferId: offerId, status: "accepted" as const } : r));
  };

  // ── 10. მძღოლი იხდის ხელოსნის ლინკს ────────────────────────
  const handlePayLink = (linkId: string) => {
    const link = eco.paymentLinks.find(l => l.id === linkId);
    if (!link) return;
    const total = link.retailGEL + link.deliveryFee;
    const coinsUsed = eco.wallet.applyAtCheckout ? Math.min(eco.wallet.balance, total) : 0;
    if (coinsUsed > 0) spendCoins(coinsUsed, `ხელოსნის ინვოისი ${link.id}: ${link.partName}`);

    setEco(p => ({ ...p, paymentLinks: p.paymentLinks.map(l => l.id === linkId ? { ...l, status: "paid" as const, coinsUsedGEL: coinsUsed } : l) }));
    setRequests(prev => prev.map(r => r.id === link.requestId
      ? { ...r, paymentStatus: "escrow_paid" as const, status: "ordered" as const, coinsUsedGEL: coinsUsed } : r));

    // კურიერი ნაწილს პირდაპირ სახელოსნოში იტანს
    setTimeout(() => {
      setEco(p => ({ ...p, paymentLinks: p.paymentLinks.map(l => l.id === linkId ? { ...l, status: "delivered" as const } : l) }));
      setRequests(prev => prev.map(r => r.id === link.requestId ? { ...r, status: "delivered" as const } : r));
    }, 4000);
  };

  // ── 11. ხელოსანი ადასტურებს მონტაჟს → ჯაჭვის დახურვა ───────
  const handleConfirmInstalled = (linkId: string) => {
    const link = eco.paymentLinks.find(l => l.id === linkId);
    if (!link) return;

    setEco(p => {
      const completedOrders = p.mechanic.completedOrders + 1;
      const unlocked = completedOrders >= p.config.mechanicPayoutUnlockOrders;
      // თუ ეს გარიგება სანდო დაშლილთან იყო — მრიცხველი იზრდება
      const req = requests.find(r => r.id === link.requestId);
      const offer = req?.offers.find(o => o.id === link.offerId);
      const trustedSuppliers = p.mechanic.trustedSuppliers.map(s =>
        (req?.directSupplierId === s.id || (offer && offer.sellerName === s.name))
          ? { ...s, dealsTogether: s.dealsTogether + 1 } : s
      );
      const newEarning = {
        id: `me-${Date.now()}`,
        linkId,
        partName: link.partName,
        amountGEL: link.spreadGEL,
        status: (unlocked ? "available" : "pending") as "available" | "pending",
        createdAt: new Date().toISOString(),
      };
      // ბარიერის გადალახვისას ყველა დაბლოკილი თანხა იხსნება
      const earnings = [...p.mechanic.earnings.map(e =>
        unlocked && e.status === "pending" ? { ...e, status: "available" as const } : e
      ), newEarning];

      return {
        ...p,
        paymentLinks: p.paymentLinks.map(l => l.id === linkId ? { ...l, status: "installed" as const } : l),
        mechanic: { ...p.mechanic, completedOrders, earnings, trustedSuppliers },
      };
    });

    setRequests(prev => prev.map(r => r.id === link.requestId
      ? { ...r, status: "completed" as const, paymentStatus: "completed" as const } : r));

    // მძღოლს (კლიენტს) ერიცხება ქოინები გადახდილი თანხიდან
    const paid = Math.max(0, link.retailGEL + link.deliveryFee - (link.coinsUsedGEL ?? 0));
    if (paid > 0) earnCoins(paid, `ხელოსანთან მონტაჟი: ${link.partName}`);
  };

  const handleRequestPayout = () => setEco(p => ({ ...p, mechanic: { ...p.mechanic, payoutRequested: true } }));

  // ── ადმინის ბერკეტები ──────────────────────────────────────
  const handleApprovePayout = (_mechanicId: string) =>
    setEco(p => ({
      ...p,
      mechanic: {
        ...p.mechanic,
        payoutRequested: false,
        earnings: p.mechanic.earnings.map(e => e.status === "available" ? { ...e, status: "paid_out" as const } : e),
      },
    }));

  const handleToggleUserFlag = (userId: string, flag: "verified" | "blocked") =>
    setEco(p => ({ ...p, users: p.users.map(u => u.id === userId ? { ...u, [flag]: !u[flag] } : u) }));

  const handleGrantCoins = (amount: number, note: string) => {
    if (amount <= 0) return;
    setEco(p => ({ ...p, wallet: { ...p.wallet, balance: p.wallet.balance + amount, lastActivityAt: new Date().toISOString(), history: [...p.wallet.history, coinTx("earn_bonus", amount, `🎁 ${note}`)] } }));
  };

  const handleResolveEscrow = (requestId: string, action: "release" | "refund") => {
    setRequests(prev => prev.map(r => r.id === requestId && r.dispute
      ? { ...r, dispute: { ...r.dispute, status: action === "refund" ? "resolved_refund" as const : "resolved_release" as const, resolvedAt: new Date().toISOString() } } : r));
    if (action === "release") { handleConfirmReceipt(requestId); return; }
    setRequests(prev => prev.map(r => r.id === requestId
      ? { ...r, status: "completed" as const, paymentStatus: "refunded" as const } : r));
  };

  const myMechanicRequests = useMemo(
    () => requests.filter(r => r.channel === "mechanic" && r.mechanicId === eco.mechanic.id),
    [requests, eco.mechanic.id]
  );
  const myPaymentLinks = useMemo(
    () => eco.paymentLinks.filter(l => l.mechanicId === eco.mechanic.id),
    [eco.paymentLinks, eco.mechanic.id]
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-100 transition-colors">
      <Navbar
        currentRole={currentRole}
        setRole={setRole}
        activeView={activeView}
        setActiveView={setActiveView}
        lang={lang}
        setLang={setLang}
        onOpenAIMechanic={() => setIsAIMechanicOpen(true)}
        onOpenEscrowCenter={() => setIsEscrowCenterOpen(true)}
        coinBalance={eco.wallet.balance}
        onOpenWallet={() => setIsWalletOpen(true)}
        t={t}
      />

      <main className="pb-16">
        <Suspense fallback={
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }>
        {activeView === "marketplace" ? (
          <MarketplaceHub
            catalogItems={mockCatalogItems}
            onStartChatWithSeller={(sellerName, itemTitle, price) =>
              setChatConfig({ isOpen: true, sellerName, itemTitle, price })}
            onRequestImport={() => { setActiveView("dashboard"); setRole("driver"); }}
            lang={lang}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRole}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {currentRole === "driver" && (
                <>
                  <PaymentLinksPanel links={eco.paymentLinks} wallet={eco.wallet} onPayLink={handlePayLink} />
                  <DriverDashboard
                    requests={requests.filter(r => r.channel !== "mechanic")}
                    onSubmitRequest={handleSubmitRequest}
                    onSelectOffer={handleSelectOffer}
                    onConfirmReceipt={handleConfirmReceipt}
                    onStartChatWithSeller={(sellerName, itemTitle, price, requestId) =>
                      setChatConfig({ isOpen: true, sellerName, itemTitle, price, requestId, role: "driver" })}
                    onOpenAIMechanic={() => setIsAIMechanicOpen(true)}
                    onOpenDispute={(id) => setDisputeFor(id)}
                    t={t}
                  />
                </>
              )}

              {currentRole === "seller" && (
                <SellerDashboard
                  requests={requests}
                  onAddOffer={handleAddOffer}
                  onOpenChat={(requestId, counterpartLabel) =>
                    setChatConfig({ isOpen: true, sellerName: "ავტონაწილები ელიავა", itemTitle: counterpartLabel, price: 0, requestId, role: "seller" })}
                  onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
                  config={cfg}
                  t={t}
                />
              )}

              {currentRole === "mechanic" && (
                <MechanicDashboard
                  requests={myMechanicRequests}
                  paymentLinks={myPaymentLinks}
                  profile={eco.mechanic}
                  config={cfg}
                  onSubmitOrder={handleMechanicOrder}
                  onOpenChat={(requestId, counterpartLabel) =>
                    setChatConfig({ isOpen: true, sellerName: counterpartLabel, itemTitle: requests.find(r => r.id === requestId)?.partName ?? "", price: 0, requestId, role: "mechanic" })}
                  supplierDirectory={supplierDirectory}
                  onAddTrustedSupplier={handleAddTrustedSupplier}
                  onRemoveTrustedSupplier={handleRemoveTrustedSupplier}
                  onAcceptWholesaleOffer={handleAcceptWholesaleOffer}
                  onConfirmInstalled={handleConfirmInstalled}
                  onRequestPayout={handleRequestPayout}
                  t={t}
                />
              )}

              {currentRole === "agent" && (
                <div className="space-y-8">
                  <AgentDashboard
                    requests={requests}
                    onCalculateImport={handleCalculateImport}
                    onUpdateTracking={handleUpdateTracking}
                    t={t}
                  />
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <AdminConciergePanel
                      requests={requests}
                      promoCodes={promoCodes}
                      onCalculateImport={handleCalculateImport}
                      onUpdateTracking={handleUpdateTracking}
                      onAddPromoCode={(code) => setPromoCodes([code, ...promoCodes])}
                      lang={lang}
                    />
                  </div>
                </div>
              )}

              {currentRole === "admin" && (
                <AdminPanel
                  requests={requests}
                  paymentLinks={eco.paymentLinks}
                  mechanics={[eco.mechanic]}
                  users={eco.users}
                  promoCodes={promoCodes}
                  config={cfg}
                  driverWallet={eco.wallet}
                  onUpdateConfig={(c) => setEco(p => ({ ...p, config: c }))}
                  onToggleUserFlag={handleToggleUserFlag}
                  onApprovePayout={handleApprovePayout}
                  onAddPromoCode={(code) => setPromoCodes([code, ...promoCodes])}
                  onTogglePromo={(code) => setPromoCodes(prev => prev.map(p => p.code === code ? { ...p, active: !p.active } : p))}
                  onGrantCoins={handleGrantCoins}
                  onResolveEscrow={handleResolveEscrow}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
        </Suspense>
      </main>

      <AIMechanicModal
        isOpen={isAIMechanicOpen}
        onClose={() => setIsAIMechanicOpen(false)}
        onSelectPartForRequest={() => { setIsAIMechanicOpen(false); setActiveView("dashboard"); setRole("driver"); }}
        onAutoFillRequest={() => { setIsAIMechanicOpen(false); setActiveView("dashboard"); setRole("driver"); }}
        lang={lang}
      />

      <DisputeModal
        isOpen={!!disputeFor}
        partName={requests.find(r => r.id === disputeFor)?.partName ?? ""}
        onClose={() => setDisputeFor(null)}
        onSubmit={(reason, photos) => { if (disputeFor) handleOpenDispute(disputeFor, reason, photos); setDisputeFor(null); }}
      />

      <DirectChatModal
        isOpen={chatConfig.isOpen}
        onClose={() => setChatConfig(prev => ({ ...prev, isOpen: false }))}
        sellerName={chatConfig.sellerName}
        itemTitle={chatConfig.itemTitle}
        priceGEL={chatConfig.price}
        userRole={chatConfig.role ?? "driver"}
        persistedMessages={chatConfig.requestId ? (requests.find(r => r.id === chatConfig.requestId)?.chat ?? []) : undefined}
        onSendPersisted={chatConfig.requestId ? (text: string) => handleSendChat(
          chatConfig.requestId!,
          chatConfig.role ?? "driver",
          chatConfig.role === "seller" ? chatConfig.sellerName : chatConfig.role === "mechanic" ? eco.mechanic.name : "მძღოლი",
          text
        ) : undefined}
        maskContacts={chatConfig.requestId ? requests.find(r => r.id === chatConfig.requestId)?.status !== "completed" : false}
        onPayWithEscrow={(address) => {
          alert(`Escrow გადახდა ${chatConfig.price} GEL წარმატებით განხორციელდა! მისამართი: ${address}`);
          setChatConfig(prev => ({ ...prev, isOpen: false }));
          setIsEscrowCenterOpen(true);
        }}
        lang={lang}
      />

      <EscrowCenterModal
        isOpen={isEscrowCenterOpen}
        onClose={() => setIsEscrowCenterOpen(false)}
        requests={requests}
        onConfirmPayout={handleConfirmReceipt}
        onOpenDispute={(reqId) => {
          setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: "disputed" as const } : r));
          alert(`დავა გახსნილია მოთხოვნაზე #${reqId}. ის გამოჩნდა ადმინის მართვის ცენტრში — რეაქცია 15 წუთში.`);
        }}
        lang={lang}
      />

      <SellerSubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        subscription={sellerSubscription}
        promoCodes={promoCodes}
        onActivateSubscription={handleActivateSubscription}
        lang={lang}
      />

      <PartCoinWalletModal
        isOpen={isWalletOpen}
        onClose={() => setIsWalletOpen(false)}
        wallet={eco.wallet}
        config={cfg}
        onToggleApply={() => setEco(p => ({ ...p, wallet: { ...p.wallet, applyAtCheckout: !p.wallet.applyAtCheckout } }))}
      />

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500 font-medium">
            &copy; 2026 PARTNER — მძღოლების, დაშლილების და ხელოსნების ერთიანი ეკოსისტემა. ნუ ეძებ. მოითხოვე.
          </p>
          <div className="flex space-x-4 text-xs font-bold text-slate-400">
            <span>TBC / BOG Protected</span>
            <span>Escrow Insurance</span>
            <span>PartCoin 🪙</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
