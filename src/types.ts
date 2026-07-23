export type Language = "ka" | "en" | "ru";

export type SearchType = "local" | "import" | "export";

export type RequestStatus = 
  | "pending" 
  | "active" 
  | "offered" 
  | "accepted" 
  | "shipping_calculated" 
  | "ordered" 
  | "delivering" 
  | "delivered"
  | "inspecting"
  | "disputed"
  | "completed";

export type PartCondition = "used" | "new" | "rebuilt" | "oem" | "aftermarket";

export interface CarDetails {
  brand: string;
  model: string;
  year: string;
  vin?: string;
  engine?: string;
}

export interface ImportCalculation {
  priceUSD: number;
  shippingUSD: number;
  customsTaxGEL: number;
  serviceFeeGEL: number;
  totalGEL: number;
  deliveryDays: number;
  depositGEL: number; // 50% deposit
  remainingGEL: number; // 50% upon arrival
}

export interface DeliveryProvider {
  id: "wolt" | "yandex" | "glovo" | "post" | "pickup";
  name: string;
  eta: string;
  fee: number;
}

export type Channel = "driver" | "mechanic";

export interface Offer {
  id: string;
  requestId: string;
  sellerId?: string;
  wholesalePrice?: number; // ხელოსნის არხზე — რასაც გამყიდველი მიიღებს
  sellerName: string;
  sellerRating: number;
  sellerPhone: string;
  sellerLocation: string;
  price: number; // in GEL
  deliveryDays: number;
  condition: PartCondition;
  deliveryType: "pickup" | "delivery";
  deliveryProvider?: string;
  deliveryFee: number;
  message: string;
  createdAt: string;
  oemCode?: string;
  photos?: string[];   // ნაწილის რეალური ფოტოები (base64)
}

export interface ChatMessage {
  id: string;
  requestId: string;
  senderRole: "driver" | "seller" | "agent" | "mechanic";
  senderName: string;
  text: string;
  createdAt: string;
  inChatOffer?: {
    partName: string;
    priceGEL: number;
    deliveryFee: number;
    deliveryProvider: string;
    totalGEL: number;
    status: "pending" | "accepted" | "declined";
  };
}

export interface Dispute {
  id: string;
  requestId: string;
  reason: string;
  driverNote: string;
  sellerNote?: string;
  openedBy?: "driver" | "mechanic";
  evidencePhotos?: string[];    // base64 მტკიცებულებები
  status: "open" | "resolved_refund" | "resolved_seller" | "resolved_release";
  createdAt: string;
  resolvedAt?: string;
}

export interface PartRequest {
  id: string;
  userId: string;
  car: CarDetails;
  vin?: string;                 // ზუსტი კომპლექტაციისთვის
  partName: string;
  oemCode?: string;
  category: string;
  conditionPreference: PartCondition | "any";
  urgency: "normal" | "urgent_express";
  description: string;
  image?: string; // base64 or URL
  searchType: SearchType;
  channel?: Channel;            // "mechanic" — შეკვეთა ხელოსნის სახელით
  directSupplierId?: string;    // პირდაპირი მოთხოვნა კონკრეტულ სანდო დაშლილთან
  directSupplierName?: string;
  chat?: ChatMessage[];         // გარიგების შიდა მიმოწერა (ინახება)
  mechanicId?: string;
  mechanicName?: string;
  clientLabel?: string;         // ხელოსნის კლიენტის მანქანის აღნიშვნა
  coinsUsedGEL?: number;        // გამოყენებული PartCoin-ები ამ გარიგებაზე
  status: RequestStatus;
  createdAt: string;
  offers: Offer[];
  importCalculation?: ImportCalculation;
  selectedOfferId?: string;
  trackingNumber?: string;
  deliveryAddress?: string;
  deliveryProvider?: string;
  paymentStatus: "unpaid" | "escrow_paid" | "partially_paid_50" | "refunded" | "disputed" | "completed";
  escrowReleaseTimerMinutes?: number;
  dispute?: Dispute;
  unansweredHours?: number;
}

