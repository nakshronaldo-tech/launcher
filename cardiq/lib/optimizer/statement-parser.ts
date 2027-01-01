import type {
  CreditCard,
  CurrencyCode,
  FxRatePayload,
  MerchantId,
  ParsedTransaction,
  SpendCategory,
  StatementParseResult,
} from "../types";
import { calculateCardReward } from "./calculator";

export interface RawTransactionInput {
  date: string;
  merchant: string;
  amount: number;
  currency?: CurrencyCode;
  isForeign?: boolean;
}

const CATEGORY_KEYWORDS: Array<{ category: SpendCategory; keywords: string[] }> = [
  {
    category: "flights_hotels",
    keywords: [
      "air",
      "indigo",
      "vistara",
      "emirates",
      "singapore airlines",
      "flight",
      "hotel",
      "taj",
      "marriott",
      "hyatt",
      "airbnb",
      "makemytrip",
      "cleartrip",
      "smartbuy",
      "booking.com",
      "delta",
      "united",
      "expedia",
    ],
  },
  {
    category: "dining",
    keywords: [
      "swiggy",
      "zomato",
      "restaurant",
      "cafe",
      "starbucks",
      "bistro",
      "dining",
      "bar",
      "doordash",
      "ubereats",
      "nobu",
      "olive",
      "eazydiner",
    ],
  },
  {
    category: "online_shopping",
    keywords: [
      "amazon",
      "flipkart",
      "apple",
      "myntra",
      "nykaa",
      "croma",
      "gyftr",
      "shopify",
      "stripe",
      "nike",
      "zara",
      "best buy",
      "target",
    ],
  },
  {
    category: "fuel_utilities",
    keywords: [
      "shell",
      "hpcl",
      "bpcl",
      "iocl",
      "fuel",
      "petrol",
      "electricity",
      "bescom",
      "tata power",
      "airtel",
      "jio",
      "broadband",
      "gas",
      "water",
    ],
  },
  {
    category: "international_forex",
    keywords: [
      "london",
      "paris",
      "dubai",
      "tokyo",
      "singapore",
      "usd",
      "eur",
      "gbp",
      "forex",
      "intl",
      "duty free",
      "harrods",
      "saks",
    ],
  },
];

export function categorizeMerchant(
  merchant: string,
  isForeign = false
): SpendCategory {
  if (isForeign) return "international_forex";
  const lower = merchant.toLowerCase();
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.category;
    }
  }
  return "general_offline";
}

export function detectMerchantId(merchant: string): MerchantId {
  const lower = merchant.toLowerCase();
  if (lower.includes("smartbuy") || lower.includes("gyftr")) return "smartbuy";
  if (lower.includes("amazon")) return "amazon";
  if (lower.includes("apple") || lower.includes("imagine")) return "apple";
  if (lower.includes("taj")) return "taj";
  if (lower.includes("swiggy")) return "swiggy";
  if (lower.includes("uber")) return "uber";
  return "none";
}

export function analyzeTransactions(params: {
  rawTransactions: RawTransactionInput[];
  filename: string;
  currency: CurrencyCode;
  cards: CreditCard[];
  fx: FxRatePayload;
  assumedActualCardId?: string;
  parserEngine: StatementParseResult["parserEngine"];
}): StatementParseResult {
  const {
    rawTransactions,
    filename,
    currency,
    cards,
    fx,
    assumedActualCardId,
    parserEngine,
  } = params;

  const fallbackCard =
    cards.find((c) => c.id === assumedActualCardId) ??
    cards.find((c) => c.id === "sbi-cashback") ??
    cards[0];

  const categoryTotals: Record<SpendCategory, number> = {
    flights_hotels: 0,
    dining: 0,
    online_shopping: 0,
    fuel_utilities: 0,
    international_forex: 0,
    general_offline: 0,
  };

  let totalSpend = 0;
  let actualRewardsValue = 0;
  let optimalRewardsValue = 0;

  const transactions: ParsedTransaction[] = rawTransactions
    .filter((tx) => Number.isFinite(tx.amount) && tx.amount > 0)
    .map((tx, idx) => {
      const category = categorizeMerchant(tx.merchant, tx.isForeign);
      const merchantId = detectMerchantId(tx.merchant);
      categoryTotals[category] += tx.amount;
      totalSpend += tx.amount;

      // Baseline assumed card return (simulating a user putting most spends on a single mediocre card)
      const actualEval = calculateCardReward({
        card: fallbackCard,
        spendAmount: tx.amount,
        displayCurrency: currency,
        category,
        merchant: merchantId,
        fx,
        utilization: {
          monthlySpendUsed: 95000,
          monthlyPointsUsed: 4600,
          annualSpendUsed: 300000,
        },
        inWallet: true,
      });

      // Optimal card across entire catalog
      let bestEval = actualEval;
      for (const candidate of cards) {
        const evalCandidate = calculateCardReward({
          card: candidate,
          spendAmount: tx.amount,
          displayCurrency: currency,
          category,
          merchant: merchantId,
          fx,
          utilization: {
            monthlySpendUsed: 0,
            monthlyPointsUsed: 0,
            annualSpendUsed: 0,
          },
          inWallet: true,
        });
        if (evalCandidate.netValueDisplay > bestEval.netValueDisplay) {
          bestEval = evalCandidate;
        }
      }

      const actualVal = Math.max(0, actualEval.netValueDisplay);
      const optimalVal = Math.max(actualVal, bestEval.netValueDisplay);
      const missedVal = Math.max(0, optimalVal - actualVal);

      actualRewardsValue += actualVal;
      optimalRewardsValue += optimalVal;

      return {
        id: `tx-${idx + 1}`,
        date: tx.date,
        merchant: tx.merchant,
        amount: tx.amount,
        currency,
        category,
        isForeign: Boolean(tx.isForeign || category === "international_forex"),
        actualCardId: fallbackCard.id,
        actualReturnValue: actualVal,
        recommendedCardId: bestEval.card.id,
        recommendedCardName: bestEval.card.name,
        optimalReturnValue: optimalVal,
        missedValue: missedVal,
        effectiveReturnPct: bestEval.effectiveReturnPct,
      };
    });

  const statementMonth =
    transactions[0]?.date?.slice(0, 7) ?? new Date().toISOString().slice(0, 7);

  return {
    filename,
    currency,
    statementMonth,
    parserEngine,
    totalSpend,
    actualRewardsValue,
    optimalRewardsValue,
    missedRewardsValue: Math.max(0, optimalRewardsValue - actualRewardsValue),
    categoryTotals,
    transactions,
  };
}

