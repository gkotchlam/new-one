import { PartRequest, CatalogItem, PromoCode, DeliveryProvider } from "../types";

export const initialCatalogItems: CatalogItem[] = [
  {
    id: "cat-1",
    title: "Toyota Prius (XW30) ABS ტუმბო / ბლოკი",
    oemCode: "47070-47060",
    carBrand: "Toyota",
    carModel: "Prius",
    carYears: "2010-2015",
    category: "სამუხრუჭე სისტემა",
    condition: "used",
    priceGEL: 650,
    sellerName: "Prius Parts ელიავა (დავითი)",
    sellerPhone: "599 333 444",
    sellerLocation: "ელიავა, ბოქსი #18",
    sellerRating: 4.9,
    image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=400",
    inStock: true,
    escrowBadge: true,
  },
  {
    id: "cat-2",
    title: "BMW E60 LCI Xenon Headlight Right",
    oemCode: "63127177752",
    carBrand: "BMW",
    carModel: "5 Series (E60)",
    carYears: "2007-2010",
    category: "ოპტიკა / განათება",
    condition: "used",
    priceGEL: 480,
    sellerName: "Bimmer Yard ფეიქრები",
    sellerPhone: "577 112 233",
    sellerLocation: "ფეიქრების N15",
    sellerRating: 4.8,
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=400",
    inStock: true,
    escrowBadge: true,
  },
  {
    id: "cat-3",
    title: "Mercedes W204 C-Class AMG Front Bumper",
    oemCode: "A2048850625",
    carBrand: "Mercedes-Benz",
    carModel: "C-Class (W204)",
    carYears: "2008-2012",
    category: "კუზაო / ექსტერიერი",
    condition: "new",
    priceGEL: 420,
    sellerName: "Benz Auto ისანი",
    sellerPhone: "555 778 899",
    sellerLocation: "ისნის ბაზრობა #4",
    sellerRating: 4.7,
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&q=80&w=400",
    inStock: true,
    escrowBadge: true,
  },
  {
    id: "cat-4",
    title: "Ford Fusion 2.0 EcoBoost Turbocharger",
    oemCode: "CJ5Z-6K682-F",
    carBrand: "Ford",
    carModel: "Fusion",
    carYears: "2013-2020",
    category: "ძრავის ჯგუფი",
    condition: "rebuilt",
    priceGEL: 780,
    sellerName: "USA Motors Kutaisi",
    sellerPhone: "591 000 111",
    sellerLocation: "ქუთაისი, ავტოქარხანა",
    sellerRating: 4.9,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=400",
    inStock: true,
    escrowBadge: true,
  },
];
export const mockCatalogItems = initialCatalogItems;

export const deliveryProviders: DeliveryProvider[] = [
  { id: "wolt", name: "Wolt Drive Express", eta: "30-45 წუთი", fee: 9 },
  { id: "yandex", name: "Yandex Delivery", eta: "25-40 წუთი", fee: 8 },
  { id: "glovo", name: "Glovo Express Couriers", eta: "35-50 წუთი", fee: 10 },
  { id: "post", name: "საქართველოს ფოსტა (რეგიონები)", eta: "1-2 დღე", fee: 12 },
  { id: "pickup", name: "ადგილზე გატანა (Self Pickup)", eta: "დაუყოვნებლივ", fee: 0 },
];

export const initialPromoCodes: PromoCode[] = [
  { code: "ELIAVA2026", discountMonths: 1, quotaRemaining: 50, active: true },
  { code: "PARTNER30", discountMonths: 1, quotaRemaining: 100, active: true },
  { code: "GEORGIA1MONTH", discountMonths: 1, quotaRemaining: 20, active: true },
];
export const mockPromoCodes = initialPromoCodes;

