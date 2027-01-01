import type {
  CreditCard,
  MerchantId,
  RewardChangelogEntry,
  SpendCategory,
  WalletUtilization,
} from "../types";

export const SPEND_CATEGORIES: Array<{
  id: SpendCategory;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: "flights_hotels",
    label: "Flights & Hotels",
    shortLabel: "Travel",
    description: "Direct airlines, hotels & issuer travel portals",
  },
  {
    id: "dining",
    label: "Dining",
    shortLabel: "Dining",
    description: "Restaurants, cafés & food delivery",
  },
  {
    id: "online_shopping",
    label: "Online Shopping",
    shortLabel: "Online",
    description: "E-commerce, electronics & gift vouchers",
  },
  {
    id: "fuel_utilities",
    label: "Fuel & Utilities",
    shortLabel: "Utilities",
    description: "Gas stations, electricity, broadband & bills",
  },
  {
    id: "international_forex",
    label: "International / Forex",
    shortLabel: "Forex",
    description: "Cross-border foreign currency spend",
  },
  {
    id: "general_offline",
    label: "General Offline",
    shortLabel: "Offline",
    description: "Retail POS, groceries & everyday swipes",
  },
];

export const MERCHANT_QUICK_PICKS: Array<{
  id: Exclude<MerchantId, "none">;
  label: string;
  defaultCategory: SpendCategory;
  hint: string;
}> = [
  {
    id: "smartbuy",
    label: "SmartBuy",
    defaultCategory: "flights_hotels",
    hint: "HDFC 5X–10X portal",
  },
  {
    id: "amazon",
    label: "Amazon",
    defaultCategory: "online_shopping",
    hint: "5% CB / voucher play",
  },
  {
    id: "apple",
    label: "Apple",
    defaultCategory: "online_shopping",
    hint: "High-ticket electronics",
  },
  {
    id: "taj",
    label: "Taj Hotels",
    defaultCategory: "flights_hotels",
    hint: "Luxury stay & vouchers",
  },
  {
    id: "swiggy",
    label: "Swiggy",
    defaultCategory: "dining",
    hint: "Delivery & vouchers",
  },
  {
    id: "uber",
    label: "Uber",
    defaultCategory: "general_offline",
    hint: "Transit & rideshare",
  },
];