export function parseCsvStatementText(text: string): RawTransactionInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const results: RawTransactionInput[] = [];
  for (const line of lines) {
    // Skip header row
    if (/date|merchant|description|amount/i.test(line) && !/\d{2,}/.test(line)) {
      continue;
    }

    const parts = line
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((p) => p.replace(/^"|"$/g, "").trim());

    if (parts.length < 3) continue;
    const rawDate = parts[0];
    const merchant = parts[1];
    const amountRaw = parts[2].replace(/[₹$,\s]/g, "");
    const amount = Number.parseFloat(amountRaw);
    const isForeign =
      /forex|intl|usd|eur|gbp|international/i.test(line) ||
      (parts[3] ? /true|yes|intl|forex/i.test(parts[3]) : false);

    if (merchant && Number.isFinite(amount) && amount > 0) {
      results.push({
        date: rawDate || new Date().toISOString().slice(0, 10),
        merchant,
        amount,
        isForeign,
      });
    }
  }
  return results;
}

export function extractTextLinesFromPdfBuffer(buffer: Buffer): string[] {
  const raw = buffer.toString("latin1");
  const matches = raw.match(/\(([^()]{4,120})\)/g) ?? [];
  const cleaned = matches
    .map((token) =>
      token
        .slice(1, -1)
        .replace(/\\([()\\])/g, "$1")
        .replace(/[^\x20-\x7E]/g, " ")
        .trim()
    )
    .filter((str) => str.length >= 4);

  return cleaned;
}

export function extractTransactionsFromUnstructuredLines(
  lines: string[]
): RawTransactionInput[] {
  const results: RawTransactionInput[] = [];
  const dateRegex = /(\d{4}-\d{2}-\d{2}|\d{2}[\/\-]\d{2}[\/\-]\d{2,4})/;
  const amountRegex = /(?:₹|INR|\$|USD)?\s?(\d{1,3}(?:,\d{2,3})*(?:\.\d{1,2})?|\d{2,7}(?:\.\d{1,2})?)/g;

  for (const line of lines) {
    const dateMatch = line.match(dateRegex);
    const amounts = Array.from(line.matchAll(amountRegex))
      .map((m) => Number.parseFloat(m[1].replace(/,/g, "")))
      .filter((n) => Number.isFinite(n) && n >= 100 && n <= 2500000);

    if (!amounts.length) continue;
    const amount = amounts[amounts.length - 1];
    const merchant = line
      .replace(dateRegex, "")
      .replace(amountRegex, "")
      .replace(/[^a-zA-Z0-9\s.&'-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (merchant.length >= 3) {
      results.push({
        date: dateMatch?.[1] ?? new Date().toISOString().slice(0, 10),
        merchant,
        amount,
        isForeign: /usd|eur|gbp|intl|forex|dubai|london|singapore/i.test(line),
      });
    }
  }
  return results;
}

export const SAMPLE_INR_TRANSACTIONS: RawTransactionInput[] = [
  { date: "2026-12-03", merchant: "SmartBuy Air India DEL-BLR", amount: 24800 },
  { date: "2026-12-05", merchant: "Taj Lands End Mumbai", amount: 46500 },
  { date: "2026-12-08", merchant: "Apple India Online Store", amount: 89900 },
  { date: "2026-12-11", merchant: "Amazon India GyFTR", amount: 32000 },
  { date: "2026-12-14", merchant: "Swiggy Instamart & Dining", amount: 9400 },
  { date: "2026-12-17", merchant: "Singapore Airlines SIN Intl", amount: 64200, isForeign: true },
  { date: "2026-12-20", merchant: "Uber Premier Airport", amount: 3850 },
  { date: "2026-12-22", merchant: "Olive Bar & Kitchen", amount: 11200 },
  { date: "2026-12-24", merchant: "Shell V-Power Fuel Station", amount: 6400 },
  { date: "2026-12-27", merchant: "Dubai Duty Free USD Forex", amount: 28500, isForeign: true },
];

export const SAMPLE_USD_TRANSACTIONS: RawTransactionInput[] = [
  { date: "2026-12-02", merchant: "Chase Travel Park Hyatt Tokyo", amount: 2450 },
  { date: "2026-12-06", merchant: "Nobu Downtown Dining", amount: 385 },
  { date: "2026-12-09", merchant: "Apple Store Fifth Ave", amount: 1699 },
  { date: "2026-12-12", merchant: "United Airlines Business Upgrade", amount: 1120 },
  { date: "2026-12-15", merchant: "Uber Rideshare NYC", amount: 164 },
  { date: "2026-12-18", merchant: "Harrods London GBP Forex", amount: 890, isForeign: true },
  { date: "2026-12-21", merchant: "Amazon Prime Electronics", amount: 640 },
];
