import { convertCurrency } from "../fx/rates";
import type {
  CreditCard,
  CurrencyCode,
  FxRatePayload,
  PortfolioRecommendation,
  SpendCategory,
} from "../types";
import {
  calculateAnnualMilestoneValue,
  calculateCardReward,
} from "./calculator";

export type AnnualSpendProfile = Record<SpendCategory, number>;

const ALL_CATEGORIES: SpendCategory[] = [
  "flights_hotels",
  "dining",
  "online_shopping",
  "fuel_utilities",
  "international_forex",
  "general_offline",
];

function getCombinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (items.length < size) return [];
  const results: T[][] = [];
  for (let i = 0; i <= items.length - size; i++) {
    const rest = getCombinations(items.slice(i + 1), size - 1);
    for (const combo of rest) {
      results.push([items[i], ...combo]);
    }
  }
  return results;
}

function evaluateCombo(
  combo: CreditCard[],
  annualProfile: AnnualSpendProfile,
  displayCurrency: CurrencyCode,
  fx: FxRatePayload,
  comboSize: 2 | 3
): PortfolioRecommendation {
  const spendByCard: Record<string, number> = {};
  const assignments: PortfolioRecommendation["assignments"] = [];
  let grossAnnualRewards = 0;

  for (const card of combo) {
    spendByCard[card.id] = 0;
  }

  for (const category of ALL_CATEGORIES) {
    const annualSpend = Math.max(0, annualProfile[category] ?? 0);
    if (annualSpend <= 0) continue;

    // Evaluate monthly average slice so monthly caps apply accurately across the year
    const monthlySpend = annualSpend / 12;

    let bestCard = combo[0];
    let bestMonthlyValue = -Infinity;

    for (const card of combo) {
      const breakdown = calculateCardReward({
        card,
        spendAmount: monthlySpend,
        displayCurrency,
        category,
        merchant: "none",
        fx,
        utilization: {
          monthlySpendUsed: 0,
          monthlyPointsUsed: 0,
          annualSpendUsed: 0,
        },
        inWallet: true,
      });

      if (breakdown.netValueDisplay > bestMonthlyValue) {
        bestMonthlyValue = breakdown.netValueDisplay;
        bestCard = card;
      }
    }

    const annualCategoryReward = bestMonthlyValue * 12;
    grossAnnualRewards += annualCategoryReward;
    spendByCard[bestCard.id] += annualSpend;

    assignments.push({
      category,
      annualSpend,
      cardId: bestCard.id,
      cardName: bestCard.name,
      rewardValue: annualCategoryReward,
      returnPct:
        annualSpend > 0 ? (annualCategoryReward / annualSpend) * 100 : 0,
    });
  }

  let annualFeesTotal = 0;
  let annualCreditsAndWaivers = 0;
  let milestoneBonusValue = 0;

  for (const card of combo) {
    const feeDisplay = convertCurrency(
      card.annualFee,
      card.currency,
      displayCurrency,
      fx
    );
    annualFeesTotal += feeDisplay;

    const creditsDisplay = convertCurrency(
      card.annualCredits,
      card.currency,
      displayCurrency,
      fx
    );
    annualCreditsAndWaivers += creditsDisplay;

    const cardAnnualSpendDisplay = spendByCard[card.id] ?? 0;
    const cardAnnualSpendNative = convertCurrency(
      cardAnnualSpendDisplay,
      displayCurrency,
      card.currency,
      fx
    );

    if (
      card.annualFeeWaiverSpend !== null &&
      cardAnnualSpendNative >= card.annualFeeWaiverSpend
    ) {
      annualCreditsAndWaivers += feeDisplay;
    }

    const milestoneInfo = calculateAnnualMilestoneValue(
      card,
      cardAnnualSpendNative
    );
    milestoneBonusValue += convertCurrency(
      milestoneInfo.unlockedValue,
      card.currency,
      displayCurrency,
      fx
    );
  }

  const totalAnnualSpend = Object.values(annualProfile).reduce(
    (sum, v) => sum + Math.max(0, v),
    0
  );

  const netAnnualValue =
    grossAnnualRewards +
    milestoneBonusValue +
    annualCreditsAndWaivers -
    annualFeesTotal;

  return {
    comboSize,
    cards: combo,
    grossAnnualRewards,
    annualFeesTotal,
    annualCreditsAndWaivers,
    milestoneBonusValue,
    netAnnualValue,
    blendedReturnPct:
      totalAnnualSpend > 0 ? (netAnnualValue / totalAnnualSpend) * 100 : 0,
    assignments,
  };
}

export function optimizePortfolio(
  cards: CreditCard[],
  annualProfile: AnnualSpendProfile,
  displayCurrency: CurrencyCode,
  fx: FxRatePayload
): {
  bestTwoCard: PortfolioRecommendation | null;
  bestThreeCard: PortfolioRecommendation | null;
  allTwoCardTop: PortfolioRecommendation[];
  allThreeCardTop: PortfolioRecommendation[];
} {
  if (cards.length < 2) {
    return {
      bestTwoCard: null,
      bestThreeCard: null,
      allTwoCardTop: [],
      allThreeCardTop: [],
    };
  }

  const twoCombos = getCombinations(cards, 2).map((combo) =>
    evaluateCombo(combo, annualProfile, displayCurrency, fx, 2)
  );
  twoCombos.sort((a, b) => b.netAnnualValue - a.netAnnualValue);

  const threeCombos =
    cards.length >= 3
      ? getCombinations(cards, 3).map((combo) =>
          evaluateCombo(combo, annualProfile, displayCurrency, fx, 3)
        )
      : [];
  threeCombos.sort((a, b) => b.netAnnualValue - a.netAnnualValue);

  return {
    bestTwoCard: twoCombos[0] ?? null,
    bestThreeCard: threeCombos[0] ?? null,
    allTwoCardTop: twoCombos.slice(0, 3),
    allThreeCardTop: threeCombos.slice(0, 3),
  };
}
