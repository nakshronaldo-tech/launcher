/** Formatting helpers & non-linear budget slider mapping (₹4L → ₹300L) */

export function formatLakhs(value: number, compact = false): string {
  if (value >= 100) {
    const cr = value / 100;
    return `₹${cr >= 2 ? cr.toFixed(2).replace(/\.00$/, '') : cr.toFixed(2)} Cr`;
  }
  if (compact) {
    return `₹${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)}L`;
  }
  return `₹${value.toFixed(value < 20 ? 1 : 0).replace(/\.0$/, '')} L`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return formatINR(amount);
}

/**
 * Piecewise non-linear mapping so ₹4L–₹30L gets ~60% of the slider track
 * while still smoothly spanning up to ₹300L (₹3 Cr).
 */
const BREAKPOINTS: Array<[number, number]> = [
  [0, 4],
  [25, 10],
  [50, 20],
  [70, 40],
  [85, 100],
  [100, 300],
];

export function sliderToLakhs(pos: number): number {
  const clamped = Math.max(0, Math.min(100, pos));
  for (let i = 0; i < BREAKPOINTS.length - 1; i++) {
    const [p0, v0] = BREAKPOINTS[i];
    const [p1, v1] = BREAKPOINTS[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      const t = (clamped - p0) / (p1 - p0);
      const raw = v0 + t * (v1 - v0);
      if (raw < 20) return Math.round(raw * 2) / 2;
      if (raw < 60) return Math.round(raw);
      if (raw < 150) return Math.round(raw / 5) * 5;
      return Math.round(raw / 10) * 10;
    }
  }
  return 300;
}

export function lakhsToSlider(lakhs: number): number {
  const clamped = Math.max(4, Math.min(300, lakhs));
  for (let i = 0; i < BREAKPOINTS.length - 1; i++) {
    const [p0, v0] = BREAKPOINTS[i];
    const [p1, v1] = BREAKPOINTS[i + 1];
    if (clamped >= v0 && clamped <= v1) {
      const t = (clamped - v0) / (v1 - v0);
      return p0 + t * (p1 - p0);
    }
  }
  return 100;
}

export const FUEL_COLORS: Record<string, string> = {
  Petrol: '#F59E0B',
  Diesel: '#FB923C',
  CNG: '#10B981',
  'Strong Hybrid': '#22D3EE',
  EV: '#06B6D4',
};
