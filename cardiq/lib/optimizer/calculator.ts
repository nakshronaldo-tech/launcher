import { convertCurrency } from "../fx/rates";
import type {
  CreditCard,
  CurrencyCode,
  FxRatePayload,
  MerchantId,
  RewardBreakdown,
  SpendCategory,
  TransferPartner,
  WalletUtilization,
} from "../types";

export interface CalculationInput {
  card: CreditCard;
  spendAmount: number;
  displayCurrency: CurrencyCode;
  category: SpendCategory;
  merchant: MerchantId;
  fx: FxRatePayload;
  utilization?: WalletUtilization;
  inWallet?: boolean;
}

export function getBestTransferPartner(card: CreditCard): {
  partner: TransferPartner | null;
  valuePerCardUnit: number;
} {
  if (!card.transferPartners.length) {
    return { partner: null, valuePerCardUnit: card.pointValueBaseline };
  }

  let best = card.transferPartners[0];
  let bestVal = best.ratio * best.valuePerPartnerUnit;

  for (const partner of card.transferPartners) {
    const val = partner.ratio * partner.valuePerPartnerUnit;
    if (val > bestVal) {
      best = partner;
      bestVal = val;
    }
  }

  return {
    partner: best,
    valuePerCardUnit: Math.max(card.pointValueBaseline, bestVal),
  };
}

/**
 * Exact tiered spend calculation (e.g., Axis Magnus Burgundy:
 * 12 EDGE Rewards / ₹200 up to ₹1,50,000/month,
 * 35 EDGE Rewards / ₹200 above ₹1,50,000/month).
 */
function calculateTieredPoints(
  spendInCardCurrency: number,
  spendUnit: number,
  monthlySpendAlreadyUsed: number,
  thresholdMonthly: number,
  belowRate: number,
  aboveRate: number,
  multiplier: number
): { points: number; tierUnlocked: boolean; tierHint: string | null } {
  if (spendInCardCurrency <= 0) {
    return { points: 0, tierUnlocked: false, tierHint: null };
  }

  if (multiplier > 1) {
    // Accelerated portal spend (e.g., Travel EDGE 5X on base 12 ER/₹200 = 60 ER/₹200,
    // without falsely stacking 5x on top of the 35 ER/₹200 monthly spend tier).
    const pts = (spendInCardCurrency / spendUnit) * belowRate * multiplier;
    return {
      points: pts,
      tierUnlocked: monthlySpendAlreadyUsed + spendInCardCurrency > thresholdMonthly,
      tierHint: `Accelerated portal earns ${belowRate * multiplier} pts/${spendUnit} (does not stack with ${aboveRate} tier)`,
    };
  }

  const remainingBelow = Math.max(0, thresholdMonthly - monthlySpendAlreadyUsed);

  if (remainingBelow <= 0) {
    const pts = (spendInCardCurrency / spendUnit) * aboveRate;
    return {
      points: pts,
      tierUnlocked: true,
      tierHint: `${aboveRate} pts / ${spendUnit} unlocked`,
    };
  }

  if (spendInCardCurrency <= remainingBelow) {
    const pts = (spendInCardCurrency / spendUnit) * belowRate;
    const stillNeeded = Math.round(remainingBelow - spendInCardCurrency);
    return {
      points: pts,
      tierUnlocked: false,
      tierHint: `Spend ${stillNeeded.toLocaleString("en-IN")} more this month for ${aboveRate} pts/${spendUnit}`,
    };
  }

  // Split transaction across threshold boundary
  const belowSpend = remainingBelow;
  const aboveSpend = spendInCardCurrency - remainingBelow;
  const belowPts = (belowSpend / spendUnit) * belowRate;
  const abovePts = (aboveSpend / spendUnit) * aboveRate;

  return {
    points: belowPts + abovePts,
    tierUnlocked: true,
    tierHint: `Crossed ${thresholdMonthly.toLocaleString("en-IN")} threshold: ${Math.round(aboveSpend).toLocaleString("en-IN")} earned ${aboveRate} pts/${spendUnit}`,
  };
}

