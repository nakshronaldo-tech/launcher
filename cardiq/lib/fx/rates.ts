import type { CurrencyCode, FxRatePayload } from "../types";

const FALLBACK_USD_INR = 85.4;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

let cachedRate: FxRatePayload | null = null;

export async function getLiveFxRates(): Promise<FxRatePayload> {
  if (
    cachedRate &&
    Date.now() - new Date(cachedRate.fetchedAt).getTime() < CACHE_TTL_MS
  ) {
    return cachedRate;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const response = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (response.ok) {
      const json = (await response.json()) as {
        rates?: { INR?: number };
      };
      const usdToInr = Number(json.rates?.INR);
      if (Number.isFinite(usdToInr) && usdToInr > 50 && usdToInr < 150) {
        cachedRate = {
          usdToInr,
          inrToUsd: 1 / usdToInr,
          source: "open.er-api.com (live)",
          fetchedAt: new Date().toISOString(),
        };
        return cachedRate;
      }
    }
  } catch {
    // Graceful fallback when outbound network is restricted or times out
  }

  cachedRate = {
    usdToInr: FALLBACK_USD_INR,
    inrToUsd: 1 / FALLBACK_USD_INR,
    source: "baseline-cached",
    fetchedAt: new Date().toISOString(),
  };
  return cachedRate;
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  fx: FxRatePayload
): number {
  if (from === to) return amount;
  if (from === "USD" && to === "INR") return amount * fx.usdToInr;
  return amount * fx.inrToUsd;
}