const HOURS_AGO = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const FLAGSHIP_CARDS: CreditCard[] = [
  {
    id: "hdfc-infinia-metal",
    slug: "hdfc-infinia-metal",
    name: "HDFC Infinia Metal",
    issuer: "HDFC Bank",
    region: "IN",
    currency: "INR",
    network: "VISA_INFINITE",
    tier: "Metal Invite-Only",
    annualFee: 12500,
    annualFeeWaiverSpend: 1000000,
    annualCredits: 12500,
    rewardUnit: "RP",
    baseRatePoints: 5,
    spendUnit: 150,
    pointValueBaseline: 1.0,
    forexMarkupPct: 2.0,
    forexNetRebatePct: 1.0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 5,
        label: "5X SmartBuy Flights (16.6% net)",
        capId: "smartbuy-monthly",
        note: "10X on SmartBuy Hotels, 5X on Flights; 15,000 RP/month cap",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "5 RP / ₹150 base (3.3%)",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "5 RP / ₹150 base (up to 5X via GyFTR)",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "No RP on fuel; utilities capped",
      },
      {
        category: "international_forex",
        multiplier: 1,
        label: "3.3% RP + 1% GVP vs 2% markup",
        note: "Net +2.3% positive return on foreign spend",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "5 RP / ₹150 base (3.3%)",
      },
    ],
    merchantRules: [
      {
        merchant: "smartbuy",
        multiplier: 5,
        label: "5X–10X SmartBuy Accelerated",
        capId: "smartbuy-monthly",
      },
      {
        merchant: "taj",
        multiplier: 5,
        label: "10X/5X SmartBuy Luxury Hotels",
        capId: "smartbuy-monthly",
      },
      {
        merchant: "amazon",
        multiplier: 5,
        label: "5X SmartBuy GyFTR Vouchers",
        capId: "smartbuy-monthly",
      },
      {
        merchant: "apple",
        multiplier: 5,
        label: "5X Imagine Tresor / SmartBuy",
        capId: "smartbuy-monthly",
      },
      {
        merchant: "swiggy",
        multiplier: 3,
        label: "3X Swiggy via SmartBuy GyFTR",
        capId: "smartbuy-monthly",
      },
    ],
    monthlyCaps: [
      {
        id: "smartbuy-monthly",
        label: "SmartBuy Accelerated RP",
        maxPointsPerMonth: 15000,
        fallbackMultiplier: 1,
      },
    ],
    tierThresholds: [],
    milestones: [
      {
        spendThreshold: 1000000,
        bonusPoints: 0,
        voucherValue: 12500,
        label: "Annual fee waiver (₹10L spend)",
      },
    ],
    transferPartners: [
      {
        name: "SmartBuy Flights & Hotels",
        ratio: 1.0,
        valuePerPartnerUnit: 1.0,
        bestFor: "Instant 1:1 portal redemption",
      },
      {
        name: "Accor Live Limitless",
        ratio: 0.5,
        valuePerPartnerUnit: 1.8,
        bestFor: "Luxury hotel stays (₹0.90/RP)",
      },
      {
        name: "Singapore Airlines KrisFlyer",
        ratio: 1.0,
        valuePerPartnerUnit: 1.15,
        bestFor: "Business Class suites",
      },
      {
        name: "Air India Flying Returns",
        ratio: 1.0,
        valuePerPartnerUnit: 0.95,
        bestFor: "Star Alliance routes",
      },
    ],
    perks: [
      "Unlimited global lounge access (primary + add-on)",
      "Global Value Program: 1% cashback on international spend",
      "12,500 renewal RP offset ₹12,500 annual fee",
      "24×7 global concierge & Club Marriott",
    ],
    aesthetic: {
      theme: "obsidian-gold",
      primaryHex: "#141416",
      secondaryHex: "#262015",
      accentHex: "#D4AF37",
      textHex: "#F5E9C6",
      chipTone: "gold",
      finish: "Brushed Obsidian & Gold",
    },
    officialUrl:
      "https://www.hdfcbank.com/personal/pay/cards/credit-cards/infinia-credit-card",
    mitcUrl:
      "https://www.hdfcbank.com/content/bbp/repositories/723fb80a-2dde-42a3-9793-7ae1be57c87f/?path=/Personal/Pay/Cards/Credit%20Card/Credit%20Card%20Landing%20Page/Credit%20Cards/Super%20Premium/Infinia%20Metal/MITC-Infinia.pdf",
    lastSyncedAt: HOURS_AGO(2),
    lastSyncStatus: "verified",
    lastFour: "8492",
    holderName: "AARAV MEHTA",
  },
  {
    id: "axis-magnus-burgundy",
    slug: "axis-magnus-burgundy",
    name: "Axis Magnus Burgundy",
    issuer: "Axis Bank",
    region: "IN",
    currency: "INR",
    network: "MASTERCARD_WORLD_ELITE",
    tier: "Private Banking Metal",
    annualFee: 30000,
    annualFeeWaiverSpend: null,
    annualCredits: 0,
    rewardUnit: "EDGE Rewards",
    baseRatePoints: 12,
    spendUnit: 200,
    pointValueBaseline: 0.8,
    forexMarkupPct: 2.0,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 5,
        label: "Travel EDGE Portal (5X, up to ₹2L/mo)",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "12 / 35 EDGE per ₹200 tiered",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "12 / 35 EDGE per ₹200 tiered",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "Excluded from EDGE earning",
      },
      {
        category: "international_forex",
        multiplier: 1,
        label: "2% markup; 35 ER/₹200 above ₹1.5L",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "12 / 35 EDGE per ₹200 tiered",
      },
    ],
    merchantRules: [
      {
        merchant: "taj",
        multiplier: 2.5,
        label: "Travel EDGE Accelerated Hotels",
      },
      {
        merchant: "apple",
        multiplier: 1,
        label: "35 ER/₹200 if over ₹1.5L/mo",
      },
      {
        merchant: "amazon",
        multiplier: 1,
        label: "Base / Tiered EDGE Rewards",
      },
    ],
    monthlyCaps: [
      {
        id: "group-a-transfer",
        label: "Group A Monthly Transfer Pace",
        maxPointsPerMonth: 16667,
        fallbackMultiplier: 1,
      },
    ],
    tierThresholds: [
      {
        thresholdMonthly: 150000,
        belowRatePerUnit: 12,
        aboveRatePerUnit: 35,
        label: "35 EDGE / ₹200 unlocked above ₹1.5L monthly spend",
      },
    ],
    milestones: [
      {
        spendThreshold: 1800000,
        bonusPoints: 0,
        voucherValue: 0,
        label: "Annual 35 ER/₹200 high-spender sweet spot",
      },
    ],
    transferPartners: [
      {
        name: "Accor Live Limitless",
        ratio: 0.8,
        valuePerPartnerUnit: 1.8,
        bestFor: "5:4 transfer yields ₹1.44 per ER",
      },
      {
        name: "Singapore Airlines KrisFlyer",
        ratio: 0.8,
        valuePerPartnerUnit: 1.15,
        bestFor: "5:4 Star Alliance flights",
      },
      {
        name: "Air India Flying Returns",
        ratio: 0.8,
        valuePerPartnerUnit: 1.0,
        bestFor: "5:4 domestic & international",
      },
      {
        name: "Qatar Privilege Club",
        ratio: 0.8,
        valuePerPartnerUnit: 1.1,
        bestFor: "Qsuites awards",
      },
    ],
    perks: [
      "5:4 transfer ratio to Group A partners (Accor, Air India, KrisFlyer)",
      "35 EDGE Rewards/₹200 above ₹1.5L/month with no earn ceiling",
      "Unlimited domestic & international lounge visits",
      "8 complimentary airport Meet & Greet services/year",
    ],
    aesthetic: {
      theme: "burgundy-silver",
      primaryHex: "#421122",
      secondaryHex: "#18060D",
      accentHex: "#D6D3D1",
      textHex: "#F5E9EC",
      chipTone: "silver",
      finish: "Deep Burgundy & Satin Silver",
    },
    officialUrl:
      "https://www.axisbank.com/retail/cards/credit-card/axis-bank-magnus-credit-card",
    mitcUrl:
      "https://www.axisbank.com/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-magnus-burgundy.pdf",
    lastSyncedAt: HOURS_AGO(2),
    lastSyncStatus: "devalued",
    lastFour: "3019",
    holderName: "AARAV MEHTA",
  },
  {
    id: "axis-atlas",
    slug: "axis-atlas",
    name: "Axis Atlas",
    issuer: "Axis Bank",
    region: "IN",
    currency: "INR",
    network: "VISA_SIGNATURE",
    tier: "Travel Miles Flagship",
    annualFee: 5000,
    annualFeeWaiverSpend: null,
    annualCredits: 0,
    rewardUnit: "EDGE Miles",
    baseRatePoints: 2,
    spendUnit: 100,
    pointValueBaseline: 1.8,
    forexMarkupPct: 3.5,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 2.5,
        label: "5 EDGE Miles / ₹100 direct travel",
        capId: "atlas-travel-cap",
        note: "Capped at ₹2L/month direct airline & hotel spends",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "2 EDGE Miles / ₹100 base",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "2 EDGE Miles / ₹100 base",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "Excluded category",
      },
      {
        category: "international_forex",
        multiplier: 1,
        label: "2 EM/₹100 (3.5% markup)",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "2 EDGE Miles / ₹100 base",
      },
    ],
    merchantRules: [
      {
        merchant: "taj",
        multiplier: 2.5,
        label: "5 EM/₹100 Direct Hotel Earn",
        capId: "atlas-travel-cap",
      },
      {
        merchant: "uber",
        multiplier: 1,
        label: "2 EM/₹100 Base",
      },
    ],
    monthlyCaps: [
      {
        id: "atlas-travel-cap",
        label: "5 EM Direct Travel Monthly Cap",
        maxSpendPerMonth: 200000,
        fallbackMultiplier: 1,
      },
    ],
    tierThresholds: [],
    milestones: [
      {
        spendThreshold: 300000,
        bonusPoints: 2500,
        voucherValue: 0,
        label: "Silver Tier • 2,500 bonus EM",
      },
      {
        spendThreshold: 750000,
        bonusPoints: 2500,
        voucherValue: 0,
        label: "Gold Tier • +2,500 bonus EM",
      },
      {
        spendThreshold: 1500000,
        bonusPoints: 5000,
        voucherValue: 0,
        label: "Platinum Tier • +5,000 bonus EM",
      },
    ],
    transferPartners: [
      {
        name: "Accor Live Limitless",
        ratio: 2.0,
        valuePerPartnerUnit: 1.8,
        bestFor: "1 EM = 2 Accor = ₹3.60 value",
      },
      {
        name: "Singapore Airlines KrisFlyer",
        ratio: 2.0,
        valuePerPartnerUnit: 1.15,
        bestFor: "1:2 partner miles",
      },
      {
        name: "Air India Flying Returns",
        ratio: 2.0,
        valuePerPartnerUnit: 1.0,
        bestFor: "1:2 domestic & intl",
      },
      {
        name: "Turkish Miles&Smiles",
        ratio: 2.0,
        valuePerPartnerUnit: 1.2,
        bestFor: "High-value Europe redemptions",
      },
    ],
    perks: [
      "1 EDGE Mile = 2 Partner Miles (up to 18% travel return on Accor)",
      "5 EM/₹100 on direct airline & hotel spends up to ₹2L/month",
      "Up to 10,000 bonus EDGE Miles via annual tier milestones",
      "Domestic & international lounge access scaled by tier",
    ],
    aesthetic: {
      theme: "navy-bronze",
      primaryHex: "#101E36",
      secondaryHex: "#080D17",
      accentHex: "#C08E57",
      textHex: "#EFE6D5",
      chipTone: "bronze",
      finish: "Midnight Navy & Bronze",
    },
    officialUrl:
      "https://www.axisbank.com/retail/cards/credit-card/atlas-credit-card",
    mitcUrl:
      "https://www.axisbank.com/docs/default-source/default-document-library/credit-cards/atlas-credit-card-tnc.pdf",
    lastSyncedAt: HOURS_AGO(3),
    lastSyncStatus: "verified",
    lastFour: "7741",
    holderName: "AARAV MEHTA",
  },
  {
    id: "amex-platinum-travel",
    slug: "amex-platinum-travel",
    name: "Amex Platinum Travel",
    issuer: "American Express",
    region: "IN",
    currency: "INR",
    network: "AMEX",
    tier: "Milestone Icon",
    annualFee: 5000,
    annualFeeWaiverSpend: null,
    annualCredits: 0,
    rewardUnit: "MR Points",
    baseRatePoints: 1,
    spendUnit: 50,
    pointValueBaseline: 0.5,
    forexMarkupPct: 3.5,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 3,
        label: "3X–5X Amex Reward Multiplier",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "1 MR / ₹50 + milestone progress",
      },
      {
        category: "online_shopping",
        multiplier: 3,
        label: "3X via Amex GyFTR / Multiplier",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "No base MR (counts to ₹4L milestone)",
      },
      {
        category: "international_forex",
        multiplier: 1,
        label: "1 MR / ₹50 (3.5% markup)",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "1 MR / ₹50 + milestone progress",
      },
    ],
    merchantRules: [
      {
        merchant: "amazon",
        multiplier: 3,
        label: "3X Amex GyFTR Vouchers",
      },
      {
        merchant: "apple",
        multiplier: 3,
        label: "3X Reward Multiplier",
      },
      {
        merchant: "taj",
        multiplier: 1,
        label: "₹10,000 Taj Voucher milestone card",
      },
    ],
    monthlyCaps: [],
    tierThresholds: [],
    milestones: [
      {
        spendThreshold: 190000,
        bonusPoints: 15000,
        voucherValue: 0,
        label: "₹1.9L • 15,000 bonus MR",
      },
      {
        spendThreshold: 400000,
        bonusPoints: 25000,
        voucherValue: 10000,
        label: "₹4.0L • +25,000 MR + ₹10K Taj Voucher",
      },
    ],
    transferPartners: [
      {
        name: "Marriott Bonvoy",
        ratio: 1.0,
        valuePerPartnerUnit: 0.75,
        bestFor: "1:1 luxury resort transfers",
      },
      {
        name: "Virgin Atlantic",
        ratio: 0.5,
        valuePerPartnerUnit: 1.15,
        bestFor: "Partner flight sweet spots",
      },
      {
        name: "Taj Experiences",
        ratio: 0.5,
        valuePerPartnerUnit: 0.9,
        bestFor: "Milestone voucher pairing",
      },
    ],
    perks: [
      "40,000 bonus MR + ₹10,000 Taj Stay voucher at ₹4L annual spend",
      "Effective ~8–10% return when optimized to ₹4L milestone",
      "3X–5X points via Amex Reward Multiplier",
      "8 complimentary domestic lounge visits per year",
    ],
    aesthetic: {
      theme: "platinum-silver",
      primaryHex: "#D1D5DB",
      secondaryHex: "#8F96A1",
      accentHex: "#18181B",
      textHex: "#111214",
      chipTone: "silver",
      finish: "Brushed Platinum Silver",
    },
    officialUrl:
      "https://www.americanexpress.com/in/credit-cards/platinum-travel-credit-card/",
    mitcUrl:
      "https://www.americanexpress.com/content/dam/amex/in/staticassets/pdf/cards/Platinum-Travel-Credit-Card-MITC.pdf",
    lastSyncedAt: HOURS_AGO(5),
    lastSyncStatus: "verified",
    lastFour: "1004",
    holderName: "AARAV MEHTA",
  },
  {
    id: "icici-emeralde-private-metal",
    slug: "icici-emeralde-private-metal",
    name: "ICICI Emeralde Private Metal",
    issuer: "ICICI Bank",
    region: "IN",
    currency: "INR",
    network: "MASTERCARD_WORLD_ELITE",
    tier: "Private Metal",
    annualFee: 12499,
    annualFeeWaiverSpend: 1000000,
    annualCredits: 12500,
    rewardUnit: "RP",
    baseRatePoints: 6,
    spendUnit: 200,
    pointValueBaseline: 1.0,
    forexMarkupPct: 2.0,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 3,
        label: "iShop Accelerated Travel (up to 6X)",
        capId: "icici-ishop-monthly",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "6 RP / ₹200 (3% base)",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "6 RP / ₹200 (3% base)",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "No RP on fuel",
      },
      {
        category: "international_forex",
        multiplier: 1,
        label: "3% base vs 2% markup (+1% net)",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "6 RP / ₹200 (3% base)",
      },
    ],
    merchantRules: [
      {
        merchant: "taj",
        multiplier: 2,
        label: "Taj Epicure + Accelerated RP",
      },
      {
        merchant: "amazon",
        multiplier: 2,
        label: "iShop Gift Vouchers",
      },
    ],
    monthlyCaps: [
      {
        id: "icici-ishop-monthly",
        label: "iShop Accelerated RP Cap",
        maxPointsPerMonth: 18000,
        fallbackMultiplier: 1,
      },
    ],
    tierThresholds: [],
    milestones: [
      {
        spendThreshold: 400000,
        bonusPoints: 0,
        voucherValue: 3000,
        label: "₹4L • ₹3,000 EaseMyTrip voucher",
      },
      {
        spendThreshold: 800000,
        bonusPoints: 0,
        voucherValue: 3000,
        label: "₹8L • ₹3,000 EaseMyTrip voucher",
      },
    ],
    transferPartners: [
      {
        name: "iShop Flights & Hotels",
        ratio: 1.0,
        valuePerPartnerUnit: 1.0,
        bestFor: "Direct 1 RP = ₹1 redemption",
      },
      {
        name: "Taj Experiences",
        ratio: 1.0,
        valuePerPartnerUnit: 1.0,
        bestFor: "12,500 renewal RP value",
      },
      {
        name: "Air India Flying Returns",
        ratio: 0.5,
        valuePerPartnerUnit: 1.0,
        bestFor: "Star Alliance awards",
      },
    ],
    perks: [
      "3% flat base reward rate (6 RP/₹200, 1 RP = ₹1)",
      "12,500 RP renewal benefit matches annual fee",
      "Unlimited lounge access + complimentary spa visits",
      "BOGO BookMyShow up to ₹750 twice a month",
    ],
    aesthetic: {
      theme: "emerald-carbon",
      primaryHex: "#0B2E26",
      secondaryHex: "#071210",
      accentHex: "#58C091",
      textHex: "#DCF5E4",
      chipTone: "gold",
      finish: "Emerald Green & Carbon Fiber",
    },
    officialUrl:
      "https://www.icicibank.com/personal-banking/cards/credit-card/emeralde-private-metal-credit-card",
    mitcUrl:
      "https://www.icicibank.com/content/dam/icicibank/india/managed-assets/docs/personal/cards/credit-cards/emeralde-private-metal-mitc.pdf",
    lastSyncedAt: HOURS_AGO(8),
    lastSyncStatus: "verified",
    lastFour: "5582",
    holderName: "AARAV MEHTA",
  },
  {
    id: "sbi-cashback",
    slug: "sbi-cashback",
    name: "SBI Cashback Card",
    issuer: "SBI Card",
    region: "IN",
    currency: "INR",
    network: "VISA_SIGNATURE",
    tier: "Online Cashback Leader",
    annualFee: 999,
    annualFeeWaiverSpend: 200000,
    annualCredits: 0,
    rewardUnit: "Cashback",
    baseRatePoints: 5,
    spendUnit: 100,
    pointValueBaseline: 1.0,
    forexMarkupPct: 3.5,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 1,
        label: "5% online travel (excl. rail)",
        capId: "sbi-cb-cap",
      },
      {
        category: "dining",
        multiplier: 1,
        label: "5% online delivery (1% dine-in)",
        capId: "sbi-cb-cap",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "Flat 5% online cashback",
        capId: "sbi-cb-cap",
        note: "Capped at ₹5,000/month (₹1L spend)",
      },
      {
        category: "fuel_utilities",
        multiplier: 0,
        label: "Excluded from cashback",
      },
      {
        category: "international_forex",
        multiplier: 0.2,
        label: "1% offline / 5% online (3.5% markup)",
      },
      {
        category: "general_offline",
        multiplier: 0.2,
        label: "1% flat offline cashback",
      },
    ],
    merchantRules: [
      {
        merchant: "amazon",
        multiplier: 1,
        label: "Flat 5% Direct Cashback",
        capId: "sbi-cb-cap",
      },
      {
        merchant: "swiggy",
        multiplier: 1,
        label: "Flat 5% Direct Cashback",
        capId: "sbi-cb-cap",
      },
      {
        merchant: "uber",
        multiplier: 1,
        label: "Flat 5% Direct Cashback",
        capId: "sbi-cb-cap",
      },
      {
        merchant: "apple",
        multiplier: 1,
        label: "Flat 5% Direct Cashback",
        capId: "sbi-cb-cap",
      },
    ],
    monthlyCaps: [
      {
        id: "sbi-cb-cap",
        label: "5% Online Cashback Cap",
        maxPointsPerMonth: 5000,
        fallbackMultiplier: 0.2,
      },
    ],
    tierThresholds: [],
    milestones: [
      {
        spendThreshold: 200000,
        bonusPoints: 0,
        voucherValue: 999,
        label: "₹2L Annual Spend • Fee waiver",
      },
    ],
    transferPartners: [
      {
        name: "Direct Statement Credit",
        ratio: 1.0,
        valuePerPartnerUnit: 1.0,
        bestFor: "Automatic monthly statement offset",
      },
    ],
    perks: [
      "Flat 5% cashback on nearly all online merchants",
      "Zero portal lock-in or voucher hoops",
      "₹5,000/month cap covers ₹1L online spend",
      "₹999 fee waived at ₹2L annual spend",
    ],
    aesthetic: {
      theme: "cobalt-matte",
      primaryHex: "#122B6B",
      secondaryHex: "#080C14",
      accentHex: "#60A5FA",
      textHex: "#E3EEFF",
      chipTone: "silver",
      finish: "Electric Cobalt & Matte Black",
    },
    officialUrl:
      "https://www.sbicard.com/en/personal/credit-cards/rewards/cashback-sbi-card.page",
    mitcUrl:
      "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/personal/credit-cards/rewards/cashback-sbi-card-tnc.pdf",
    lastSyncedAt: HOURS_AGO(14),
    lastSyncStatus: "verified",
    lastFour: "6190",
    holderName: "AARAV MEHTA",
  },
  {
    id: "jp-morgan-reserve",
    slug: "jp-morgan-reserve",
    name: "J.P. Morgan Reserve",
    issuer: "J.P. Morgan",
    region: "US",
    currency: "USD",
    network: "VISA_INFINITE",
    tier: "Palladium Private Client",
    annualFee: 550,
    annualFeeWaiverSpend: null,
    annualCredits: 300,
    rewardUnit: "UR Points",
    baseRatePoints: 1,
    spendUnit: 1,
    pointValueBaseline: 0.015,
    forexMarkupPct: 0.0,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 3,
        label: "3X travel worldwide",
      },
      {
        category: "dining",
        multiplier: 3,
        label: "3X dining worldwide",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "1X base UR points",
      },
      {
        category: "fuel_utilities",
        multiplier: 1,
        label: "1X base UR points",
      },
      {
        category: "international_forex",
        multiplier: 3,
        label: "3X travel/dining • 0% FX fee",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "1X base UR points",
      },
    ],
    merchantRules: [
      {
        merchant: "uber",
        multiplier: 3,
        label: "3X Transit & Rideshare",
      },
      {
        merchant: "taj",
        multiplier: 3,
        label: "3X Luxury Hotel Collection",
      },
    ],
    monthlyCaps: [],
    tierThresholds: [],
    milestones: [],
    transferPartners: [
      {
        name: "World of Hyatt",
        ratio: 1.0,
        valuePerPartnerUnit: 0.021,
        bestFor: "2.1¢+ luxury hotel value",
      },
      {
        name: "Air Canada Aeroplan",
        ratio: 1.0,
        valuePerPartnerUnit: 0.018,
        bestFor: "International business awards",
      },
      {
        name: "United MileagePlus",
        ratio: 1.0,
        valuePerPartnerUnit: 0.015,
        bestFor: "Star Alliance + United Club",
      },
      {
        name: "Chase Travel Portal",
        ratio: 1.0,
        valuePerPartnerUnit: 0.015,
        bestFor: "1.5¢ guaranteed boost",
      },
    ],
    perks: [
      "Complimentary United Club membership ($650 value)",
      "$300 automatic annual travel credit",
      "1.5¢ minimum Chase Travel redemption floor",
      "Laser-etched solid palladium metal card",
    ],
    aesthetic: {
      theme: "palladium-metal",
      primaryHex: "#313338",
      secondaryHex: "#151618",
      accentHex: "#E4E4E7",
      textHex: "#F4F4F5",
      chipTone: "silver",
      finish: "Laser-Etched Palladium",
    },
    officialUrl: "https://www.jpmorgan.com/private-bank/credit-cards",
    mitcUrl:
      "https://www.chase.com/personal/credit-cards/education/basics/chase-sapphire-reserve-guide",
    lastSyncedAt: HOURS_AGO(4),
    lastSyncStatus: "verified",
    lastFour: "9901",
    holderName: "AARAV MEHTA",
  },
  {
    id: "chase-sapphire-reserve",
    slug: "chase-sapphire-reserve",
    name: "Chase Sapphire Reserve",
    issuer: "Chase",
    region: "US",
    currency: "USD",
    network: "VISA_INFINITE",
    tier: "Global Travel Metal",
    annualFee: 550,
    annualFeeWaiverSpend: null,
    annualCredits: 300,
    rewardUnit: "UR Points",
    baseRatePoints: 1,
    spendUnit: 1,
    pointValueBaseline: 0.015,
    forexMarkupPct: 0.0,
    forexNetRebatePct: 0,
    categoryRules: [
      {
        category: "flights_hotels",
        multiplier: 10,
        label: "10X hotels & cars via Chase Travel",
      },
      {
        category: "dining",
        multiplier: 3,
        label: "3X dining worldwide",
      },
      {
        category: "online_shopping",
        multiplier: 1,
        label: "1X base UR points",
      },
      {
        category: "fuel_utilities",
        multiplier: 1,
        label: "1X base UR points",
      },
      {
        category: "international_forex",
        multiplier: 3,
        label: "3X travel/dining • 0% FX fee",
      },
      {
        category: "general_offline",
        multiplier: 1,
        label: "1X base UR points",
      },
    ],
    merchantRules: [
      {
        merchant: "uber",
        multiplier: 3,
        label: "3X Transit & Rideshare",
      },
      {
        merchant: "taj",
        multiplier: 10,
        label: "10X Chase Travel Hotels",
      },
    ],
    monthlyCaps: [],
    tierThresholds: [],
    milestones: [],
    transferPartners: [
      {
        name: "World of Hyatt",
        ratio: 1.0,
        valuePerPartnerUnit: 0.021,
        bestFor: "Highest average UR value",
      },
      {
        name: "Air Canada Aeroplan",
        ratio: 1.0,
        valuePerPartnerUnit: 0.018,
        bestFor: "Star Alliance business class",
      },
      {
        name: "United MileagePlus",
        ratio: 1.0,
        valuePerPartnerUnit: 0.015,
        bestFor: "Seamless domestic award pool",
      },
      {
        name: "Chase Travel Portal",
        ratio: 1.0,
        valuePerPartnerUnit: 0.015,
        bestFor: "1.5¢ guaranteed value",
      },
    ],
    perks: [
      "10X on hotels & car rentals through Chase Travel",
      "$300 automatic annual travel credit",
      "1:1 instant transfers to Hyatt, United & Aeroplan",
      "0% foreign transaction fees worldwide",
    ],
    aesthetic: {
      theme: "sapphire-metallic",
      primaryHex: "#0E2D4D",
      secondaryHex: "#071627",
      accentHex: "#93C5FD",
      textHex: "#E0F2FE",
      chipTone: "silver",
      finish: "Sapphire Blue Metallic",
    },
    officialUrl:
      "https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve",
    mitcUrl:
      "https://sites.chase.com/services/creatives/pricingandterms.html/content/dam/pricingandterms/LGC56029.html",
    lastSyncedAt: HOURS_AGO(2),
    lastSyncStatus: "verified",
    lastFour: "4428",
    holderName: "AARAV MEHTA",
  },
];

