import type { CarSpec, FuelType } from '@/data/indianCars';

export interface FuelRates {
  petrol: number; // ₹ / litre (Delhi ~94.7)
  diesel: number; // ₹ / litre (Delhi ~87.6)
  cng: number; // ₹ / kg (Delhi ~75)
  evUnit: number; // ₹ / kWh home charging (~8)
}

export const DEFAULT_DELHI_FUEL_RATES: FuelRates = {
  petrol: 94.7,
  diesel: 87.6,
  cng: 75.0,
  evUnit: 8.0,
};

export interface TerrainWeights {
  city: number;
  village: number;
  highway: number;
  expressway: number;
}

export interface FuelCostBreakdown {
  fuel: FuelType;
  costPerKm: number;
  monthlyCost: number;
  fiveYearCost: number;
  efficiencyLabel: string;
  efficiencyValue: number;
}

export interface ScoredCar {
  car: CarSpec;
  matchScore: number;
  terrainBreakdown: TerrainWeights;
  bestFuel: FuelCostBreakdown;
  allFuelCosts: FuelCostBreakdown[];
  recommendedReason: string;
}

export function normalizeWeights(w: TerrainWeights): TerrainWeights {
  const sum = w.city + w.village + w.highway + w.expressway;
  if (sum <= 0) return { city: 25, village: 25, highway: 25, expressway: 25 };
  return {
    city: w.city / sum,
    village: w.village / sum,
    highway: w.highway / sum,
    expressway: w.expressway / sum,
  };
}

export function isAutomatic(car: CarSpec): boolean {
  return car.transmissions.some((t) => t !== 'MT');
}

export function getCostPerKmForFuel(
  car: CarSpec,
  fuel: FuelType,
  rates: FuelRates = DEFAULT_DELHI_FUEL_RATES
): FuelCostBreakdown {
  const efficiency =
    car.fuelMileage?.[fuel] ??
    (fuel === car.primaryFuel ? car.realWorldMileageKmpl : estimateFallbackEfficiency(car, fuel));

  let costPerKm = 0;
  let efficiencyLabel = `${efficiency.toFixed(1)} km/l`;

  if (fuel === 'EV') {
    const kwh = car.batteryKwh ?? 40;
    const realRange = Math.max(120, efficiency);
    // Include ~12% home charging wall-to-wheel loss
    costPerKm = ((kwh * 1.12) / realRange) * rates.evUnit;
    efficiencyLabel = `${Math.round(realRange)} km range`;
  } else if (fuel === 'CNG') {
    costPerKm = rates.cng / Math.max(10, efficiency);
    efficiencyLabel = `${efficiency.toFixed(1)} km/kg`;
  } else if (fuel === 'Diesel') {
    costPerKm = rates.diesel / Math.max(6, efficiency);
  } else {
    // Petrol or Strong Hybrid
    costPerKm = rates.petrol / Math.max(5, efficiency);
  }

  return {
    fuel,
    costPerKm,
    monthlyCost: 0,
    fiveYearCost: 0,
    efficiencyLabel,
    efficiencyValue: efficiency,
  };
}

function estimateFallbackEfficiency(car: CarSpec, fuel: FuelType): number {
  const base = car.realWorldMileageKmpl;
  if (car.primaryFuel === 'EV') return base;
  if (fuel === 'CNG') return Math.round(base * 1.45 * 10) / 10;
  if (fuel === 'Diesel') return Math.round(base * 1.32 * 10) / 10;
  if (fuel === 'Strong Hybrid') return Math.round(base * 1.5 * 10) / 10;
  return base;
}

