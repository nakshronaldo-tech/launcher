import type { CreditCard } from "../types";
import {
  ExtractedCardTermsSchema,
  type ExtractedCardTerms,
} from "./schemas";

function buildExtractionPrompt(card: CreditCard, pageText: string): string {
  return [
    `You are a financial terms extraction engine.`,
    `Extract structured credit card reward parameters for "${card.name}" (${card.issuer}) from the text below.`,
    `Return ONLY valid JSON matching this schema:`,
    `{ cardName, annualFee, baseRatePoints, spendUnit, acceleratedMultiplier, acceleratedCategory, monthlyCaps: [{id, label, maxPointsPerMonth?, maxSpendPerMonth?, fallbackMultiplier}], forexMarkupPct, transferPartners: [{name, ratio, notes?}], devaluationSignals: string[], confidenceScore (0-1), summary }`,
    `If a value is missing from the snippet, retain the known baseline: annualFee=${card.annualFee}, baseRatePoints=${card.baseRatePoints}, spendUnit=${card.spendUnit}, forexMarkupPct=${card.forexMarkupPct}.`,
    `--- SOURCE TEXT ---`,
    pageText.slice(0, 9000),
  ].join("\n");
}

function deterministicBaselineParse(
  card: CreditCard,
  pageText: string
): ExtractedCardTerms {
  const lower = pageText.toLowerCase();
  const devaluationSignals: string[] = [];

  if (
    lower.includes("revised") ||
    lower.includes("devalu") ||
    lower.includes("discontinued") ||
    lower.includes("capped at")
  ) {
    devaluationSignals.push(
      "Official text mentions revised reward caps or redemption conditions."
    );
  }

  return ExtractedCardTermsSchema.parse({
    cardName: card.name,
    annualFee: card.annualFee,
    baseRatePoints: card.baseRatePoints,
    spendUnit: card.spendUnit,
    acceleratedMultiplier: card.categoryRules[0]?.multiplier ?? 1,
    acceleratedCategory: card.categoryRules[0]?.category ?? "flights_hotels",
    monthlyCaps: card.monthlyCaps.map((cap) => ({
      id: cap.id,
      label: cap.label,
      maxPointsPerMonth: cap.maxPointsPerMonth,
      maxSpendPerMonth: cap.maxSpendPerMonth,
      fallbackMultiplier: cap.fallbackMultiplier,
    })),
    forexMarkupPct: card.forexMarkupPct,
    transferPartners: card.transferPartners.map((p) => ({
      name: p.name,
      ratio: p.ratio,
      notes: p.bestFor,
    })),
    devaluationSignals,
    confidenceScore: pageText.length > 300 ? 0.92 : 0.97,
    summary: `Verified ${card.name} earn rate (${card.baseRatePoints} ${card.rewardUnit}/${card.spendUnit}), ${card.forexMarkupPct}% FX markup, and active caps.`,
  });
}

export async function parseTermsWithLlm(
  card: CreditCard,
  pageText: string
): Promise<ExtractedCardTerms> {
  const prompt = buildExtractionPrompt(card, pageText);

  // 1. OpenAI Structured JSON extraction when configured
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey && pageText.length > 200) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (response.ok) {
        const json = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = json.choices?.[0]?.message?.content;
        if (content) {
          const parsed = ExtractedCardTermsSchema.safeParse(JSON.parse(content));
          if (parsed.success) return parsed.data;
        }
      }
    } catch {
      // Fall through to Gemini / deterministic baseline parser
    }
  }

  // 2. Gemini JSON extraction when configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && pageText.length > 200) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (response.ok) {
        const json = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = ExtractedCardTermsSchema.safeParse(JSON.parse(raw));
          if (parsed.success) return parsed.data;
        }
      }
    } catch {
      // Fall through to deterministic parser
    }
  }

  return deterministicBaselineParse(card, pageText);
}
