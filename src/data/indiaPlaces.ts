import { REGIONS_PART_1 } from './regionsPart1';
import { REGIONS_PART_2 } from './regionsPart2';
import type { IndiaRegion, PlaceSpot } from '../types/travel';

export const OFFICIAL_RAIL_PORTALS = {
  ntes: {
    name: 'NTES (Live Trains & Schedules)',
    url: 'https://enquiry.indianrail.gov.in/',
  },
  irctc: {
    name: 'IRCTC (Ticket Booking & Charts)',
    url: 'https://www.irctc.co.in/',
  },
  irctcBus: {
    name: 'IRCTC Bus Portal',
    url: 'https://www.bus.irctc.co.in/',
  },
};

export const INDIA_REGIONS: IndiaRegion[] = [...REGIONS_PART_1, ...REGIONS_PART_2];

export interface FlattenedSpot {
  region: IndiaRegion;
  spot: PlaceSpot;
}

export const ALL_SPOTS: FlattenedSpot[] = INDIA_REGIONS.flatMap((region) =>
  region.places.map((spot) => ({ region, spot })),
);

export function findRegionAndSpot(regionSlug?: string, spotSlug?: string): FlattenedSpot | null {
  if (!regionSlug || !spotSlug) return null;
  const region = INDIA_REGIONS.find((r) => r.slug === regionSlug);
  if (!region) return null;
  const spot = region.places.find((p) => p.slug === spotSlug);
  if (!spot) return null;
  return { region, spot };
}
