import type { PosCategory, PosCustomer, PosOptionGroup, PosProduct, PosVoucher } from "@/types/pos.types";

/** Semua data di file ini karangan, untuk development. */

const SIZE: PosOptionGroup = {
  id: "size",
  name: "Ukuran",
  is_multiple: false,
  choices: [
    { id: "size-regular", name: "Regular", price: 0 },
    { id: "size-large", name: "Large", price: 6000 },
  ],
};

const TEMPERATURE: PosOptionGroup = {
  id: "temperature",
  name: "Penyajian",
  is_multiple: false,
  choices: [
    { id: "temperature-ice", name: "Dingin", price: 0 },
    { id: "temperature-hot", name: "Panas", price: 0 },
  ],
};

const SUGAR: PosOptionGroup = {
  id: "sugar",
  name: "Gula",
  is_multiple: false,
  choices: [
    { id: "sugar-normal", name: "Gula normal", price: 0 },
    { id: "sugar-less", name: "Sedikit gula", price: 0 },
    { id: "sugar-none", name: "Tanpa gula", price: 0 },
  ],
};

const TOPPING: PosOptionGroup = {
  id: "topping",
  name: "Tambahan",
  is_multiple: true,
  choices: [
    { id: "topping-shot", name: "Extra shot", price: 7000 },
    { id: "topping-oat", name: "Susu oat", price: 8000 },
    { id: "topping-boba", name: "Boba", price: 5000 },
  ],
};

const SPICY: PosOptionGroup = {
  id: "spicy",
  name: "Level pedas",
  is_multiple: false,
  choices: [
    { id: "spicy-none", name: "Tidak pedas", price: 0 },
    { id: "spicy-medium", name: "Sedang", price: 0 },
    { id: "spicy-hot", name: "Pedas", price: 0 },
  ],
};

const SIDE: PosOptionGroup = {
  id: "side",
  name: "Tambahan",
  is_multiple: true,
  choices: [
    { id: "side-egg", name: "Telur", price: 5000 },
    { id: "side-rice", name: "Nasi", price: 6000 },
    { id: "side-cracker", name: "Kerupuk", price: 3000 },
  ],
};

type Sample = [name: string, price: number, stock: number, emoji: string, options?: PosOptionGroup[]];

const COFFEE_OPTIONS = [SIZE, TEMPERATURE, SUGAR, TOPPING];
const DRINK_OPTIONS = [SIZE, SUGAR];
const FOOD_OPTIONS = [SPICY, SIDE];

const SAMPLES: Record<PosCategory, Sample[]> = {
  coffee: [
    ["Espresso", 18000, 80, "☕"],
    ["Americano", 22000, 75, "☕", COFFEE_OPTIONS],
    ["Kopi Susu Gula Aren", 25000, 120, "🥤", COFFEE_OPTIONS],
    ["Cappuccino", 28000, 60, "☕", COFFEE_OPTIONS],
    ["Caffe Latte", 28000, 64, "🥛", COFFEE_OPTIONS],
    ["Caramel Macchiato", 34000, 42, "🍮", COFFEE_OPTIONS],
    ["Mocha", 32000, 4, "🍫", COFFEE_OPTIONS],
    ["Cold Brew", 30000, 18, "🧊", [SIZE]],
  ],
  "non-coffee": [
    ["Matcha Latte", 30000, 45, "🍵", COFFEE_OPTIONS],
    ["Cokelat Klasik", 28000, 50, "🍫", COFFEE_OPTIONS],
    ["Teh Tarik", 20000, 70, "🧋", DRINK_OPTIONS],
    ["Es Teh Lemon", 16000, 90, "🍋", DRINK_OPTIONS],
    ["Jus Jeruk", 22000, 25, "🍊", DRINK_OPTIONS],
    ["Jus Alpukat", 25000, 0, "🥑", DRINK_OPTIONS],
    ["Air Mineral", 8000, 200, "💧"],
  ],
  food: [
    ["Nasi Goreng Spesial", 35000, 30, "🍳", FOOD_OPTIONS],
    ["Mie Goreng Jawa", 32000, 28, "🍜", FOOD_OPTIONS],
    ["Ayam Geprek", 33000, 22, "🍗", FOOD_OPTIONS],
    ["Rice Bowl Teriyaki", 38000, 20, "🍱", [SIDE]],
    ["Spaghetti Bolognese", 42000, 16, "🍝"],
    ["Chicken Burger", 40000, 14, "🍔"],
    ["Club Sandwich", 36000, 3, "🥪"],
  ],
  snack: [
    ["Kentang Goreng", 22000, 40, "🍟"],
    ["Pisang Goreng Keju", 20000, 35, "🍌"],
    ["Cireng Bumbu Rujak", 18000, 32, "🥟"],
    ["Onion Ring", 24000, 26, "🧅"],
    ["Popcorn Caramel", 15000, 48, "🍿"],
  ],
  dessert: [
    ["Croissant Butter", 24000, 18, "🥐"],
    ["Cheesecake", 35000, 10, "🍰"],
    ["Cinnamon Roll", 26000, 12, "🥮"],
    ["Donat Gula", 12000, 36, "🍩"],
    ["Es Krim Vanila", 18000, 24, "🍨"],
    ["Cookies Cokelat", 15000, 5, "🍪"],
  ],
  merchandise: [
    ["Tumbler 500 ml", 145000, 15, "🥤"],
    ["Mug Keramik", 85000, 20, "🍶"],
    ["Biji Kopi 250 g", 95000, 28, "🫘"],
    ["Tote Bag", 65000, 2, "👜"],
  ],
};

const PREFIXES: Record<PosCategory, string> = {
  coffee: "KOP",
  "non-coffee": "NKP",
  food: "MKN",
  snack: "CML",
  dessert: "DST",
  merchandise: "MRC",
};

export const createProductSamples = (): PosProduct[] =>
  (Object.entries(SAMPLES) as [PosCategory, Sample[]][])
    .flatMap(([category, samples]) =>
      samples.map(([name, price, stock, emoji, options = []], index) => ({
        sku: `${PREFIXES[category]}-${String(index + 1).padStart(3, "0")}`,
        name,
        category,
        price,
        stock,
        emoji,
        options,
      }))
    )
    // Awalan 200 sampai 299 di barcode disediakan untuk pemakaian internal toko
    .map((product, index) => ({ ...product, id: index + 1, barcode: `200${String(index + 1).padStart(9, "0")}` }));

export const createCustomerSamples = (): PosCustomer[] =>
  [
    ["Andi Pratama", 320],
    ["Budi Santoso", 85],
    ["Citra Lestari", 1240],
    ["Dewi Wijaya", 46],
    ["Eko Nugroho", 510],
    ["Fitri Permata", 0],
    ["Gilang Ramadhan", 178],
    ["Hana Safitri", 92],
  ].map(([name, points], index) => ({
    id: index + 1,
    name: String(name),
    phone: `0812-0000-00${String(index + 1).padStart(2, "0")}`,
    points: Number(points),
  }));

export const VOUCHERS: PosVoucher[] = [
  { voucher_code: "SENJA10", description: "Diskon 10%, maksimal Rp 25.000", type: "percent", value: 10, max_amount: 25000 },
  { voucher_code: "HEMAT20", description: "Potongan Rp 20.000, minimal belanja Rp 100.000", type: "amount", value: 20000, min_subtotal: 100000 },
  { voucher_code: "MAKANSIANG", description: "Diskon 15%, minimal belanja Rp 75.000", type: "percent", value: 15, min_subtotal: 75000, max_amount: 40000 },
];
