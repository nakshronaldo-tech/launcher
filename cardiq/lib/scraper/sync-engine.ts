import { listCards, updateCardSyncMetadata } from "../supabase/repository";
import type {
  CreditCard,
  RewardChangelogEntry,
  SyncRunSummary,
} from "../types";
import { scrapeOfficialBankPage } from "./html-extractor";
import { parseTermsWithLlm } from "./llm-parser";

function diffCardTerms(
  card: CreditCard,
  extracted: Awaited<ReturnType<typeof parseTermsWithLlm>>
): RewardChangelogEntry[] {
  const entries: RewardChangelogEntry[] = [];
  const now = new Date().toISOString();

  if (extracted.annualFee !== card.annualFee) {
    const isIncrease = extracted.annualFee > card.annualFee;
    entries.push({
      id: `sync-${card.id}-fee-${Date.now()}`,
      cardId: card.id,
      cardName: card.name,
      severity: isIncrease ? "fee_change" : "upgrade",
      fieldChanged: "annual_fee",
      title: isIncrease ? "Annual Fee Increase Detected" : "Annual Fee Reduced",
      summary: `Official page reflects updated annual fee for ${card.name}.`,
      previousValue: `${card.currency} ${card.annualFee.toLocaleString()}`,
      newValue: `${card.currency} ${extracted.annualFee.toLocaleString()}`,
      sourceUrl: card.officialUrl,
      confidenceScore: extracted.confidenceScore,
      detectedAt: now,
    });
  }

  const currentBaseRatio = card.baseRatePoints / card.spendUnit;
  const newBaseRatio = extracted.baseRatePoints / extracted.spendUnit;
  if (Math.abs(newBaseRatio - currentBaseRatio) > 0.001) {
    const isDeval = newBaseRatio < currentBaseRatio;
    entries.push({
      id: `sync-${card.id}-base-${Date.now()}`,
      cardId: card.id,
      cardName: card.name,
      severity: isDeval ? "devaluation" : "upgrade",
      fieldChanged: "base_rate_points",
      title: isDeval ? "Base Earn Rate Devaluation" : "Base Earn Rate Upgrade",
      summary: extracted.summary,
      previousValue: `${card.baseRatePoints} ${card.rewardUnit} / ${card.spendUnit}`,
      newValue: `${extracted.baseRatePoints} ${card.rewardUnit} / ${extracted.spendUnit}`,
      sourceUrl: card.officialUrl,
      confidenceScore: extracted.confidenceScore,
      detectedAt: now,
    });
  }

  if (Math.abs(extracted.forexMarkupPct - card.forexMarkupPct) > 0.05) {
    const isDeval = extracted.forexMarkupPct > card.forexMarkupPct;
    entries.push({
      id: `sync-${card.id}-fx-${Date.now()}`,
      cardId: card.id,
      cardName: card.name,
      severity: isDeval ? "devaluation" : "upgrade",
      fieldChanged: "forex_markup_pct",
      title: "Forex Markup Changed",
      summary: `Updated foreign exchange markup parsed from bank terms.`,
      previousValue: `${card.forexMarkupPct}%`,
      newValue: `${extracted.forexMarkupPct}%`,
      sourceUrl: card.officialUrl,
      confidenceScore: extracted.confidenceScore,
      detectedAt: now,
    });
  }

  for (const extractedCap of extracted.monthlyCaps) {
    const existingCap = card.monthlyCaps.find((c) => c.id === extractedCap.id);
    if (
      existingCap?.maxPointsPerMonth &&
      extractedCap.maxPointsPerMonth &&
      existingCap.maxPointsPerMonth !== extractedCap.maxPointsPerMonth
    ) {
      entries.push({
        id: `sync-${card.id}-cap-${Date.now()}`,
        cardId: card.id,
        cardName: card.name,
        severity:
          extractedCap.maxPointsPerMonth < existingCap.maxPointsPerMonth
            ? "devaluation"
            : "cap_change",
        fieldChanged: `monthly_caps.${extractedCap.id}`,
        title: `${existingCap.label} Revised`,
        summary: extracted.summary,
        previousValue: `${existingCap.maxPointsPerMonth.toLocaleString()} ${card.rewardUnit}/mo`,
        newValue: `${extractedCap.maxPointsPerMonth.toLocaleString()} ${card.rewardUnit}/mo`,
        sourceUrl: card.officialUrl,
        confidenceScore: extracted.confidenceScore,
        detectedAt: now,
      });
    }
  }

  return entries;
}

export async function runRewardSyncPipeline(
  triggerSource: "cron" | "manual" = "manual"
): Promise<SyncRunSummary> {
  const { cards } = await listCards();
  const allChanges: RewardChangelogEntry[] = [];
  const providersUsed = new Set<string>();

  for (const card of cards) {
    const scraped = await scrapeOfficialBankPage(card.officialUrl, card.name);
    providersUsed.add(scraped.provider);

    const extracted = await parseTermsWithLlm(card, scraped.content);
    const diffs = diffCardTerms(card, extracted);

    if (diffs.length > 0) {
      allChanges.push(...diffs);
    }

    const hasDevaluation = diffs.some((d) => d.severity === "devaluation");
    await updateCardSyncMetadata(
      card.id,
      {
        annualFee: extracted.annualFee,
        baseRatePoints: extracted.baseRatePoints,
        spendUnit: extracted.spendUnit,
        forexMarkupPct: extracted.forexMarkupPct,
        lastSyncedAt: new Date().toISOString(),
        lastSyncStatus: hasDevaluation
          ? "devalued"
          : card.lastSyncStatus === "devalued"
          ? "devalued"
          : "verified",
      },
      diffs
    );
  }

  const providerLabel = Array.from(providersUsed).join(" + ") || "snapshot";

  return {
    id: `run-${Date.now()}`,
    triggerSource,
    status: "completed",
    cardsChecked: cards.length,
    changesFound: allChanges.length,
    providerUsed: providerLabel,
    completedAt: new Date().toISOString(),
    changes: allChanges,
  };
}
