export type CardRegion = "IN" | "US" | "GLOBAL";
export type RegionFilter = "ALL" | "IN" | "US";
export type CurrencyCode = "INR" | "USD";
export type CardNetwork =
  | "VISA_INFINITE"
  | "MASTERCARD_WORLD_ELITE"
  | "AMEX"
  | "VISA_SIGNATURE";

export type SpendCategory =
  | "flights_hotels"
  | "dining"
  | "online_shopping"
  | "fuel_utilities"
  | "international_forex"
  | "general_offline";

export type MerchantId =
  | "none"
  | "smartbuy"
  | "amazon"
  | "apple"
  | "taj"
  | "swiggy"
  | "uber";

export type ChangelogSeverity =
  | "devaluation"
  | "upgrade"
  | "cap_change"
  | "fee_change"
  | "info";

export interface CategoryRule {
  category: SpendCategory;
  multiplier: number;
  label: string;
  capId?: string;
  note?: string;
}

export interface MerchantRule {
  merchant: Exclude<MerchantId, "none">;
  multiplier: number;
  label: string;
  capId?: string;
}

export interface MonthlyCapRule {
  id: string;
  label: string;
  maxPointsPerMonth?: number;
  maxSpendPerMonth?: number;
  fallbackMultiplier: number;
}

export interface TierThresholdRule {
  thresholdMonthly: number;
  belowRatePerUnit: number;
  aboveRatePerUnit: number;
  label: string;
}

export interface MilestoneRule {
  spendThreshold: number;
  bonusPoints: number;
  voucherValue: number;
  label: string;
}

export interface TransferPartner {
  name: string;
  ratio: number; // partner units per 1 card reward unit
  valuePerPartnerUnit: number; // in card's native currency
  bestFor: string;
}

export interface CardAesthetic {
  theme: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  textHex: string;
  chipTone: "gold" | "silver" | "bronze";
  finish: string;
}

export interface CreditCard {
  id: string;
  slug: string;
  name: string;
  issuer: string;
  region: CardRegion;
  currency: CurrencyCode;
  network: CardNetwork;
  tier: string;
  annualFee: number;
  annualFeeWaiverSpend: number | null;
  annualCredits: number;
  rewardUnit: string;
  baseRatePoints: number;
  spendUnit: number;
  pointValueBaseline: number;
  forexMarkupPct: number;
  forexNetRebatePct: number;
  categoryRules: CategoryRule[];
  merchantRules: MerchantRule[];
  monthlyCaps: MonthlyCapRule[];
  tierThresholds: TierThresholdRule[];
  milestones: MilestoneRule[];
  transferPartners: TransferPartner[];
  perks: string[];
  aesthetic: CardAesthetic;
  officialUrl: string;
  mitcUrl: string;
  lastSyncedAt: string;
  lastSyncStatus: "verified" | "devalued" | "pending";
  lastFour: string;
  holderName: string;
}

export interface WalletUtilization {
  monthlySpendUsed: number;
  monthlyPointsUsed: number;
  annualSpendUsed: number;
  selectedPartnerName?: string;
}

export interface RewardBreakdown {
  card: CreditCard;
  spendInCardCurrency: number;
  spendInDisplayCurrency: number;
  pointsEarned: number;
  acceleratedPoints: number;
  overflowBasePoints: number;
  grossValueDisplay: number;
  forexFeeDisplay: number;
  forexRebateDisplay: number;
  netValueDisplay: number;
  effectiveReturnPct: number;
  ruleLabel: string;
  capHit: boolean;
  capWarning: string | null;
  capUtilizationPct: number;
  capRemainingPoints: number | null;
  capRemainingSpendDisplay: number | null;
  tierUnlocked: boolean;
  tierHint: string | null;
  bestPartner: TransferPartner | null;
  bestPartnerValueDisplay: number;
  bestPartnerEffectivePct: number;
  inWallet: boolean;
}

export interface RewardChangelogEntry {
  id: string;
  cardId: string;
  cardName: string;
  severity: ChangelogSeverity;
  fieldChanged: string;
  title: string;
  summary: string;
  previousValue: string;
  newValue: string;
  sourceUrl: string;
  confidenceScore: number;
  detectedAt: string;
}

export interface ParsedTransaction {
  id: string;
  date: string;
  merchant: string;
  amount: number;
  currency: CurrencyCode;
  category: SpendCategory;
  isForeign: boolean;
  actualCardId: string;
  actualReturnValue: number;
  recommendedCardId: string;
  recommendedCardName: string;
  optimalReturnValue: number;
  missedValue: number;
  effectiveReturnPct: number;
}

export interface StatementParseResult {
  filename: string;
  currency: CurrencyCode;
  statementMonth: string;
  parserEngine: "csv" | "pdf-text" | "vision-llm" | "text-heuristic";
  totalSpend: number;
  actualRewardsValue: number;
  optimalRewardsValue: number;
  missedRewardsValue: number;
  categoryTotals: Record<SpendCategory, number>;
  transactions: ParsedTransaction[];
}

export interface PortfolioRecommendation {
  comboSize: 2 | 3;
  cards: CreditCard[];
  grossAnnualRewards: number;
  annualFeesTotal: number;
  annualCreditsAndWaivers: number;
  milestoneBonusValue: number;
  netAnnualValue: number;
  blendedReturnPct: number;
  assignments: Array<{
    category: SpendCategory;
    annualSpend: number;
    cardId: string;
    cardName: string;
    rewardValue: number;
    returnPct: number;
  }>;
}

export interface FxRatePayload {
  usdToInr: number;
  inrToUsd: number;
  source: string;
  fetchedAt: string;
}

export interface SyncRunSummary {
  id: string;
  triggerSource: "cron" | "manual";
  status: "completed" | "partial" | "failed";
  cardsChecked: number;
  changesFound: number;
  providerUsed: string;
  completedAt: string;
  changes: RewardChangelogEntry[];
}
