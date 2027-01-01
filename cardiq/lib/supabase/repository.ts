import { FLAGSHIP_CARDS, INITIAL_CHANGELOG } from "../cards/catalog";
import type {
  CardAesthetic,
  CategoryRule,
  CreditCard,
  MerchantRule,
  MilestoneRule,
  MonthlyCapRule,
  RewardChangelogEntry,
  TierThresholdRule,
  TransferPartner,
} from "../types";
import { getSupabaseServerClient } from "./server";

interface CardRow {
  id: string;
  slug: string;
  name: string;
  issuer: string;
  region: CreditCard["region"];
  currency: CreditCard["currency"];
  network: CreditCard["network"];
  tier: string;
  annual_fee: number | string;
  annual_fee_waiver_spend: number | string | null;
  annual_credits: number | string;
  reward_unit: string;
  base_rate_points: number | string;
  spend_unit: number | string;
  point_value_baseline: number | string;
  forex_markup_pct: number | string;
  forex_net_rebate_pct: number | string;
  category_rules: CategoryRule[];
  merchant_rules: MerchantRule[];
  monthly_caps: MonthlyCapRule[];
  tier_thresholds: TierThresholdRule[];
  milestones: MilestoneRule[];
  transfer_partners: TransferPartner[];
  perks: string[];
  aesthetic: CardAesthetic;
  official_url: string;
  mitc_url: string | null;
  last_synced_at: string;
  last_sync_status: string;
}

interface ChangelogRow {
  id: string;
  card_id: string;
  severity: RewardChangelogEntry["severity"];
  field_changed: string;
  title: string;
  summary: string;
  previous_value: string | null;
  new_value: string | null;
  source_url: string;
  confidence_score: number | string;
  detected_at: string;
}

// In-memory store keeps live sync diffs visible even when running without Supabase keys
const runtimeState: {
  cards: CreditCard[];
  changelog: RewardChangelogEntry[];
} = {
  cards: FLAGSHIP_CARDS.map((card) => ({ ...card })),
  changelog: INITIAL_CHANGELOG.map((entry) => ({ ...entry })),
};

function mapCardRow(row: CardRow): CreditCard {
  const fallback = FLAGSHIP_CARDS.find((c) => c.id === row.id);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    issuer: row.issuer,
    region: row.region,
    currency: row.currency,
    network: row.network,
    tier: row.tier,
    annualFee: Number(row.annual_fee),
    annualFeeWaiverSpend:
      row.annual_fee_waiver_spend === null
        ? null
        : Number(row.annual_fee_waiver_spend),
    annualCredits: Number(row.annual_credits ?? 0),
    rewardUnit: row.reward_unit,
    baseRatePoints: Number(row.base_rate_points),
    spendUnit: Number(row.spend_unit),
    pointValueBaseline: Number(row.point_value_baseline),
    forexMarkupPct: Number(row.forex_markup_pct),
    forexNetRebatePct: Number(row.forex_net_rebate_pct ?? 0),
    categoryRules: row.category_rules ?? [],
    merchantRules: row.merchant_rules ?? [],
    monthlyCaps: row.monthly_caps ?? [],
    tierThresholds: row.tier_thresholds ?? [],
    milestones: row.milestones ?? [],
    transferPartners: row.transfer_partners ?? [],
    perks: row.perks ?? [],
    aesthetic: row.aesthetic,
    officialUrl: row.official_url,
    mitcUrl: row.mitc_url ?? fallback?.mitcUrl ?? row.official_url,
    lastSyncedAt: row.last_synced_at,
    lastSyncStatus:
      row.last_sync_status === "devalued"
        ? "devalued"
        : row.last_sync_status === "pending"
        ? "pending"
        : "verified",
    lastFour: fallback?.lastFour ?? "4028",
    holderName: fallback?.holderName ?? "CARD MEMBER",
  };
}

export async function listCards(): Promise<{
  cards: CreditCard[];
  source: "supabase" | "seed-store";
}> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .order("annual_fee", { ascending: false });

    if (!error && data && data.length > 0) {
      return {
        cards: (data as CardRow[]).map(mapCardRow),
        source: "supabase",
      };
    }
  }
  return {
    cards: runtimeState.cards.map((card) => ({ ...card })),
    source: "seed-store",
  };
}

export async function listChangelog(
  limit = 20
): Promise<RewardChangelogEntry[]> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("reward_changelog")
      .select("*")
      .order("detected_at", { ascending: false })
      .limit(limit);

    if (!error && data && data.length > 0) {
      const { cards } = await listCards();
      const cardNames = new Map(cards.map((c) => [c.id, c.name]));
      return (data as ChangelogRow[]).map((row) => ({
        id: row.id,
        cardId: row.card_id,
        cardName: cardNames.get(row.card_id) ?? row.card_id,
        severity: row.severity,
        fieldChanged: row.field_changed,
        title: row.title,
        summary: row.summary,
        previousValue: row.previous_value ?? "—",
        newValue: row.new_value ?? "—",
        sourceUrl: row.source_url,
        confidenceScore: Number(row.confidence_score),
        detectedAt: row.detected_at,
      }));
    }
  }
  return runtimeState.changelog.slice(0, limit);
}

export async function updateCardSyncMetadata(
  cardId: string,
  updates: Partial<CreditCard>,
  newEntries: RewardChangelogEntry[]
): Promise<void> {
  // Always update in-memory mirror for immediate UI reflection
  runtimeState.cards = runtimeState.cards.map((card) =>
    card.id === cardId
      ? {
          ...card,
          ...updates,
          lastSyncedAt: updates.lastSyncedAt ?? new Date().toISOString(),
        }
      : card
  );

  if (newEntries.length > 0) {
    runtimeState.changelog = [...newEntries, ...runtimeState.changelog].slice(
      0,
      50
    );
  }

  const supabase = getSupabaseServerClient(true);
  if (!supabase) return;

  await supabase
    .from("cards")
    .update({
      annual_fee: updates.annualFee,
      base_rate_points: updates.baseRatePoints,
      point_value_baseline: updates.pointValueBaseline,
      monthly_caps: updates.monthlyCaps,
      category_rules: updates.categoryRules,
      last_synced_at: updates.lastSyncedAt ?? new Date().toISOString(),
      last_sync_status: updates.lastSyncStatus ?? "verified",
    })
    .eq("id", cardId);

  if (newEntries.length > 0) {
    await supabase.from("reward_changelog").insert(
      newEntries.map((entry) => ({
        card_id: entry.cardId,
        severity: entry.severity,
        field_changed: entry.fieldChanged,
        title: entry.title,
        summary: entry.summary,
        previous_value: entry.previousValue,
        new_value: entry.newValue,
        source_url: entry.sourceUrl,
        confidence_score: entry.confidenceScore,
        detected_at: entry.detectedAt,
      }))
    );
  }
}
