// ─────────────────────────────────────────────────────────────
// PARTNER ეკონომიკური ძრავი — ერთი წყარო ყველა ფინანსური წესისთვის
// ─────────────────────────────────────────────────────────────
//
// ლოგიკა (ვინ რას იხდის და ვინ რას იღებს):
//
//   მძღოლი იხდის:      საცალო ფასი (R) + მიწოდება
//   გამყიდველი იღებს:   ჩვეულებრივ არხზე  → R − პლატფორმის საკომისიო
//                       ხელოსნის არხზე    → საბითუმო ფასი W = R × (1 − ხელოსნის მარჟა)
//   ხელოსანი იღებს:     R − W  (სპრედი; ფინანსდება ნაკადიდან, არა პლატფორმის ჯიბიდან)
//   პლატფორმა იღებს:    ესქროუ-საკომისიო გამყიდველის მხრიდან + გამოწერები
//   PartCoin:           მძღოლს ერიცხება coinEarnRate × R ყოველ დასრულებულ გარიგებაზე
//
export interface PlatformConfig {
  mechanicMarginPct: number;      // ხელოსნის სპრედი საცალო ფასიდან (default 12%)
  escrowFeePct: number;           // პლატფორმის საკომისიო ონლაინ (ესქროუ) გარიგებაზე, გამყიდველის მხრიდან
  mechanicChannelFeePct: number;  // შემცირებული საკომისიო ხელოსნის არხზე — არხის წახალისება
  coinEarnRatePct: number;        // PartCoin დარიცხვა: % გადახდილი თანხიდან (1 ქოინი = 1₾)
  coinBonusSignup: number;        // ბონუსი რეგისტრაციაზე
  coinBonusFirstOrder: number;    // ბონუსი პირველ შესყიდვაზე
  coinBonusReview: number;        // ბონუსი შეფასების დატოვებაზე
  mechanicPayoutUnlockOrders: number; // რამდენი დასრულებული შეკვეთის შემდეგ იხსნება გატანა
  sellerProPriceGEL: number;      // Pro გამოწერის ფასი / თვე
  courierCityFeeGEL: number;      // ქალაქის კურიერი (Wolt/Glovo)
  courierRegionFeeGEL: number;    // რეგიონი (OnWay / ფოსტა)
  coinExpiryMonths: number;        // უმოქმედობის შემდეგ ქოინები იწვება
  coinMaxPerOrderGEL: number;      // მაქს. დარიცხვა ერთ გარიგებაზე (ვალდებულების ჭერი)
  coinCampaignMultiplier: number; // პრომო-კამპანია: x1 ჩვეულებრივ, x2 „ორმაგი ქოინების" დროს
}

export const defaultConfig: PlatformConfig = {
  mechanicMarginPct: 12,
  escrowFeePct: 5,
  mechanicChannelFeePct: 3,
  coinEarnRatePct: 2,
  coinBonusSignup: 5,
  coinBonusFirstOrder: 10,
  coinBonusReview: 2,
  mechanicPayoutUnlockOrders: 10,
  sellerProPriceGEL: 79,
  courierCityFeeGEL: 8,
  courierRegionFeeGEL: 15,
  coinExpiryMonths: 12,
  coinMaxPerOrderGEL: 50,
  coinCampaignMultiplier: 1,
};

// საბითუმო ფასი საცალოდან
export const wholesaleFromRetail = (retail: number, cfg: PlatformConfig) =>
  Math.round(retail * (1 - cfg.mechanicMarginPct / 100));

// საცალო ფასი საბითუმოდან (როცა გამყიდველი საბითუმოს წერს)
export const retailFromWholesale = (wholesale: number, cfg: PlatformConfig) =>
  Math.round(wholesale / (1 - cfg.mechanicMarginPct / 100));

// ხელოსნის სპრედი კონკრეტულ გარიგებაზე
export const mechanicSpread = (retail: number, cfg: PlatformConfig) =>
  retail - wholesaleFromRetail(retail, cfg);

// პლატფორმის საკომისიო გარიგებაზე (გამყიდველის მხრიდან)
export const platformFee = (retail: number, channel: "driver" | "mechanic", cfg: PlatformConfig) => {
  const base = channel === "mechanic" ? wholesaleFromRetail(retail, cfg) : retail;
  const pct = channel === "mechanic" ? cfg.mechanicChannelFeePct : cfg.escrowFeePct;
  return Math.round((base * pct) / 100);
};

// PartCoin დარიცხვა დასრულებულ გარიგებაზე (1 ქოინი = 1₾ ფასდაკლება)
export const coinsForPurchase = (paidGEL: number, cfg: PlatformConfig) =>
  Math.max(1, Math.round((paidGEL * cfg.coinEarnRatePct * cfg.coinCampaignMultiplier) / 100));

export const fmtGEL = (n: number) => `${n.toLocaleString("ka-GE")} ₾`;