export interface CatalogItem {
  id: string;
  title: string;
  oemCode: string;
  carBrand: string;
  carModel: string;
  carYears: string;
  category: string;
  condition: PartCondition;
  priceGEL: number;
  sellerName: string;
  sellerPhone: string;
  sellerLocation: string;
  sellerRating: number;
  image: string;
  inStock: boolean;
  escrowBadge: boolean;
}

export interface PromoCode {
  code: string;
  discountMonths: number;
  quotaRemaining: number;
  active: boolean;
}

export interface SellerSubscription {
  active: boolean;
  expiryDate?: string;
  planName: string; // e.g. "Monthly 10 GEL"
  promoCodeUsed?: string;
  totalBidsSent: number;
  totalSalesGEL: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone: string;
  role: "driver" | "seller" | "agent";
  sellerBrandSpecialty?: string[]; // e.g. ["BMW", "Mercedes"]
  sellerRating?: number;
  subscription?: SellerSubscription;
}

// ── PartCoin ლოიალობა ────────────────────────────────────────
export interface CoinTransaction {
  id: string;
  type: "earn_purchase" | "earn_bonus" | "earn_review" | "spend";
  amount: number;               // + დარიცხვა / − ჩამოჭრა (1 ქოინი = 1₾)
  note: string;
  createdAt: string;
}

export interface CoinWallet {
  lastActivityAt?: string;   // ვადის ათვლისთვის
  balance: number;
  applyAtCheckout: boolean;     // „გამოიყენე შემდეგ გადახდაზე"
  history: CoinTransaction[];
}

// ── ხელოსნის არხი ────────────────────────────────────────────
export type PaymentLinkStatus = "pending" | "paid" | "delivered" | "installed" | "cancelled";

export interface PaymentLink {
  id: string;                   // მოკლე კოდი, მაგ. PL-8F3K
  requestId: string;
  offerId: string;
  mechanicId: string;
  mechanicName: string;
  garageName: string;
  partName: string;
  carLabel: string;
  retailGEL: number;            // რასაც მძღოლი იხდის
  wholesaleGEL: number;         // რასაც გამყიდველი იღებს
  spreadGEL: number;            // ხელოსნის სარგებელი
  deliveryFee: number;
  coinsUsedGEL?: number;
  status: PaymentLinkStatus;
  createdAt: string;
}

export interface MechanicEarning {
  id: string;
  linkId: string;
  partName: string;
  amountGEL: number;
  status: "pending" | "available" | "paid_out";
  createdAt: string;
}

export interface TrustedSupplier {
  id: string;
  name: string;
  location: string;
  rating: number;
  phone: string;
  specialties: string[];      // მაგ. ["Toyota", "ჰიბრიდი"]
  dealsTogether: number;      // ერთად დასრულებული გარიგებები
  avgResponseMin: number;     // საშუალო პასუხის დრო წუთებში
  addedAt: string;
}

export interface MechanicProfile {
  id: string;
  name: string;
  garageName: string;
  phone: string;
  location: string;
  verified: boolean;
  completedOrders: number;
  earnings: MechanicEarning[];
  payoutRequested: boolean;
  trustedSuppliers: TrustedSupplier[];   // „ჩემი სანდო დაშლილები"
}

// ── ადმინი ───────────────────────────────────────────────────
export interface AdminUser {
  id: string;
  name: string;
  role: "driver" | "seller" | "mechanic";
  phone: string;
  verified: boolean;
  blocked: boolean;
  meta: string;                 // მაგ. „Pro გამოწერა · 42 ბიდი" / „BMW სპეც."
  joinedAt: string;
}

export interface AIMechanicMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  suggestedParts?: {
    partName: string;
    oemCode: string;
    category: string;
    description: string;
  }[];
}