export function calculateCardReward(input: CalculationInput): RewardBreakdown {
  const {
    card,
    spendAmount,
    displayCurrency,
    category,
    merchant,
    fx,
    utilization,
    inWallet = true,
  } = input;

  const safeSpend = Math.max(0, spendAmount);
  const spendInCardCurrency = convertCurrency(
    safeSpend,
    displayCurrency,
    card.currency,
    fx
  );

  const monthlySpendUsed = utilization?.monthlySpendUsed ?? 0;
  const monthlyPointsUsed = utilization?.monthlyPointsUsed ?? 0;

  // Determine highest-precedence applicable rule (merchant > category > base)
  const merchantRule =
    merchant !== "none"
      ? card.merchantRules.find((r) => r.merchant === merchant)
      : undefined;
  const categoryRule = card.categoryRules.find((r) => r.category === category);

  let activeMultiplier = categoryRule?.multiplier ?? 1;
  let ruleLabel =
    categoryRule?.label ??
    `${card.baseRatePoints} ${card.rewardUnit} / ${card.spendUnit}`;
  let activeCapId = categoryRule?.capId;

  if (merchantRule && merchantRule.multiplier >= activeMultiplier) {
    activeMultiplier = merchantRule.multiplier;
    ruleLabel = merchantRule.label;
    activeCapId = merchantRule.capId ?? activeCapId;
  }

  const capRule = activeCapId
    ? card.monthlyCaps.find((c) => c.id === activeCapId)
    : undefined;

  let pointsEarned = 0;
  let acceleratedPoints = 0;
  let overflowBasePoints = 0;
  let capHit = false;
  let capWarning: string | null = null;
  let capUtilizationPct = 0;
  let capRemainingPoints: number | null = null;
  let capRemainingSpendDisplay: number | null = null;
  let tierUnlocked = false;
  let tierHint: string | null = null;

  // Tiered base calculation (Axis Magnus Burgundy)
  if (card.tierThresholds.length > 0 && activeMultiplier > 0) {
    const tier = card.tierThresholds[0];
    const tiered = calculateTieredPoints(
      spendInCardCurrency,
      card.spendUnit,
      monthlySpendUsed,
      tier.thresholdMonthly,
      tier.belowRatePerUnit,
      tier.aboveRatePerUnit,
      activeMultiplier
    );
    pointsEarned = tiered.points;
    acceleratedPoints = tiered.points;
    tierUnlocked = tiered.tierUnlocked;
    tierHint = tiered.tierHint;
  } else if (activeMultiplier > 0) {
    const basePtsPerCurrency = card.baseRatePoints / card.spendUnit;
    const rawPtsPerCurrency = basePtsPerCurrency * activeMultiplier;

    if (capRule?.maxPointsPerMonth) {
      const usedPts = Math.min(capRule.maxPointsPerMonth, monthlyPointsUsed);
      const remainingPts = Math.max(0, capRule.maxPointsPerMonth - usedPts);
      const prospectivePts = spendInCardCurrency * rawPtsPerCurrency;

      if (prospectivePts <= remainingPts) {
        acceleratedPoints = prospectivePts;
        pointsEarned = prospectivePts;
      } else {
        capHit = true;
        acceleratedPoints = remainingPts;
        const spendCovered =
          rawPtsPerCurrency > 0 ? remainingPts / rawPtsPerCurrency : 0;
        const overflowSpend = Math.max(0, spendInCardCurrency - spendCovered);
        overflowBasePoints =
          overflowSpend * basePtsPerCurrency * capRule.fallbackMultiplier;
        pointsEarned = acceleratedPoints + overflowBasePoints;

        const overflowDisplay = Math.round(
          convertCurrency(overflowSpend, card.currency, displayCurrency, fx)
        );
        capWarning =
          remainingPts <= 0
            ? `Monthly cap exhausted (${capRule.maxPointsPerMonth.toLocaleString()} ${card.rewardUnit}). Earning fallback base rate.`
            : `Cap hit: ${overflowDisplay.toLocaleString()} overflowed to ${capRule.fallbackMultiplier}X base rate.`;
      }

      const newTotalUsed = Math.min(
        capRule.maxPointsPerMonth,
        usedPts + acceleratedPoints
      );
      capUtilizationPct = Math.min(
        100,
        (newTotalUsed / capRule.maxPointsPerMonth) * 100
      );
      capRemainingPoints = Math.max(0, Math.round(capRule.maxPointsPerMonth - usedPts));
      capRemainingSpendDisplay = convertCurrency(
        rawPtsPerCurrency > 0 ? capRemainingPoints / rawPtsPerCurrency : 0,
        card.currency,
        displayCurrency,
        fx
      );
    } else if (capRule?.maxSpendPerMonth) {
      const usedSpend = Math.min(capRule.maxSpendPerMonth, monthlySpendUsed);
      const remainingSpend = Math.max(0, capRule.maxSpendPerMonth - usedSpend);

      if (spendInCardCurrency <= remainingSpend) {
        acceleratedPoints = spendInCardCurrency * rawPtsPerCurrency;
        pointsEarned = acceleratedPoints;
      } else {
        capHit = true;
        acceleratedPoints = remainingSpend * rawPtsPerCurrency;
        const overflowSpend = spendInCardCurrency - remainingSpend;
        overflowBasePoints =
          overflowSpend * basePtsPerCurrency * capRule.fallbackMultiplier;
        pointsEarned = acceleratedPoints + overflowBasePoints;

        const overflowDisplay = Math.round(
          convertCurrency(overflowSpend, card.currency, displayCurrency, fx)
        );
        capWarning =
          remainingSpend <= 0
            ? `Monthly accelerated spend cap exhausted. Earning base rate.`
            : `Cap hit: ${overflowDisplay.toLocaleString()} overflowed past monthly travel limit.`;
      }

      const newSpendUsed = Math.min(
        capRule.maxSpendPerMonth,
        usedSpend + Math.min(spendInCardCurrency, remainingSpend)
      );
      capUtilizationPct = Math.min(
        100,
        (newSpendUsed / capRule.maxSpendPerMonth) * 100
      );
      capRemainingSpendDisplay = convertCurrency(
        remainingSpend,
        card.currency,
        displayCurrency,
        fx
      );
    } else {
      pointsEarned = spendInCardCurrency * rawPtsPerCurrency;
      acceleratedPoints = pointsEarned;
    }
  }

  // Round display points neatly
  const roundedPoints = Math.round(pointsEarned);

  // Baseline monetary value in card currency -> convert to display currency
  const grossValueCard = pointsEarned * card.pointValueBaseline;
  const grossValueDisplay = convertCurrency(
    grossValueCard,
    card.currency,
    displayCurrency,
    fx
  );

  // Forex fees & rebates apply only to international_forex category
  const isForex = category === "international_forex";
  const forexFeeDisplay = isForex
    ? (safeSpend * card.forexMarkupPct) / 100
    : 0;
  const forexRebateDisplay = isForex
    ? (safeSpend * card.forexNetRebatePct) / 100
    : 0;

  const netValueDisplay =
    grossValueDisplay + forexRebateDisplay - forexFeeDisplay;
  const effectiveReturnPct =
    safeSpend > 0 ? (netValueDisplay / safeSpend) * 100 : 0;

  // Optimal partner value
  const bestTransfer = getBestTransferPartner(card);
  const partnerGrossCard = pointsEarned * bestTransfer.valuePerCardUnit;
  const partnerGrossDisplay = convertCurrency(
    partnerGrossCard,
    card.currency,
    displayCurrency,
    fx
  );
  const bestPartnerValueDisplay =
    partnerGrossDisplay + forexRebateDisplay - forexFeeDisplay;
  const bestPartnerEffectivePct =
    safeSpend > 0 ? (bestPartnerValueDisplay / safeSpend) * 100 : 0;

  return {
    card,
    spendInCardCurrency,
    spendInDisplayCurrency: safeSpend,
    pointsEarned: roundedPoints,
    acceleratedPoints: Math.round(acceleratedPoints),
    overflowBasePoints: Math.round(overflowBasePoints),
    grossValueDisplay,
    forexFeeDisplay,
    forexRebateDisplay,
    netValueDisplay,
    effectiveReturnPct,
    ruleLabel,
    capHit,
    capWarning,
    capUtilizationPct,
    capRemainingPoints,
    capRemainingSpendDisplay,
    tierUnlocked,
    tierHint,
    bestPartner: bestTransfer.partner,
    bestPartnerValueDisplay,
    bestPartnerEffectivePct,
    inWallet,
  };
}