export function calculateFuelCostsForCar(
  car: CarSpec,
  monthlyKm: number,
  rates: FuelRates = DEFAULT_DELHI_FUEL_RATES
): FuelCostBreakdown[] {
  return car.fuelTypes
    .map((fuel) => {
      const base = getCostPerKmForFuel(car, fuel, rates);
      const monthlyCost = base.costPerKm * monthlyKm;
      return {
        ...base,
        monthlyCost,
        fiveYearCost: monthlyCost * 60,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

/** Auto-recommend the mathematically optimal fuel category for a given monthly running km */
export function recommendFuelForRunning(monthlyKm: number): {
  fuel: FuelType;
  headline: string;
  reason: string;
} {
  if (monthlyKm <= 450) {
    return {
      fuel: 'Petrol',
      headline: 'Petrol is smartest for you',
      reason: `At ${monthlyKm.toLocaleString('en-IN')} km/mo, low upfront price beats CNG/EV/Diesel savings over 5 years.`,
    };
  }
  if (monthlyKm <= 950) {
    return {
      fuel: 'CNG',
      headline: 'CNG or Strong Hybrid wins',
      reason: `Moderate ${monthlyKm.toLocaleString('en-IN')} km/mo running hits the CNG sweet spot without EV range anxiety.`,
    };
  }
  if (monthlyKm <= 1600) {
    return {
      fuel: 'Strong Hybrid',
      headline: 'EV or Strong Hybrid saves huge',
      reason: `At ${monthlyKm.toLocaleString('en-IN')} km/mo, fuel spend crosses ₹8k/mo in petrol—EV/Hybrid saves ₹2.5L–₹4.2L in 5 yrs.`,
    };
  }
  return {
    fuel: 'EV',
    headline: 'EV is an unbeatable money-maker',
    reason: `Heavy ${monthlyKm.toLocaleString('en-IN')} km/mo driving lets a home-charged EV recover its entire premium inside 2.5–3 years.`,
  };
}

function scoreCity(car: CarSpec): number {
  let s = 42;
  // Smooth automatics shine in bumper-to-bumper traffic
  if (car.transmissions.includes('Single-Speed EV')) s += 26;
  else if (car.transmissions.includes('CVT')) s += 22;
  else if (car.transmissions.includes('Torque Converter')) s += 20;
  else if (car.transmissions.includes('DCT')) s += 16;
  else if (car.transmissions.includes('AMT')) s += 12;

  // Compact footprint & easy steering
  if (car.lengthMm <= 3850) s += 14;
  else if (car.lengthMm <= 4050) s += 10;
  else if (car.lengthMm <= 4450) s += 5;
  else if (car.lengthMm >= 4900) s -= 6;

  s += (car.steeringEase - 5) * 2.2;
  if (car.has360Camera) s += 8;
  if (car.fuelTypes.includes('EV') || car.fuelTypes.includes('Strong Hybrid') || car.fuelTypes.includes('CNG')) {
    s += 6;
  }
  return clampScore(s);
}

function scoreVillage(car: CarSpec): number {
  let s = 26;
  const gc = car.groundClearanceMm;
  if (gc >= 220) s += 38;
  else if (gc >= 200) s += 32;
  else if (gc >= 190) s += 26;
  else if (gc >= 180) s += 17;
  else if (gc >= 170) s += 8;
  else s -= 12;

  // Rugged suspension score matters heavily on broken roads & tall breakers
  s += car.suspensionScore * 3.8;

  if (car.bodyType === 'Off-Roader') s += 10;
  if (car.bodyType === '7-Seater SUV/MPV' || car.bodyType === 'Mid-Size SUV' || car.bodyType === 'Compact SUV') {
    s += 5;
  }
  if (car.torqueNm >= 300) s += 4;
  return clampScore(s);
}

function scoreHighway(car: CarSpec): number {
  let s = 30;
  // Mid-range overtaking punch (torque)
  if (car.torqueNm >= 350) s += 24;
  else if (car.torqueNm >= 220) s += 18;
  else if (car.torqueNm >= 145) s += 12;
  else if (car.torqueNm >= 110) s += 6;

  // Safety rating heavily weighted on Indian 2-lane highways
  s += car.safetyRatingStars * 6.5;

  // Stability bonus for wider/longer stance and solid suspension
  if (car.lengthMm >= 4250) s += 8;
  else if (car.lengthMm >= 3950) s += 5;
  if (car.bodyType === 'Sedan' || car.bodyType === 'Mid-Size SUV' || car.bodyType === 'Luxury') {
    s += 6;
  }
  if (car.hasAdas) s += 4;
  return clampScore(s);
}

function scoreExpressway(car: CarSpec): number {
  let s = 26;
  // Planted 6-speed/DCT/TC/EV cruising
  if (car.transmissions.includes('DCT') || car.transmissions.includes('Torque Converter')) s += 16;
  else if (car.transmissions.includes('Single-Speed EV') || car.transmissions.includes('CVT')) s += 13;
  else if (car.transmissions.includes('MT') && car.powerBhp >= 110) s += 9;

  // Power for effortless 100-120 km/h cruising
  if (car.powerBhp >= 200) s += 16;
  else if (car.powerBhp >= 140) s += 12;
  else if (car.powerBhp >= 105) s += 8;
  else if (car.powerBhp < 75) s -= 6;

  // Cabin NVH insulation & safety tech
  s += car.nvhScore * 3.1;
  if (car.hasAdas) s += 10;
  else if (car.hasCruiseControl) s += 6;
  s += Math.max(0, (car.safetyRatingStars - 2) * 3);

  // Subtle EV range penalty only on very long expressway trips if <260km real range
  if (car.primaryFuel === 'EV' && car.realWorldMileageKmpl < 260) {
    s -= 14;
  }
  return clampScore(s);
}

function clampScore(v: number): number {
  return Math.max(28, Math.min(99, Math.round(v)));
}

export function scoreCar(
  car: CarSpec,
  terrain: TerrainWeights,
  monthlyKm: number,
  selectedFuel: FuelType | 'auto',
  rates: FuelRates = DEFAULT_DELHI_FUEL_RATES
): ScoredCar {
  const norm = normalizeWeights(terrain);
  const tb: TerrainWeights = {
    city: scoreCity(car),
    village: scoreVillage(car),
    highway: scoreHighway(car),
    expressway: scoreExpressway(car),
  };

  let weighted =
    tb.city * norm.city +
    tb.village * norm.village +
    tb.highway * norm.highway +
    tb.expressway * norm.expressway;

  const allFuelCosts = calculateFuelCostsForCar(car, monthlyKm, rates);
  const chosenCost =
    selectedFuel !== 'auto'
      ? allFuelCosts.find((f) => f.fuel === selectedFuel) ?? allFuelCosts[0]
      : allFuelCosts[0];

  // Subtle ownership efficiency bonus when user runs heavily
  if (monthlyKm >= 1000) {
    if (chosenCost.costPerKm <= 2.2) weighted += 4.5;
    else if (chosenCost.costPerKm <= 4.5) weighted += 3;
    else if (chosenCost.costPerKm <= 6.2) weighted += 1;
    else if (chosenCost.costPerKm > 9.5) weighted -= 3;
  }

  // Pick crisp human reason highlighting the strongest terrain synergy
  const topTerrain = (Object.entries(norm) as Array<[keyof TerrainWeights, number]>).sort(
    (a, b) => b[1] - a[1]
  )[0][0];

  const reasonMap: Record<keyof TerrainWeights, string> = {
    city:
      car.primaryFuel === 'EV'
        ? 'Whisper-quiet EV crawl & zero traffic fatigue'
        : isAutomatic(car)
        ? 'Effortless automatic & compact urban control'
        : 'Light steering & high stop-go efficiency',
    village:
      car.groundClearanceMm >= 200
        ? `${car.groundClearanceMm}mm clearance tackles bad roads easily`
        : 'Pliant suspension absorbs potholes & speed breakers',
    highway:
      car.safetyRatingStars >= 5
        ? `5-star ${car.safetyAgency} safety & strong passing torque`
        : 'Confident mid-range punch for overtaking',
    expressway: car.hasAdas
      ? 'ADAS cruising, planted stance & hushed cabin'
      : 'Stable triple-digit cruising & refined NVH',
  };

  return {
    car,
    matchScore: clampScore(weighted),
    terrainBreakdown: tb,
    bestFuel: chosenCost,
    allFuelCosts,
    recommendedReason: reasonMap[topTerrain],
  };
}

/** Break-even comparison curve across 5 years for the Fuel Calc tab */
export interface FuelBreakEvenPoint {
  fuel: FuelType;
  label: string;
  color: string;
  assumedMileage: number; // km/l, km/kg, or km/kWh
  upfrontPremiumLakhs: number; // relative to Petrol base
  costPerKm: number;
  monthlyFuel: number;
  fiveYearFuel: number;
  fiveYearTotalVsBase: number; // upfront premium + 5yr fuel
  breakEvenMonthsVsPetrol: number | null;
}

export function computeFuelBreakEven(
  monthlyKm: number,
  rates: FuelRates = DEFAULT_DELHI_FUEL_RATES
): FuelBreakEvenPoint[] {
  const configs: Array<{
    fuel: FuelType;
    label: string;
    color: string;
    assumedMileage: number;
    upfrontPremiumLakhs: number;
    costPerKm: number;
  }> = [
    {
      fuel: 'Petrol',
      label: 'Petrol',
      color: '#F59E0B',
      assumedMileage: 14.5,
      upfrontPremiumLakhs: 0,
      costPerKm: rates.petrol / 14.5,
    },
    {
      fuel: 'CNG',
      label: 'CNG',
      color: '#10B981',
      assumedMileage: 23.0,
      upfrontPremiumLakhs: 1.0,
      costPerKm: rates.cng / 23.0,
    },
    {
      fuel: 'Diesel',
      label: 'Diesel',
      color: '#FB923C',
      assumedMileage: 18.2,
      upfrontPremiumLakhs: 1.6,
      costPerKm: rates.diesel / 18.2,
    },
    {
      fuel: 'Strong Hybrid',
      label: 'Strong Hybrid',
      color: '#22D3EE',
      assumedMileage: 22.8,
      upfrontPremiumLakhs: 3.0,
      costPerKm: rates.petrol / 22.8,
    },
    {
      fuel: 'EV',
      label: 'EV (Home Charge)',
      color: '#06B6D4',
      assumedMileage: 7.2, // ~7.2 real km per kWh (incl wall loss)
      upfrontPremiumLakhs: 2.5,
      costPerKm: (rates.evUnit * 1.12) / 7.2,
    },
  ];

  const petrolMonthly = configs[0].costPerKm * monthlyKm;

  return configs.map((c) => {
    const monthlyFuel = c.costPerKm * monthlyKm;
    const fiveYearFuel = monthlyFuel * 60;
    const premiumRupees = c.upfrontPremiumLakhs * 100000;
    const monthlySavings = petrolMonthly - monthlyFuel;
    const breakEvenMonthsVsPetrol =
      c.fuel === 'Petrol'
        ? 0
        : monthlySavings > 0
        ? Math.ceil(premiumRupees / monthlySavings)
        : null;
    return {
      ...c,
      monthlyFuel,
      fiveYearFuel,
      fiveYearTotalVsBase: premiumRupees + fiveYearFuel,
      breakEvenMonthsVsPetrol,
    };
  });
}