export const INITIAL_CHANGELOG: RewardChangelogEntry[] = [
  {
    id: "chg-1",
    cardId: "axis-magnus-burgundy",
    cardName: "Axis Magnus Burgundy",
    severity: "devaluation",
    fieldChanged: "transfer_partners.group_a_cap",
    title: "Group A Partner Transfer Ceiling Active",
    summary:
      "Annual transfer limit enforced across Accor, KrisFlyer & Air India while preserving the 5:4 Burgundy ratio.",
    previousValue: "Unlimited annual transfers",
    newValue: "200,000 EDGE Rewards / yr",
    sourceUrl:
      "https://www.axisbank.com/retail/cards/credit-card/axis-bank-magnus-credit-card",
    confidenceScore: 0.96,
    detectedAt: HOURS_AGO(2),
  },
  {
    id: "chg-2",
    cardId: "hdfc-infinia-metal",
    cardName: "HDFC Infinia Metal",
    severity: "cap_change",
    fieldChanged: "monthly_caps.smartbuy",
    title: "SmartBuy 15,000 RP Monthly Cap Confirmed",
    summary:
      "Automated MITC check verified 5X flights / 10X hotels accelerated earn remains capped at 15,000 RP per calendar month.",
    previousValue: "15,000 RP / month",
    newValue: "15,000 RP / month (verified)",
    sourceUrl:
      "https://www.hdfcbank.com/personal/pay/cards/credit-cards/infinia-credit-card",
    confidenceScore: 0.99,
    detectedAt: HOURS_AGO(6),
  },
  {
    id: "chg-3",
    cardId: "sbi-cashback",
    cardName: "SBI Cashback Card",
    severity: "upgrade",
    fieldChanged: "merchant_rules.online",
    title: "5% Online Cashback Cap Intact",
    summary:
      "Official product page confirmed ₹5,000/month cap across Amazon, Swiggy, Apple India & online retail.",
    previousValue: "₹5,000 / month",
    newValue: "₹5,000 / month (active)",
    sourceUrl:
      "https://www.sbicard.com/en/personal/credit-cards/rewards/cashback-sbi-card.page",
    confidenceScore: 0.95,
    detectedAt: HOURS_AGO(14),
  },
];

