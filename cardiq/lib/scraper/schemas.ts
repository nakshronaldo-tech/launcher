import { z } from "zod";

export const ExtractedMonthlyCapSchema = z.object({
  id: z.string(),
  label: z.string(),
  maxPointsPerMonth: z.number().positive().optional(),
  maxSpendPerMonth: z.number().positive().optional(),
  fallbackMultiplier: z.number().min(0).default(1),
});

export const ExtractedTransferPartnerSchema = z.object({
  name: z.string(),
  ratio: z.number().min(0),
  notes: z.string().optional(),
});

export const ExtractedCardTermsSchema = z.object({
  cardName: z.string(),
  annualFee: z.number().min(0),
  baseRatePoints: z.number().min(0),
  spendUnit: z.number().positive(),
  acceleratedMultiplier: z.number().min(0).optional(),
  acceleratedCategory: z.string().optional(),
  monthlyCaps: z.array(ExtractedMonthlyCapSchema).default([]),
  forexMarkupPct: z.number().min(0).max(10),
  transferPartners: z.array(ExtractedTransferPartnerSchema).default([]),
  devaluationSignals: z.array(z.string()).default([]),
  confidenceScore: z.number().min(0).max(1),
  summary: z.string(),
});

export type ExtractedCardTerms = z.infer<typeof ExtractedCardTermsSchema>;
