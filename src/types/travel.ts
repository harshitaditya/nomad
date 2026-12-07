export type SpotCategory = 'must' | 'hidden';

export type TravelVibe =
  | 'Heritage & Craft'
  | 'Mountains & Canyons'
  | 'Nature & Water'
  | 'Spiritual & Cultural';

export interface TrainService {
  number: string;
  name: string;
  route: string;
  frequency: string;
  duration: string;
}

export interface BusOperator {
  operator: string;
  serviceType: string;
  route: string;
  frequency: string;
}

export interface JourneyStep {
  title: string;
  detail: string;
}

export interface PlaceSpot {
  slug: string;
  name: string;
  category: SpotCategory;
  vibe: TravelVibe;
  bestTime: string;
  idealTime: string;
  distanceFromHub: string;
  culturalNote: string;
  summary: string;
  train: {
    nearestStation: string;
    stationCode: string;
    alternateHub: string;
    trains: TrainService[];
    lastMile: string;
  };
  bus: {
    nearestStand: string;
    officialPortalName: string;
    officialPortalUrl: string;
    operators: BusOperator[];
    localTip: string;
  };
  steps: JourneyStep[];
}

export interface IndiaRegion {
  slug: string;
  name: string;
  state: string;
  zone: 'North' | 'South' | 'East' | 'West' | 'Central' | 'Northeast';
  tagline: string;
  description: string;
  traditionHighlight: string;
  keywords: string[];
  accentGradient: string;
  places: PlaceSpot[];
}