export const initialRequests: PartRequest[] = [
  {
    id: "req-1",
    userId: "driver-1",
    car: {
      brand: "BMW",
      model: "5 Series (E60)",
      year: "2008",
      vin: "WBANE71040CXXXXXX",
      engine: "3.0 L N52"
    },
    partName: "წინა მარცხენა ფარი (Dynamic Xenon)",
    oemCode: "63127177751",
    category: "ოპტიკა / განათება",
    conditionPreference: "used",
    urgency: "urgent_express",
    description: "მინდა იდეალურ მდგომარეობაში, ორიგინალი, გაუბზარავი და გაუყვითლებელი. Dynamic Xenon-იანი უნდა იყოს აუცილებლად.",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=400",
    searchType: "local",
    status: "offered",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    paymentStatus: "unpaid",
    offers: [
      {
        id: "off-1",
        requestId: "req-1",
        sellerName: "ავტონაწილები ელიავა (გიორგი)",
        sellerRating: 4.8,
        sellerPhone: "599 123 456",
        sellerLocation: "ელიავა, მე-3 რიგი, ბოქსი 42",
        price: 450,
        deliveryDays: 1,
        condition: "used",
        deliveryType: "delivery",
        deliveryProvider: "wolt",
        deliveryFee: 10,
        message: "მაქვს იდეალური გერმანული ორიგინალი, ევროპული მანქანიდან მოხსნილი. კუთხის სამაგრი მთელია, არაფერი აქვს გატეხილი. Wolt-ის კურიერი მოგიტანთ 30 წუთში.",
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: "off-2",
        requestId: "req-1",
        sellerName: "Premium Parts ფეიქრები",
        sellerRating: 4.9,
        sellerPhone: "577 987 654",
        sellerLocation: "ფეიქრების ქუჩა, მაღაზია N12",
        price: 550,
        deliveryDays: 1,
        condition: "oem",
        deliveryType: "delivery",
        deliveryProvider: "glovo",
        deliveryFee: 0,
        message: "ახალივით ორიგინალი, ქარხნულ შეფუთვაში. უფასო მიწოდება თბილისში, გარანტიით.",
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ]
  },
  {
    id: "req-2",
    userId: "driver-2",
    car: {
      brand: "Toyota",
      model: "Prius (XW30)",
      year: "2012",
      vin: "JTDKN3DU8C0XXXXXX",
      engine: "1.8 L Hybrid"
    },
    partName: "ABS ტუმბო / ტორმუზის ბლოკი",
    oemCode: "47070-47060",
    category: "სამუხრუჭე სისტემა",
    conditionPreference: "any",
    urgency: "normal",
    description: "C1256, C1391 შეცდომას მიგდებს ტორმუზებზე. ვეძებ შემოწმებულ გარანტიან ABS ბლოკს.",
    searchType: "local",
    status: "pending",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    paymentStatus: "unpaid",
    offers: []
  },
  {
    id: "req-3",
    userId: "driver-3",
    car: {
      brand: "Ford",
      model: "Mustang",
      year: "2018",
      vin: "1FA6P8CF4J5XXXXXX",
      engine: "2.3 L EcoBoost"
    },
    partName: "წინა ბამპერი (GT Style)",
    oemCode: "JR3Z-17D957-AAPTM",
    category: "კუზაო / ექსტერიერი",
    conditionPreference: "new",
    urgency: "normal",
    description: "საქართველოში ვერსად ვიშოვე წესიერი. მინდა გამოვიწეროთ ამერიკიდან ან დუბაიდან, დამეხმარეთ ჩამოტანაში.",
    searchType: "import",
    status: "pending",
    createdAt: new Date(Date.now() - 3600000 * 25).toISOString(), // >24 hours (for 24h unanswered queue)
    unansweredHours: 25,
    paymentStatus: "unpaid",
    offers: []
  }
];

export const popularCategories = [
  { name: "ძრავის ჯგუფი", nameEn: "Engine Group", nameRu: "Группа двигателя", icon: "Activity" },
  { name: "სავალი ნაწილები", nameEn: "Suspension", nameRu: "Ходовая часть", icon: "Wrench" },
  { name: "ოპტიკა / განათება", nameEn: "Optics / Lighting", nameRu: "Оптика / Свет", icon: "Lightbulb" },
  { name: "კუზაო / ექსტერიერი", nameEn: "Body / Exterior", nameRu: "Кузов / Экстерьер", icon: "Shield" },
  { name: "ელექტროობა", nameEn: "Electronics", nameRu: "Электроника", icon: "Cpu" },
  { name: "სამუხრუჭე სისტემა", nameEn: "Braking System", nameRu: "Тормозная система", icon: "Disc" }
];

export const popularBrands = ["Toyota", "BMW", "Mercedes-Benz", "Ford", "Honda", "Hyundai", "Kia", "Audi", "Lexus", "Porsche"];


// ─────────────────────────────────────────────────────────────
// ეკოსისტემის საწყისი მონაცემები: ხელოსანი + ადმინის რეესტრი
// ─────────────────────────────────────────────────────────────
import { MechanicProfile, AdminUser, CoinWallet } from "../types";

export const initialMechanic: MechanicProfile = {
  id: "mech-1",
  name: "ლევან ბერიძე",
  garageName: "ავტოსერვისი „ლევანი“ · დიდუბე",
  phone: "551 20 30 40",
  location: "თბილისი, დიდუბე",
  verified: true,
  completedOrders: 7,
  payoutRequested: false,
  trustedSuppliers: [
    {
      id: "sup-1", name: "ავტო ნაწილები ელიავა (დათო)", location: "ელიავა, ბოქსი N10",
      rating: 4.9, phone: "595 11 22 33", specialties: ["Toyota", "Lexus", "ჰიბრიდი"],
      dealsTogether: 23, avgResponseMin: 14, addedAt: new Date(Date.now() - 86400000 * 120).toISOString(),
    },
    {
      id: "sup-2", name: "Universal Parts გლდანი", location: "გლდანის დაშლილები",
      rating: 4.7, phone: "599 44 55 66", specialties: ["BMW", "Mercedes", "სავალი"],
      dealsTogether: 9, avgResponseMin: 26, addedAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    },
  ],
  earnings: [
    { id: "me-1", linkId: "PL-A1B2", partName: "Camry ჰიბრიდის ინვერტორის ტუმბო", amountGEL: 42, status: "pending", createdAt: new Date(Date.now() - 86400000 * 12).toISOString() },
    { id: "me-2", linkId: "PL-C3D4", partName: "BMW F10 წინა ამორტიზატორი (წყვილი)", amountGEL: 58, status: "pending", createdAt: new Date(Date.now() - 86400000 * 9).toISOString() },
    { id: "me-3", linkId: "PL-E5F6", partName: "Prius ABS ბლოკი", amountGEL: 78, status: "pending", createdAt: new Date(Date.now() - 86400000 * 6).toISOString() },
    { id: "me-4", linkId: "PL-G7H8", partName: "Sonata LF გენერატორი", amountGEL: 35, status: "pending", createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: "me-5", linkId: "PL-J9K0", partName: "W212 სარკე მარჯვენა", amountGEL: 29, status: "pending", createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  ],
};

export const initialAdminUsers: AdminUser[] = [
  { id: "u-1", name: "გიორგი კაპანაძე", role: "driver", phone: "599 11 22 33", verified: true, blocked: false, meta: "14 შესყიდვა · 87 🪙", joinedAt: "2026-03-02" },
  { id: "u-2", name: "ნინო წიკლაური", role: "driver", phone: "577 44 55 66", verified: true, blocked: false, meta: "3 შესყიდვა · პირველი ბონუსი გააქტიურდა", joinedAt: "2026-06-18" },
  { id: "u-3", name: "ავტონაწილები ელიავა (დათო)", role: "seller", phone: "595 55 55 55", verified: true, blocked: false, meta: "Pro გამოწერა · 42 ბიდი · ★4.9", joinedAt: "2026-01-15" },
  { id: "u-4", name: "Bimmer Yard ფეიქრები", role: "seller", phone: "577 11 22 33", verified: true, blocked: false, meta: "Pro გამოწერა · BMW სპეც. · ★4.8", joinedAt: "2026-02-09" },
  { id: "u-5", name: "Benz Auto ისანი", role: "seller", phone: "555 77 88 99", verified: false, blocked: false, meta: "Free · ვერიფიკაცია ელოდება დოკუმენტს", joinedAt: "2026-07-01" },
  { id: "u-6", name: "ლევან ბერიძე (ავტოსერვისი „ლევანი“)", role: "mechanic", phone: "551 20 30 40", verified: true, blocked: false, meta: "7 მონტაჟი · სპრედი 242₾", joinedAt: "2026-04-22" },
  { id: "u-7", name: "ზურა მაისურაძე (გლდანის სერვისი)", role: "mechanic", phone: "593 60 70 80", verified: false, blocked: false, meta: "2 მონტაჟი · აგროვებს ბარიერს", joinedAt: "2026-07-10" },
];

export const initialCoinWallet: CoinWallet = {
  balance: 17,
  applyAtCheckout: false,
  history: [
    { id: "ct-1", type: "earn_bonus", amount: 5, note: "მოგესალმები PARTNER-ზე! 🎉 (რეგისტრაციის ბონუსი)", createdAt: new Date(Date.now() - 86400000 * 30).toISOString() },
    { id: "ct-2", type: "earn_bonus", amount: 10, note: "პირველი შესყიდვის ბონუსი", createdAt: new Date(Date.now() - 86400000 * 21).toISOString() },
    { id: "ct-3", type: "earn_review", amount: 2, note: "შეფასება: Bimmer Yard ★★★★★", createdAt: new Date(Date.now() - 86400000 * 20).toISOString() },
  ],
};

// კატალოგი — დაშლილები, რომელთა სანდოებში დამატებაც შეიძლება
import { TrustedSupplier } from "../types";
export const supplierDirectory: TrustedSupplier[] = [
  { id: "sup-3", name: "GT Parts ისანი", location: "ისანი, ქავთარაძის 12", rating: 4.8, phone: "577 10 20 30", specialties: ["Hyundai", "Kia", "ელექტრო"], dealsTogether: 0, avgResponseMin: 18, addedAt: "" },
  { id: "sup-4", name: "დაშლილი ვარკეთილში (გია)", location: "ვარკეთილი 3", rating: 4.6, phone: "551 77 88 99", specialties: ["Opel", "VW", "ძრავი"], dealsTogether: 0, avgResponseMin: 35, addedAt: "" },
  { id: "sup-5", name: "Auto Import Hub", location: "ლილო, ავტობაზრობა", rating: 4.9, phone: "593 12 34 56", specialties: ["იაპონია", "შეკვეთით ჩამოტანა"], dealsTogether: 0, avgResponseMin: 40, addedAt: "" },
  { id: "sup-6", name: "Caucasus Parts ქუთაისი", location: "ქუთაისი, ავტოქალაქი", rating: 4.7, phone: "555 98 76 54", specialties: ["Ford", "Chevrolet", "რეგიონები"], dealsTogether: 0, avgResponseMin: 22, addedAt: "" },
];
