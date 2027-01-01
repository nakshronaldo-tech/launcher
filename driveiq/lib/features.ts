import {
  Volume2,
  Monitor,
  Smartphone,
  Camera,
  Wind,
  Sun,
  Radar,
  ShieldCheck,
  Armchair,
} from 'lucide-react';
import type { CarSpec, FeatureKey } from '@/data/indianCars';
import type React from 'react';

export interface FeatureMeta {
  key: FeatureKey;
  label: string;
  shortLabel: string;
  hint: string;
  icon: React.ElementType;
  matches: (car: CarSpec) => boolean;
  badgeText: (car: CarSpec) => string;
}

export const FEATURE_FILTERS: FeatureMeta[] = [
  {
    key: 'premiumAudio',
    label: 'Premium Audio',
    shortLabel: 'Audio',
    hint: 'JBL, Bose, Harman, Sony, Infinity, Arkamys, Meridian or 8+ spkrs',
    icon: Volume2,
    matches: (car) => car.hasPremiumAudio,
    badgeText: (car) => car.audioSystem.split(' ')[0] === 'Premium' ? 'Hi-Fi Audio' : car.audioSystem,
  },
  {
    key: 'bigScreen',
    label: 'Big Screen 10.25"+',
    shortLabel: '10.25"+',
    hint: '10.25" to 15.6" HD infotainment screen',
    icon: Monitor,
    matches: (car) => car.screenSizeInches >= 10.25,
    badgeText: (car) => `${car.screenSizeInches}" Screen`,
  },
  {
    key: 'wirelessCarPlay',
    label: 'Wireless CarPlay',
    shortLabel: 'CarPlay',
    hint: 'Wireless Apple CarPlay & Android Auto',
    icon: Smartphone,
    matches: (car) => car.wirelessCarPlay,
    badgeText: () => 'Wireless AA/CP',
  },
  {
    key: 'camera360',
    label: '360° Camera',
    shortLabel: '360° Cam',
    hint: '360° surround & blind-spot view',
    icon: Camera,
    matches: (car) => car.camera360,
    badgeText: () => '360° Cam',
  },
  {
    key: 'ventilatedSeats',
    label: 'Ventilated Seats',
    shortLabel: 'Vent. Seats',
    hint: 'Front/rear ventilated or massage seats',
    icon: Wind,
    matches: (car) => car.ventilatedSeats,
    badgeText: () => 'Vent. Seats',
  },
  {
    key: 'sunroof',
    label: 'Sunroof / Pano',
    shortLabel: 'Sunroof',
    hint: 'Electric or Panoramic glass sunroof',
    icon: Sun,
    matches: (car) => car.sunroofType !== 'None',
    badgeText: (car) => (car.sunroofType === 'Panoramic' ? 'Pano Roof' : 'Sunroof'),
  },
  {
    key: 'adasLevel2',
    label: 'ADAS Level 2',
    shortLabel: 'ADAS L2',
    hint: 'Level-2 ADAS active safety suite',
    icon: Radar,
    matches: (car) => car.adasLevel2,
    badgeText: () => 'ADAS L2',
  },
  {
    key: 'safety5Star',
    label: '5-Star Safety',
    shortLabel: '5★ NCAP',
    hint: '5-star BNCAP / GNCAP / Euro NCAP rating',
    icon: ShieldCheck,
    matches: (car) => car.safetyStars >= 5,
    badgeText: () => '5★ Safety',
  },
  {
    key: 'rearComfort',
    label: 'Rear Comfort & AC',
    shortLabel: 'Rear AC+',
    hint: 'Spacious rear bench, AC vents & plush ride',
    icon: Armchair,
    matches: (car) => car.rearComfortScore >= 8,
    badgeText: (car) => `Rear ${car.rearComfortScore}/10`,
  },
];

export const FEATURE_BY_KEY: Record<FeatureKey, FeatureMeta> = FEATURE_FILTERS.reduce(
  (acc, f) => {
    acc[f.key] = f;
    return acc;
  },
  {} as Record<FeatureKey, FeatureMeta>
);

export function carMatchesAllFeatures(car: CarSpec, selected: FeatureKey[]): boolean {
  if (selected.length === 0) return true;
  return selected.every((key) => FEATURE_BY_KEY[key].matches(car));
}

export function getCarHighlightBadges(car: CarSpec, selected: FeatureKey[]): string[] {
  // Always surface user-selected matching feature badges first, then top signature perks
  const badges: string[] = [];
  for (const key of selected) {
    const meta = FEATURE_BY_KEY[key];
    if (meta.matches(car)) {
      badges.push(meta.badgeText(car));
    }
  }
  if (badges.length < 3 && car.hasPremiumAudio && !selected.includes('premiumAudio')) {
    badges.push(car.audioSystem.split(' ')[0]);
  }
  if (badges.length < 3 && car.adasLevel2 && !selected.includes('adasLevel2')) {
    badges.push('ADAS L2');
  }
  if (badges.length < 3 && car.sunroofType === 'Panoramic' && !selected.includes('sunroof')) {
    badges.push('Pano Roof');
  }
  if (badges.length < 3 && car.camera360 && !selected.includes('camera360')) {
    badges.push('360°');
  }
  if (badges.length < 3 && car.ventilatedSeats && !selected.includes('ventilatedSeats')) {
    badges.push('Vent. Seats');
  }
  return badges.slice(0, 3);
}