export const DEFAULT_WALLET_IDS: string[] = [
  "hdfc-infinia-metal",
  "axis-magnus-burgundy",
  "axis-atlas",
  "amex-platinum-travel",
  "icici-emeralde-private-metal",
  "sbi-cashback",
  "jp-morgan-reserve",
  "chase-sapphire-reserve",
];

export const DEFAULT_UTILIZATION: Record<string, WalletUtilization> = {
  "hdfc-infinia-metal": {
    monthlySpendUsed: 68000,
    monthlyPointsUsed: 9400,
    annualSpendUsed: 640000,
    selectedPartnerName: "SmartBuy Flights & Hotels",
  },
  "axis-magnus-burgundy": {
    monthlySpendUsed: 118000,
    monthlyPointsUsed: 7080,
    annualSpendUsed: 1120000,
    selectedPartnerName: "Accor Live Limitless",
  },
  "axis-atlas": {
    monthlySpendUsed: 84000,
    monthlyPointsUsed: 4200,
    annualSpendUsed: 590000,
    selectedPartnerName: "Accor Live Limitless",
  },
  "amex-platinum-travel": {
    monthlySpendUsed: 29000,
    monthlyPointsUsed: 1740,
    annualSpendUsed: 310000,
    selectedPartnerName: "Marriott Bonvoy",
  },
  "icici-emeralde-private-metal": {
    monthlySpendUsed: 52000,
    monthlyPointsUsed: 4680,
    annualSpendUsed: 480000,
    selectedPartnerName: "iShop Flights & Hotels",
  },
  "sbi-cashback": {
    monthlySpendUsed: 64000,
    monthlyPointsUsed: 3200,
    annualSpendUsed: 390000,
    selectedPartnerName: "Direct Statement Credit",
  },
  "jp-morgan-reserve": {
    monthlySpendUsed: 2400,
    monthlyPointsUsed: 4800,
    annualSpendUsed: 26500,
    selectedPartnerName: "World of Hyatt",
  },
  "chase-sapphire-reserve": {
    monthlySpendUsed: 3100,
    monthlyPointsUsed: 12400,
    annualSpendUsed: 34200,
    selectedPartnerName: "World of Hyatt",
  },
};

export function formatMoney(
  amount: number,
  currency: "INR" | "USD",
  decimals = 0
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatNumber(value: number, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