export function rankCardsForSpend(params: {
  cards: CreditCard[];
  spendAmount: number;
  displayCurrency: CurrencyCode;
  category: SpendCategory;
  merchant: MerchantId;
  fx: FxRatePayload;
  walletIds: string[];
  utilizationMap: Record<string, WalletUtilization>;
  useOptimalPartnerValue?: boolean;
}): RewardBreakdown[] {
  const walletSet = new Set(params.walletIds);

  const results = params.cards.map((card) =>
    calculateCardReward({
      card,
      spendAmount: params.spendAmount,
      displayCurrency: params.displayCurrency,
      category: params.category,
      merchant: params.merchant,
      fx: params.fx,
      utilization: params.utilizationMap[card.id],
      inWallet: walletSet.has(card.id),
    })
  );

  // Owned cards rank by net return descending; unowned cards follow sorted by net return
  return results.sort((a, b) => {
    if (a.inWallet !== b.inWallet) return a.inWallet ? -1 : 1;
    const valA = params.useOptimalPartnerValue
      ? a.bestPartnerValueDisplay
      : a.netValueDisplay;
    const valB = params.useOptimalPartnerValue
      ? b.bestPartnerValueDisplay
      : b.netValueDisplay;
    return valB - valA;
  });
}

export function calculateAnnualMilestoneValue(
  card: CreditCard,
  annualSpendInCardCurrency: number
): {
  unlockedValue: number;
  nextMilestone: CreditCard["milestones"][number] | null;
  progressPct: number;
} {
  if (!card.milestones.length) {
    return { unlockedValue: 0, nextMilestone: null, progressPct: 100 };
  }

  let unlockedValue = 0;
  let nextMilestone: CreditCard["milestones"][number] | null = null;
  const sorted = [...card.milestones].sort(
    (a, b) => a.spendThreshold - b.spendThreshold
  );

  for (const milestone of sorted) {
    if (annualSpendInCardCurrency >= milestone.spendThreshold) {
      unlockedValue +=
        milestone.voucherValue +
        milestone.bonusPoints * card.pointValueBaseline;
    } else if (!nextMilestone) {
      nextMilestone = milestone;
    }
  }

  const maxThreshold = sorted[sorted.length - 1].spendThreshold;
  const progressPct = Math.min(
    100,
    maxThreshold > 0 ? (annualSpendInCardCurrency / maxThreshold) * 100 : 0
  );

  return { unlockedValue, nextMilestone, progressPct };
}
