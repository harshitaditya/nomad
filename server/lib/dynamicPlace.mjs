import { getStateCulture, STATE_CULTURE_MAP } from '../data/stateCulture.mjs';
import { searchStationsByName } from './railClient.mjs';

const WIKI_USER_AGENT = 'NomadIndiaTravel/1.0 (https://nomad-production-9a414f1d.up.railway.app)';

const CURATED_HINTS = {
  // Curated 8 Regions & Sub-spots
  hampi: { stationCode: 'HPT', stationName: 'Hosapete Junction', dist: '13 km', state: 'Karnataka', regionSlug: 'hampi' },
  hosapete: { stationCode: 'HPT', stationName: 'Hosapete Junction', dist: 'City Center', state: 'Karnataka', regionSlug: 'hampi' },
  anegundi: { stationCode: 'HPT', stationName: 'Hosapete Junction', dist: '18 km', state: 'Karnataka', regionSlug: 'hampi' },
  meghalaya: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '95 km to Shillong', state: 'Meghalaya', regionSlug: 'meghalaya' },
  shillong: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '95 km', state: 'Meghalaya', regionSlug: 'meghalaya' },
  cherrapunji: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '148 km', state: 'Meghalaya', regionSlug: 'meghalaya' },
  sohra: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '148 km', state: 'Meghalaya', regionSlug: 'meghalaya' },
  mawlynnong: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '170 km', state: 'Meghalaya', regionSlug: 'meghalaya' },
  dawki: { stationCode: 'GHY', stationName: 'Guwahati Railway Station', dist: '175 km', state: 'Meghalaya', regionSlug: 'meghalaya' },
  spiti: { stationCode: 'CDG', stationName: 'Chandigarh / Shimla (SML)', dist: 'Mountain Highway via Kinnaur', state: 'Himachal Pradesh', regionSlug: 'spiti' },
  kaza: { stationCode: 'CDG', stationName: 'Chandigarh / Shimla (SML)', dist: 'Mountain Highway via Kinnaur', state: 'Himachal Pradesh', regionSlug: 'spiti' },
  varanasi: { stationCode: 'BSB', stationName: 'Varanasi Junction / Banaras (BNRS)', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: 'varanasi' },
  kashi: { stationCode: 'BSB', stationName: 'Varanasi Junction / Banaras (BNRS)', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: 'varanasi' },
  chunar: { stationCode: 'CAR', stationName: 'Chunar Junction', dist: '2.5 km', state: 'Uttar Pradesh', regionSlug: 'varanasi' },
  udaipur: { stationCode: 'UDZ', stationName: 'Udaipur City', dist: 'City Center', state: 'Rajasthan', regionSlug: 'udaipur' },
  kumbhalgarh: { stationCode: 'FA', stationName: 'Falna / Udaipur (UDZ)', dist: '70–84 km', state: 'Rajasthan', regionSlug: 'udaipur' },
  ranakpur: { stationCode: 'FA', stationName: 'Falna Railway Station', dist: '35 km', state: 'Rajasthan', regionSlug: 'udaipur' },
  kutch: { stationCode: 'BHUJ', stationName: 'Bhuj Railway Station', dist: '82 km to Dhordo', state: 'Gujarat', regionSlug: 'kutch' },
  bhuj: { stationCode: 'BHUJ', stationName: 'Bhuj Railway Station', dist: 'City Center', state: 'Gujarat', regionSlug: 'kutch' },
  dholavira: { stationCode: 'SIOB', stationName: 'Samakhiali Junction', dist: '138 km', state: 'Gujarat', regionSlug: 'kutch' },
  khajuraho: { stationCode: 'KURJ', stationName: 'Khajuraho Railway Station', dist: '6 km', state: 'Madhya Pradesh', regionSlug: 'khajuraho' },
  orchha: { stationCode: 'VGLJ', stationName: 'VGLJ Jhansi / Orchha (ORC)', dist: '2–17 km', state: 'Madhya Pradesh', regionSlug: 'khajuraho' },
  puri: { stationCode: 'PURI', stationName: 'Puri Railway Station', dist: 'City Center', state: 'Odisha', regionSlug: 'puri' },
  konark: { stationCode: 'PURI', stationName: 'Puri Railway Station', dist: '35 km', state: 'Odisha', regionSlug: 'puri' },
  raghurajpur: { stationCode: 'PURI', stationName: 'Puri Railway Station', dist: '12 km', state: 'Odisha', regionSlug: 'puri' },

  // Major Pan-India Hubs, Hill Stations & Heritage Towns
  manali: { stationCode: 'CDG', stationName: 'Chandigarh Jn / Joginder Nagar (JDNX)', dist: '~145 km (JDNX) / ~300 km (CDG)', state: 'Himachal Pradesh', regionSlug: null },
  shimla: { stationCode: 'SML', stationName: 'Shimla / Kalka Heritage Line (KLK)', dist: 'City Center / 96 km via Toy Train', state: 'Himachal Pradesh', regionSlug: null },
  dharamshala: { stationCode: 'PTKC', stationName: 'Pathankot Cantt (PTKC)', dist: '85 km', state: 'Himachal Pradesh', regionSlug: null },
  mcleodganj: { stationCode: 'PTKC', stationName: 'Pathankot Cantt (PTKC)', dist: '90 km', state: 'Himachal Pradesh', regionSlug: null },
  kasol: { stationCode: 'CDG', stationName: 'Chandigarh Jn (CDG) / Bhuntar', dist: '~260 km via Mandi–Bhuntar', state: 'Himachal Pradesh', regionSlug: null },
  dalhousie: { stationCode: 'PTK', stationName: 'Pathankot Junction (PTK)', dist: '80 km', state: 'Himachal Pradesh', regionSlug: null },
  leh: { stationCode: 'CDG', stationName: 'Chandigarh / Jammu Tawi (JAT)', dist: 'Himalayan Highway / Leh Airport', state: 'Ladakh', regionSlug: null },
  srinagar: { stationCode: 'SVDK', stationName: 'SMVD Katra / Jammu Tawi (JAT)', dist: 'Kashmir NH-44 / Banihal', state: 'Jammu and Kashmir', regionSlug: null },
  gulmarg: { stationCode: 'SVDK', stationName: 'Jammu Tawi / Baramulla', dist: '50 km from Srinagar', state: 'Jammu and Kashmir', regionSlug: null },
  amritsar: { stationCode: 'ASR', stationName: 'Amritsar Junction', dist: 'City Center', state: 'Punjab', regionSlug: null },
  nainital: { stationCode: 'KGM', stationName: 'Kathgodam Railway Station', dist: '35 km', state: 'Uttarakhand', regionSlug: null },
  mussoorie: { stationCode: 'DDN', stationName: 'Dehradun Terminal', dist: '35 km', state: 'Uttarakhand', regionSlug: null },
  rishikesh: { stationCode: 'RKSH', stationName: 'Yog Nagari Rishikesh / Haridwar (HW)', dist: 'City / 24 km', state: 'Uttarakhand', regionSlug: null },
  haridwar: { stationCode: 'HW', stationName: 'Haridwar Junction', dist: 'City Center', state: 'Uttarakhand', regionSlug: null },
  auli: { stationCode: 'RKSH', stationName: 'Rishikesh (RKSH) / Haridwar (HW)', dist: 'Mountain Highway via Joshimath', state: 'Uttarakhand', regionSlug: null },
  jaipur: { stationCode: 'JP', stationName: 'Jaipur Junction', dist: 'City Center', state: 'Rajasthan', regionSlug: null },
  jodhpur: { stationCode: 'JU', stationName: 'Jodhpur Junction', dist: 'City Center', state: 'Rajasthan', regionSlug: null },
  jaisalmer: { stationCode: 'JSM', stationName: 'Jaisalmer Railway Station', dist: 'City Center', state: 'Rajasthan', regionSlug: null },
  bikaner: { stationCode: 'BKN', stationName: 'Bikaner Junction', dist: 'City Center', state: 'Rajasthan', regionSlug: null },
  pushkar: { stationCode: 'AII', stationName: 'Ajmer Junction', dist: '15 km', state: 'Rajasthan', regionSlug: null },
  mountabu: { stationCode: 'ABR', stationName: 'Abu Road Railway Station', dist: '28 km', state: 'Rajasthan', regionSlug: null },
  'mount abu': { stationCode: 'ABR', stationName: 'Abu Road Railway Station', dist: '28 km', state: 'Rajasthan', regionSlug: null },
  agra: { stationCode: 'AGC', stationName: 'Agra Cantt / Agra Fort (AF)', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: null },
  ayodhya: { stationCode: 'AY', stationName: 'Ayodhya Dham Junction', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: null },
  mathura: { stationCode: 'MTJ', stationName: 'Mathura Junction', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: null },
  vrindavan: { stationCode: 'MTJ', stationName: 'Mathura Junction', dist: '14 km', state: 'Uttar Pradesh', regionSlug: null },
  lucknow: { stationCode: 'LKO', stationName: 'Lucknow Charbagh NR', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: null },
  prayagraj: { stationCode: 'PRYJ', stationName: 'Prayagraj Junction', dist: 'City Center', state: 'Uttar Pradesh', regionSlug: null },
  sanchi: { stationCode: 'SCI', stationName: 'Sanchi / Bhopal Jn (BPL)', dist: '1 km / 46 km', state: 'Madhya Pradesh', regionSlug: null },
  pachmarhi: { stationCode: 'PPI', stationName: 'Pipariya Railway Station', dist: '52 km', state: 'Madhya Pradesh', regionSlug: null },
  ujjain: { stationCode: 'UJN', stationName: 'Ujjain Junction', dist: 'City Center', state: 'Madhya Pradesh', regionSlug: null },
  indore: { stationCode: 'INDB', stationName: 'Indore Junction', dist: 'City Center', state: 'Madhya Pradesh', regionSlug: null },
  goa: { stationCode: 'MAO', stationName: 'Madgaon Jn (MAO) / Thivim (THVM)', dist: 'North & South Goa Rail Hubs', state: 'Goa', regionSlug: null },
  panaji: { stationCode: 'KRMI', stationName: 'Karmali / Thivim Railway Station', dist: '12 km', state: 'Goa', regionSlug: null },
  lonavala: { stationCode: 'LNL', stationName: 'Lonavala Railway Station', dist: 'City Center', state: 'Maharashtra', regionSlug: null },
  mahabaleshwar: { stationCode: 'WTR', stationName: 'Wathar / Satara (STR) / Pune (PUNE)', dist: '60–120 km', state: 'Maharashtra', regionSlug: null },
  ajanta: { stationCode: 'JL', stationName: 'Jalgaon Junction / Aurangabad (AWB)', dist: '58 km / 100 km', state: 'Maharashtra', regionSlug: null },
  ellora: { stationCode: 'AWB', stationName: 'Aurangabad (Chhatrapati Sambhajinagar)', dist: '29 km', state: 'Maharashtra', regionSlug: null },
  nashik: { stationCode: 'NK', stationName: 'Nashik Road', dist: '9 km', state: 'Maharashtra', regionSlug: null },
  munnar: { stationCode: 'AWY', stationName: 'Aluva / Ernakulam Jn (ERN)', dist: '110–125 km', state: 'Kerala', regionSlug: null },
  kochi: { stationCode: 'ERS', stationName: 'Ernakulam Junction', dist: 'City Center', state: 'Kerala', regionSlug: null },
  alleppey: { stationCode: 'ALLP', stationName: 'Alappuzha Railway Station', dist: 'City Center', state: 'Kerala', regionSlug: null },
  alappuzha: { stationCode: 'ALLP', stationName: 'Alappuzha Railway Station', dist: 'City Center', state: 'Kerala', regionSlug: null },
  wayanad: { stationCode: 'CLT', stationName: 'Kozhikode (Calicut)', dist: '85 km to Kalpetta', state: 'Kerala', regionSlug: null },
  varkala: { stationCode: 'VAK', stationName: 'Varkala Sivagiri', dist: 'City Center', state: 'Kerala', regionSlug: null },
  kovalam: { stationCode: 'TVC', stationName: 'Thiruvananthapuram Central', dist: '16 km', state: 'Kerala', regionSlug: null },
  ooty: { stationCode: 'UAM', stationName: 'Udagamandalam (Ooty) / Mettupalayam (MTP)', dist: 'Nilgiri Mountain Railway', state: 'Tamil Nadu', regionSlug: null },
  kodaikanal: { stationCode: 'KQN', stationName: 'Kodaikanal Road', dist: '80 km', state: 'Tamil Nadu', regionSlug: null },
  madurai: { stationCode: 'MDU', stationName: 'Madurai Junction', dist: 'City Center', state: 'Tamil Nadu', regionSlug: null },
  rameswaram: { stationCode: 'RMM', stationName: 'Rameswaram Railway Station', dist: 'City Center', state: 'Tamil Nadu', regionSlug: null },
  kanyakumari: { stationCode: 'CAPE', stationName: 'Kanniyakumari Railway Station', dist: 'City Center', state: 'Tamil Nadu', regionSlug: null },
  thanjavur: { stationCode: 'TJ', stationName: 'Thanjavur Junction', dist: 'City Center', state: 'Tamil Nadu', regionSlug: null },
  pondicherry: { stationCode: 'PDY', stationName: 'Puducherry Railway Station', dist: 'City Center', state: 'Puducherry', regionSlug: null },
  puducherry: { stationCode: 'PDY', stationName: 'Puducherry Railway Station', dist: 'City Center', state: 'Puducherry', regionSlug: null },
  coorg: { stationCode: 'MYS', stationName: 'Mysuru Junction', dist: '118 km to Madikeri', state: 'Karnataka', regionSlug: null },
  madikeri: { stationCode: 'MYS', stationName: 'Mysuru Junction', dist: '118 km', state: 'Karnataka', regionSlug: null },
  chikmagalur: { stationCode: 'CMGR', stationName: 'Chikkamagaluru / Kadur Jn (DRU)', dist: 'City / 40 km', state: 'Karnataka', regionSlug: null },
  gokarna: { stationCode: 'GOK', stationName: 'Gokarna Road / Kumta (KT)', dist: '10 km', state: 'Karnataka', regionSlug: null },
  mysuru: { stationCode: 'MYS', stationName: 'Mysuru Junction', dist: 'City Center', state: 'Karnataka', regionSlug: null },
  mysore: { stationCode: 'MYS', stationName: 'Mysuru Junction', dist: 'City Center', state: 'Karnataka', regionSlug: null },
  tirupati: { stationCode: 'TPTY', stationName: 'Tirupati Railway Station', dist: 'City Center', state: 'Andhra Pradesh', regionSlug: null },
  visakhapatnam: { stationCode: 'VSKP', stationName: 'Visakhapatnam Junction', dist: 'City Center', state: 'Andhra Pradesh', regionSlug: null },
  araku: { stationCode: 'ARK', stationName: 'Araku Railway Station (VSKP Line)', dist: 'Scenic Vistadome Route', state: 'Andhra Pradesh', regionSlug: null },
  darjeeling: { stationCode: 'NJP', stationName: 'New Jalpaiguri (NJP) / Darjeeling (DJ)', dist: '72 km (NJP) + Toy Train', state: 'West Bengal', regionSlug: null },
  kalimpong: { stationCode: 'NJP', stationName: 'New Jalpaiguri Junction', dist: '75 km', state: 'West Bengal', regionSlug: null },
  sundarbans: { stationCode: 'CG', stationName: 'Canning / Sealdah (SDAH)', dist: 'Ghat ferry from Godkhali', state: 'West Bengal', regionSlug: null },
  gangtok: { stationCode: 'NJP', stationName: 'New Jalpaiguri Junction', dist: '120 km', state: 'Sikkim', regionSlug: null },
  pelling: { stationCode: 'NJP', stationName: 'New Jalpaiguri Junction', dist: '135 km', state: 'Sikkim', regionSlug: null },
  tawang: { stationCode: 'RNY', stationName: 'Rangiya Jn / Guwahati (GHY)', dist: 'Hill route via Tezpur', state: 'Arunachal Pradesh', regionSlug: null },
  ziro: { stationCode: 'NHLN', stationName: 'Naharlagun Railway Station', dist: '100 km', state: 'Arunachal Pradesh', regionSlug: null },
  kaziranga: { stationCode: 'FKG', stationName: 'Furkating Jn / Guwahati (GHY)', dist: '75 km / 195 km', state: 'Assam', regionSlug: null },
  majuli: { stationCode: 'JTTN', stationName: 'Jorhat Town / Mariani Jn (MXN)', dist: '14 km to Neemati Ferry Ghat', state: 'Assam', regionSlug: null },
  bodh: { stationCode: 'GAYA', stationName: 'Gaya Junction', dist: '16 km to Bodh Gaya', state: 'Bihar', regionSlug: null },
  nalanda: { stationCode: 'NLD', stationName: 'Nalanda / Rajgir (RGD)', dist: '3 km', state: 'Bihar', regionSlug: null },
  somnath: { stationCode: 'VRL', stationName: 'Veraval Junction / Somnath (SMNH)', dist: 'City / 2 km', state: 'Gujarat', regionSlug: null },
  dwarka: { stationCode: 'DWK', stationName: 'Dwarka Railway Station', dist: 'City Center', state: 'Gujarat', regionSlug: null },
};

const INDIA_ORIGIN_COORDS = {
  'new delhi': { name: 'New Delhi, Delhi', lat: 28.6139, lon: 77.209 },
  delhi: { name: 'Delhi, India', lat: 28.6517, lon: 77.2219 },
  mumbai: { name: 'Mumbai, Maharashtra', lat: 19.076, lon: 72.8777 },
  bengaluru: { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946 },
  bangalore: { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946 },
  kolkata: { name: 'Kolkata, West Bengal', lat: 22.5726, lon: 88.3639 },
  chennai: { name: 'Chennai, Tamil Nadu', lat: 13.0827, lon: 80.2707 },
  hyderabad: { name: 'Hyderabad, Telangana', lat: 17.385, lon: 78.4867 },
  pune: { name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567 },
  ahmedabad: { name: 'Ahmedabad, Gujarat', lat: 23.0225, lon: 72.5714 },
  jaipur: { name: 'Jaipur, Rajasthan', lat: 26.9124, lon: 75.7873 },
  lucknow: { name: 'Lucknow, Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  patna: { name: 'Patna, Bihar', lat: 25.5941, lon: 85.1376 },
  chandigarh: { name: 'Chandigarh, India', lat: 30.7333, lon: 76.7794 },
  bhopal: { name: 'Bhopal, Madhya Pradesh', lat: 23.2599, lon: 77.4126 },
  indore: { name: 'Indore, Madhya Pradesh', lat: 22.7196, lon: 75.8577 },
  kochi: { name: 'Kochi, Kerala', lat: 9.9312, lon: 76.2673 },
  guwahati: { name: 'Guwahati, Assam', lat: 26.1445, lon: 91.7362 },
  varanasi: { name: 'Varanasi, Uttar Pradesh', lat: 25.3176, lon: 82.9739 },
  agra: { name: 'Agra, Uttar Pradesh', lat: 27.1767, lon: 78.0081 },
  surat: { name: 'Surat, Gujarat', lat: 21.1702, lon: 72.8311 },
  nagpur: { name: 'Nagpur, Maharashtra', lat: 21.1458, lon: 79.0882 },
};

const BAD_IMAGE_PATTERNS = [
  'map',
  'locator',
  'flag',
  'emblem',
  'coat_of_arms',
  'seal',
  'logo',
  'icon',
  'diagram',
  'chart',
  'symbol',
  'signature',
  'ambox',
  'question_book',
  'commons-logo',
  'wikimedia-logo',
  'wikimedia_logo',
  'blank',
  'graph',
  'location',
  'administrative',
  'census',
  'route_map',
];

const NON_SIGHT_PATTERNS = [
  'district',
  'constituency',
  'tehsil',
  'taluk',
  'taluka',
  'mandal',
  'block',
  'municipal',
  'corporation',
  'ward',
  'airport',
  'railway station',
  'junction',
  'university',
  'college',
  'school',
  'hospital',
  'medical',
  'list of',
  'history of',
  'architecture of',
  'culture of',
  'tourism in',
  'economy of',
  'geography of',
  'climate of',
  'demographics of',
  'hindu temple',
  'election',
  'division',
  'highway',
  'lok sabha',
  'vidhan sabha',
  'stadium',
  'institute',
  'bombing',
  'bombings',
  'metro',
  'disambiguation',
  'festival',
  'cuisine',
  'language',
  'monorail',
];

const NON_PLACE_TITLE_PENALTIES = [
  'varkey',
  ' tea',
  'silk',
  'film',
  'dispute',
  'verdict',
  'annexation',
  'daman and diu',
  'poisoning',
  'telescope',
  'limited',
  'railways',
  'himalayan railway',
  'observatory',
  'football club',
];

const HIDDEN_KEYWORDS = [
  'stepwell',
  'kund',
  'baori',
  'bawdi',
  'waterfall',
  'falls',
  'cascade',
  'cave',
  'caves',
  'viewpoint',
  'village',
  'trek',
  'trail',
  'canyon',
  'gorge',
  'bridge',
  'island',
  'lagoon',
  'sanctuary',
  'reservoir',
  'spring',
  'valley',
  'pass',
  'top station',
  'kundala',
  'echo point',
];

async function safeFetchJson(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': WIKI_USER_AGENT,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  if (raw.startsWith('//')) return `https:${raw}`;
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return null;
}

function extractCanonicalMediaKey(url) {
  const pathOnly = String(url || '').split('?')[0];
  const file = decodeURIComponent(pathOnly.split('/').pop() || '');
  return file.replace(/^\d+px-/i, '').toLowerCase();
}

function isGoodPhoto(url, title = '') {
  if (!url) return false;
  const pathOnly = url.split('?')[0];
  const lowerPath = pathOnly.toLowerCase();
  const filename = (lowerPath.split('/').pop() || '').toLowerCase();
  const lowerTitle = String(title || '').toLowerCase();

  const validExt =
    lowerPath.endsWith('.jpg') ||
    lowerPath.endsWith('.jpeg') ||
    lowerPath.endsWith('.png') ||
    lowerPath.endsWith('.webp') ||
    lowerPath.includes('.jpg/') ||
    lowerPath.includes('.jpeg/') ||
    lowerPath.includes('.png/') ||
    lowerPath.includes('.webp/');

  if (!validExt) return false;
  return !BAD_IMAGE_PATTERNS.some((pat) => filename.includes(pat) || lowerTitle.includes(pat));
}

function cleanCaption(raw, fallback) {
  if (!raw) return fallback;
  const stripped = String(raw).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (!stripped || stripped.length < 3) return fallback;
  return stripped.length > 120 ? `${stripped.slice(0, 117)}...` : stripped;
}

function cleanFileTitle(title) {
  return String(title || '')
    .replace(/^File:/i, '')
    .replace(/\.(jpg|jpeg|png|webp)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDurationMinutes(totalMins) {
  const mins = Math.max(15, Math.round(totalMins));
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

function detectStateFromText(text) {
  if (!text) return null;
  const lower = text.toLowerCase();
  for (const entry of Object.values(STATE_CULTURE_MAP)) {
    if (lower.includes(entry.state.toLowerCase())) {
      return entry.state;
    }
  }
  return null;
}

function rankWikiCandidates(searchItems, rawQuery, stateHint) {
  if (!Array.isArray(searchItems) || searchItems.length === 0) return [];
  const qLower = rawQuery.trim().toLowerCase();
  const stateLower = stateHint ? stateHint.toLowerCase() : '';
  const seen = new Set();
  const candidates = [];

  for (const item of searchItems) {
    const title = String(item.title || '').trim();
    if (!title || seen.has(title)) continue;
    seen.add(title);

    const tLower = title.toLowerCase();
    const snippet = String(item.snippet || '')
      .replace(/<[^>]*>/g, '')
      .toLowerCase();
    let score = 0;

    if (tLower === qLower) score += 150;
    else if (stateLower && tLower === `${qLower}, ${stateLower}`) score += 165;
    else if (tLower === `${qLower}, india`) score += 145;
    else if (tLower.startsWith(`${qLower},`)) score += 85;
    else if (tLower.startsWith(qLower)) score += 20;
    else if (tLower.includes(qLower)) score += 10;

    if (stateLower && (tLower.includes(stateLower) || snippet.includes(stateLower))) {
      score += 45;
    }
    if (
      snippet.includes('city in') ||
      snippet.includes('town in') ||
      snippet.includes('hill station') ||
      snippet.includes('state in') ||
      snippet.includes('municipality')
    ) {
      score += 35;
    }
    if (snippet.includes('india')) score += 15;
    if (tLower.includes('disambiguation') || snippet.includes('may refer to')) score -= 200;
    if (NON_SIGHT_PATTERNS.some((p) => tLower.includes(p))) score -= 50;
    if (NON_PLACE_TITLE_PENALTIES.some((p) => tLower.includes(p))) score -= 90;

    candidates.push({ title, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.map((c) => c.title);
}

async function fetchWikiArticleBundle(wikiTitle) {
  const encodedTitle = encodeURIComponent(wikiTitle.replace(/ /g, '_'));
  const [summary, mediaList, detailExtract] = await Promise.all([
    safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodedTitle}`, 6000),
    safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/media-list/${encodedTitle}`, 6000),
    safeFetchJson(
      `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|coordinates|pageimages&exintro=false&explaintext=true&exchars=1800&piprop=original&titles=${encodedTitle}&format=json`,
      6000,
    ),
  ]);
  return { summary, mediaList, detailExtract };
}

async function resolveGeoAndWiki(query) {
  const cleanQ = query.trim();
  const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    cleanQ,
  )}&countrycodes=in&format=jsonv2&addressdetails=1&limit=3`;
  const wikiIndiaUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    `${cleanQ} India`,
  )}&srlimit=6&format=json`;
  const wikiDirectUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    cleanQ,
  )}&srlimit=5&format=json`;

  const [nomRes, wikiIndiaRes, wikiDirectRes] = await Promise.all([
    safeFetchJson(nominatimUrl, 6000),
    safeFetchJson(wikiIndiaUrl, 6000),
    safeFetchJson(wikiDirectUrl, 6000),
  ]);

  const nomTop = Array.isArray(nomRes) && nomRes.length > 0 ? nomRes[0] : null;
  const rawStateFromNom = nomTop?.address?.state || nomTop?.address?.['ISO3166-2-lvl4'] || null;
  const stateHint =
    rawStateFromNom && !String(rawStateFromNom).startsWith('IN-') ? String(rawStateFromNom) : null;

  const combinedWiki = [
    ...(Array.isArray(wikiIndiaRes?.query?.search) ? wikiIndiaRes.query.search : []),
    ...(Array.isArray(wikiDirectRes?.query?.search) ? wikiDirectRes.query.search : []),
  ];

  const rankedTitles = rankWikiCandidates(combinedWiki, cleanQ, stateHint);
  const firstTitle = rankedTitles[0] || (stateHint ? `${cleanQ}, ${stateHint}` : cleanQ);

  let bundle = await fetchWikiArticleBundle(firstTitle);

  if (bundle.summary?.type === 'disambiguation') {
    const fallbackTitle =
      rankedTitles.find((t) => t !== firstTitle && !t.toLowerCase().includes('disambiguation')) ||
      (stateHint ? `${cleanQ}, ${stateHint}` : null);
    if (fallbackTitle) {
      bundle = await fetchWikiArticleBundle(fallbackTitle);
    }
  }

  const { summary, mediaList, detailExtract } = bundle;
  const pagesObj = detailExtract?.query?.pages || {};
  const firstPage = Object.values(pagesObj)[0] || {};

  const lat =
    summary?.coordinates?.lat ??
    firstPage?.coordinates?.[0]?.lat ??
    (nomTop?.lat ? Number(nomTop.lat) : null);
  const lon =
    summary?.coordinates?.lon ??
    firstPage?.coordinates?.[0]?.lon ??
    (nomTop?.lon ? Number(nomTop.lon) : null);

  const summaryText = String(summary?.extract || '').trim();
  const extendedText = String(firstPage?.extract || '').trim();

  const stateName =
    stateHint ||
    detectStateFromText(`${summaryText} ${extendedText} ${nomTop?.display_name || ''}`) ||
    'India';

  return {
    title: summary?.title || nomTop?.name || cleanQ,
    description: summary?.description || `Cultural & travel destination in ${stateName}`,
    summaryText,
    extendedText,
    stateName,
    district: nomTop?.address?.state_district || nomTop?.address?.county || nomTop?.address?.city || cleanQ,
    lat: Number.isFinite(lat) ? Number(lat) : null,
    lon: Number.isFinite(lon) ? Number(lon) : null,
    leadPhoto:
      normalizeUrl(summary?.originalimage?.source) ||
      normalizeUrl(firstPage?.original?.source) ||
      normalizeUrl(summary?.thumbnail?.source),
    mediaItems: Array.isArray(mediaList?.items) ? mediaList.items : [],
  };
}

async function buildPhotoGallery(leadPhoto, title, stateName, mediaItems, lat, lon) {
  const seenFileKeys = new Set();
  const gallery = [];

  const pushPhoto = (url, caption) => {
    if (!url || !isGoodPhoto(url, caption)) return;
    const key = extractCanonicalMediaKey(url);
    if (!key || seenFileKeys.has(key)) return;
    seenFileKeys.add(key);
    gallery.push({
      url,
      caption: cleanCaption(caption, title),
    });
  };

  if (leadPhoto) {
    const heroCaption = title.toLowerCase().includes(stateName.toLowerCase()) ? title : `${title}, ${stateName}`;
    pushPhoto(leadPhoto, heroCaption);
  }

  for (const item of mediaItems) {
    if (item?.type !== 'image') continue;
    const srcset = Array.isArray(item.srcset) ? item.srcset : [];
    const bestSrc = srcset.length > 0 ? normalizeUrl(srcset[srcset.length - 1]?.src) : null;
    const rawCaption = item.caption?.text || cleanFileTitle(item.title);
    if (bestSrc) {
      pushPhoto(bestSrc, rawCaption);
    }
    if (gallery.length >= 8) break;
  }

  if (gallery.length < 8 && lat !== null && lon !== null) {
    const commonsGeoUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${lat}|${lon}&ggsradius=10000&ggsnamespace=6&ggslimit=16&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=960&format=json`;
    const commonsRes = await safeFetchJson(commonsGeoUrl, 6000);
    const pages = Object.values(commonsRes?.query?.pages || {});
    for (const p of pages) {
      const info = Array.isArray(p.imageinfo) ? p.imageinfo[0] : null;
      if (!info) continue;
      if (typeof info.width === 'number' && info.width < 500) continue;
      const chosenUrl = normalizeUrl(info.thumburl || info.url);
      const desc =
        info.extmetadata?.ObjectName?.value ||
        info.extmetadata?.ImageDescription?.value ||
        cleanFileTitle(p.title);
      pushPhoto(chosenUrl, desc);
      if (gallery.length >= 8) break;
    }
  }

  if (gallery.length < 6) {
    const shortName = title.split(',')[0].trim();
    const commonsSearchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      `${shortName} ${stateName === 'India' ? '' : stateName}`,
    )}&gsrlimit=14&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&format=json`;
    const commonsSearchRes = await safeFetchJson(commonsSearchUrl, 6000);
    const pages = Object.values(commonsSearchRes?.query?.pages || {});
    for (const p of pages) {
      const info = Array.isArray(p.imageinfo) ? p.imageinfo[0] : null;
      if (!info) continue;
      if (typeof info.width === 'number' && info.width < 500) continue;
      const chosenUrl = normalizeUrl(info.thumburl || info.url);
      const desc =
        info.extmetadata?.ObjectName?.value ||
        info.extmetadata?.ImageDescription?.value ||
        cleanFileTitle(p.title);
      pushPhoto(chosenUrl, desc);
      if (gallery.length >= 8) break;
    }
  }

  const heroImage = gallery[0]?.url || leadPhoto || null;
  return { heroImage, gallery };
}

async function discoverNearbyPlaces(mainTitle, stateName, lat, lon) {
  const shortMain = mainTitle.split(',')[0].trim();
  const stateLower = stateName.toLowerCase();

  const requests = [
    safeFetchJson(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        `${shortMain} fort palace temple waterfall lake viewpoint cave garden dam sanctuary`,
      )}&srlimit=15&format=json`,
      6000,
    ),
  ];

  if (lat !== null && lon !== null) {
    requests.unshift(
      safeFetchJson(
        `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lon}&gsradius=10000&gslimit=30&format=json`,
        6000,
      ),
    );
  }

  const results = await Promise.all(requests);
  const geoList =
    lat !== null && lon !== null && Array.isArray(results[0]?.query?.geosearch) ? results[0].query.geosearch : [];
  const searchList = Array.isArray((lat !== null && lon !== null ? results[1] : results[0])?.query?.search)
    ? (lat !== null && lon !== null ? results[1] : results[0]).query.search
    : [];

  const candidateIds = [];
  const seenIds = new Set();

  const acceptTitle = (t) => {
    const lower = String(t || '').trim().toLowerCase();
    if (!lower) return false;
    if (lower === mainTitle.toLowerCase() || lower === shortMain.toLowerCase() || lower === stateLower || lower === 'india') {
      return false;
    }
    return !NON_SIGHT_PATTERNS.some((pat) => lower.includes(pat));
  };

  for (const item of [...geoList, ...searchList]) {
    if (!item?.pageid || seenIds.has(item.pageid)) continue;
    if (!acceptTitle(item.title)) continue;
    seenIds.add(item.pageid);
    candidateIds.push(item.pageid);
    if (candidateIds.length >= 22) break;
  }

  if (candidateIds.length === 0) return [];

  const detailsUrl = `https://en.wikipedia.org/w/api.php?action=query&pageids=${candidateIds.join(
    '|',
  )}&prop=pageimages|extracts|coordinates&piprop=thumbnail&pithumbsize=720&exintro=true&explaintext=true&exsentences=2&format=json`;
  const detailsRes = await safeFetchJson(detailsUrl, 6000);
  const pages = Object.values(detailsRes?.query?.pages || {});

  const buildCardsFromRadius = (maxRadiusKm) => {
    const items = [];
    for (const p of pages) {
      const name = String(p.title || '').trim();
      const extract = String(p.extract || '').trim();
      if (!name || extract.length < 40) continue;

      const pLat = p.coordinates?.[0]?.lat;
      const pLon = p.coordinates?.[0]?.lon;
      const hasCoords = typeof pLat === 'number' && typeof pLon === 'number';
      const distKm = lat !== null && lon !== null && hasCoords ? haversineKm(lat, lon, pLat, pLon) : null;

      if (lat !== null && lon !== null) {
        const mentionsCity =
          name.toLowerCase().includes(shortMain.toLowerCase()) || extract.toLowerCase().includes(shortMain.toLowerCase());
        if (distKm !== null && distKm > maxRadiusKm) continue;
        if (distKm === null && !mentionsCity) continue;
      }

      const lower = `${name} ${extract}`.toLowerCase();
      const thumb = normalizeUrl(p.thumbnail?.source);
      const hasHiddenKw = HIDDEN_KEYWORDS.some((kw) => lower.includes(kw));

      items.push({
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name,
        category: hasHiddenKw ? 'hidden' : 'must',
        distanceLabel:
          distKm !== null ? (distKm === 0 ? 'City Center' : `${distKm} km from center`) : `Around ${shortMain}`,
        summary: extract,
        imageUrl: thumb && isGoodPhoto(thumb, name) ? thumb : null,
        _sortDist: distKm ?? 25,
        _hasImg: Boolean(thumb && isGoodPhoto(thumb, name)),
      });
    }
    return items;
  };

  let places = buildCardsFromRadius(45);
  if (places.length < 3) {
    places = buildCardsFromRadius(90);
  }

  places.sort((a, b) => Number(b._hasImg) - Number(a._hasImg) || a._sortDist - b._sortDist);

  return places.slice(0, 8).map((p, idx) => ({
    slug: p.slug,
    name: p.name,
    category: idx >= 4 && p.category === 'must' ? 'hidden' : p.category,
    distanceLabel: p.distanceLabel,
    summary: p.summary,
    imageUrl: p.imageUrl,
  }));
}

async function resolveNearestRailhead(rawQuery, district, stateCulture, lat, lon) {
  const hintKey = rawQuery.trim().toLowerCase();
  for (const [k, hint] of Object.entries(CURATED_HINTS)) {
    if (hintKey === k || hintKey.includes(k)) {
      return {
        primaryCode: hint.stationCode,
        primaryName: hint.stationName,
        distanceLabel: hint.dist,
        curatedRegionSlug: hint.regionSlug,
        alternates: stateCulture.majorRailHubs || [],
      };
    }
  }

  let matches = await searchStationsByName(rawQuery, 6);
  if (matches.length === 0 && district && district.toLowerCase() !== rawQuery.toLowerCase()) {
    matches = await searchStationsByName(district, 6);
  }

  if (matches.length > 0) {
    const preferred =
      matches.find((m) => m.isMajor) ||
      matches.find((m) => /junction|\bjn\b|city|central|terminus/i.test(m.name)) ||
      matches[0];
    return {
      primaryCode: preferred.code,
      primaryName: preferred.name,
      distanceLabel: 'Direct / City Railhead',
      curatedRegionSlug: null,
      alternates: matches
        .filter((m) => m.code !== preferred.code)
        .slice(0, 3)
        .map((m) => ({ code: m.code, name: m.name })),
    };
  }

  if (lat !== null && lon !== null) {
    const overpassQuery = `[out:json][timeout:4];node["railway"="station"](around:90000,${lat},${lon});out 8;`;
    const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;
    const opRes = await safeFetchJson(overpassUrl, 5000);
    const elements = Array.isArray(opRes?.elements) ? opRes.elements : [];

    const withDist = elements
      .filter((el) => el.tags?.name && typeof el.lat === 'number' && typeof el.lon === 'number')
      .map((el) => ({
        name: String(el.tags.name).replace(/Railway Station/i, '').trim(),
        ref: el.tags.ref ? String(el.tags.ref).toUpperCase() : null,
        distKm: haversineKm(lat, lon, el.lat, el.lon),
      }))
      .sort((a, b) => a.distKm - b.distKm);

    if (withDist.length > 0) {
      const closest = withDist[0];
      const rcMatch = await searchStationsByName(closest.name, 3);
      if (rcMatch.length > 0) {
        return {
          primaryCode: rcMatch[0].code,
          primaryName: rcMatch[0].name,
          distanceLabel: `~${closest.distKm} km away`,
          curatedRegionSlug: null,
          alternates: stateCulture.majorRailHubs || [],
        };
      }
    }
  }

  const hubs = stateCulture.majorRailHubs || [];
  if (hubs.length > 0) {
    return {
      primaryCode: hubs[0].code,
      primaryName: hubs[0].name,
      distanceLabel: `Major ${stateCulture.state} Rail Hub`,
      curatedRegionSlug: null,
      alternates: hubs.slice(1),
    };
  }

  return {
    primaryCode: 'NDLS',
    primaryName: 'Check nearest junction on NTES',
    distanceLabel: 'Regional Railhead',
    curatedRegionSlug: null,
    alternates: [],
  };
}

function buildDetailedHowToGoSteps({ title, stateCulture, railInfo, busHub }) {
  const shortTitle = title.split(',')[0].trim();
  const isDirectStation = /direct|city center/i.test(railInfo.distanceLabel);
  const altList =
    railInfo.alternates && railInfo.alternates.length > 0
      ? ` Nearby alternative stations: ${railInfo.alternates.map((s) => `${s.name} (${s.code})`).join(', ')}.`
      : '';

  return [
    {
      title: 'Step 1: Set Your Starting Point & Pick Mode (Train vs Road)',
      detail: `Use the route map on the left ("Use My Current Location" or type your city) to see highway distance and driving time to ${shortTitle}. For journeys under 300 km, ${stateCulture.busOperator} buses or road drives are quick; for longer trips across India, take a train first.`,
    },
    {
      title: `Step 2: Reach ${railInfo.primaryName} (${railInfo.primaryCode}) by Train`,
      detail: isDirectStation
        ? `${shortTitle} has direct train connectivity at ${railInfo.primaryName} (${railInfo.primaryCode}). Search live trains, timings, and class fares directly in the Trains section below.${altList}`
        : `Take a long-distance express train to ${railInfo.primaryName} (${railInfo.primaryCode}), located ${railInfo.distanceLabel} from ${shortTitle}.${altList}`,
    },
    {
      title: `Step 3: Overnight & Intercity Buses via ${stateCulture.busOperator}`,
      detail: `Official state buses (${stateCulture.busOperator} AC Volvo, Deluxe, and Ordinary coaches) connect ${busHub} with major cities across ${stateCulture.state} and neighboring states. Check official timetables in the Bus tab below.`,
    },
    {
      title: `Step 4: Station / Bus Stand to Main City & Hotel (Last Mile)`,
      detail: isDirectStation
        ? `Outside ${railInfo.primaryCode} station and ${busHub}, prepaid auto-rickshaws, e-rickshaws, app cabs, and local city buses reach hotels and heritage areas within 10–25 minutes.`
        : `From ${railInfo.primaryCode} or the highway hub, board a local ${stateCulture.busOperator} connecting bus or hire a shared taxi / private cab for the scenic ${railInfo.distanceLabel} stretch into ${shortTitle}.`,
    },
    {
      title: `Step 5: Best Local Sightseeing Order (${stateCulture.bestSeason})`,
      detail: `Explore busy Must-Visit forts, temples, or markets early morning (6:30–10:00 AM) when weather and crowds are mildest, then visit quiet Hidden Gems and viewpoints late afternoon before sunset.`,
    },
  ];
}

function buildOverviewParagraphs(summaryText, extendedText) {
  const source = extendedText && extendedText.length > summaryText.length ? extendedText : summaryText;
  const cleaned = source
    .replace(/={2,}[^=]+={2,}/g, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 45);
  return cleaned.slice(0, 3);
}

function parseCoord(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function computeTravelRoute({ fromLat, fromLon, fromName, toLat, toLon, toName }) {
  let sLat = parseCoord(fromLat);
  let sLon = parseCoord(fromLon);
  let dLat = parseCoord(toLat);
  let dLon = parseCoord(toLon);

  let originLabel = String(fromName || '').trim();
  const destLabel = String(toName || 'Destination').trim();

  if ((sLat === null || sLon === null) && originLabel) {
    const preset = INDIA_ORIGIN_COORDS[originLabel.toLowerCase()];
    if (preset) {
      sLat = preset.lat;
      sLon = preset.lon;
      originLabel = preset.name;
    } else {
      const nomFrom = await safeFetchJson(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          originLabel,
        )}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`,
        5500,
      );
      if (Array.isArray(nomFrom) && nomFrom[0]) {
        sLat = Number(nomFrom[0].lat);
        sLon = Number(nomFrom[0].lon);
        originLabel = nomFrom[0].name || originLabel;
      }
    }
  } else if (sLat !== null && sLon !== null && !originLabel) {
    const rev = await safeFetchJson(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${sLat}&lon=${sLon}`,
      4500,
    );
    const addr = rev?.address || {};
    const cityPart = addr.city || addr.town || addr.village || addr.state_district || addr.suburb || 'Your Current Location';
    originLabel = addr.state ? `${cityPart}, ${addr.state}` : cityPart;
  }

  if ((dLat === null || dLon === null) && destLabel) {
    const presetDest = INDIA_ORIGIN_COORDS[destLabel.toLowerCase()];
    if (presetDest) {
      dLat = presetDest.lat;
      dLon = presetDest.lon;
    } else {
      const nomTo = await safeFetchJson(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          destLabel,
        )}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`,
        5500,
      );
      if (Array.isArray(nomTo) && nomTo[0]) {
        dLat = Number(nomTo[0].lat);
        dLon = Number(nomTo[0].lon);
      }
    }
  }

  if (!Number.isFinite(sLat) || !Number.isFinite(sLon) || !Number.isFinite(dLat) || !Number.isFinite(dLon)) {
    throw new Error('Could not resolve coordinates for starting city or destination in India.');
  }

  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${sLon},${sLat};${dLon},${dLat}?overview=simplified&geometries=geojson`;
  const osrmRes = await safeFetchJson(osrmUrl, 6000);
  const osrmRoute = Array.isArray(osrmRes?.routes) && osrmRes.routes[0] ? osrmRes.routes[0] : null;

  let distanceKm = 0;
  let roadDurationText = '';
  let path = [];
  let mode = 'road-osrm';

  if (osrmRoute && Array.isArray(osrmRoute.geometry?.coordinates)) {
    distanceKm = Math.max(1, Math.round(osrmRoute.distance / 1000));
    const adjustedMins = Math.round((osrmRoute.duration / 60) * 1.15);
    roadDurationText = formatDurationMinutes(adjustedMins);
    path = osrmRoute.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  } else {
    const straight = haversineKm(sLat, sLon, dLat, dLon);
    distanceKm = Math.max(1, Math.round(straight * 1.25));
    roadDurationText = formatDurationMinutes((distanceKm / 48) * 60);
    path = [
      [sLat, sLon],
      [dLat, dLon],
    ];
    mode = 'estimated';
  }

  const estTrainText = formatDurationMinutes((distanceKm / 58) * 60);

  return {
    from: { name: originLabel || 'Your Location', lat: sLat, lon: sLon },
    to: { name: destLabel, lat: dLat, lon: dLon },
    distanceKm,
    durationText: roadDurationText,
    estTrainText,
    mode,
    path,
  };
}

export async function buildDynamicDestination(rawQuery) {
  const cleanQ = String(rawQuery || '').trim();
  const geo = await resolveGeoAndWiki(cleanQ);
  const stateCulture = getStateCulture(geo.stateName);

  const [{ heroImage, gallery }, places, railInfo] = await Promise.all([
    buildPhotoGallery(geo.leadPhoto, geo.title, stateCulture.state, geo.mediaItems, geo.lat, geo.lon),
    discoverNearbyPlaces(geo.title, stateCulture.state, geo.lat, geo.lon),
    resolveNearestRailhead(cleanQ, geo.district, stateCulture, geo.lat, geo.lon),
  ]);

  const overviewParagraphs = buildOverviewParagraphs(geo.summaryText, geo.extendedText);
  const shortName = geo.title.split(',')[0].trim();
  const busHub = `${shortName} Bus Stand`;

  return {
    slug: cleanQ.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    query: cleanQ,
    title: geo.title,
    subtitle: geo.description,
    state: stateCulture.state,
    zone: stateCulture.zone,
    coordinates: geo.lat !== null && geo.lon !== null ? { lat: geo.lat, lon: geo.lon } : null,
    curatedRegionSlug: railInfo.curatedRegionSlug,
    heroImage,
    quickFacts: {
      cultureHighlight: stateCulture.heritageAndCraft,
      nearestStationName: railInfo.primaryName,
      nearestStationCode: railInfo.primaryCode,
      nearestStationDistance: railInfo.distanceLabel,
      busHub: `${shortName} Central Bus Stand / ${stateCulture.busOperator}`,
      busOperator: stateCulture.busOperator,
      busPortalUrl: stateCulture.busPortalUrl,
      bestTime: stateCulture.bestSeason,
      idealStay: '2 – 3 Days',
    },
    about: {
      overview:
        overviewParagraphs.length > 0
          ? overviewParagraphs
          : [`${geo.title} is a notable travel destination in ${stateCulture.state}, India.`],
      heritageAndCraft: stateCulture.heritageAndCraft,
      cuisine: stateCulture.cuisine,
      etiquette: stateCulture.etiquette,
    },
    gallery,
    places,
    connectivity: {
      primaryStationCode: railInfo.primaryCode,
      primaryStationName: railInfo.primaryName,
      distanceLabel: railInfo.distanceLabel,
      alternateStations: railInfo.alternates,
      busHub,
      busOperator: stateCulture.busOperator,
      busPortalUrl: stateCulture.busPortalUrl,
      stepByStep: buildDetailedHowToGoSteps({
        title: geo.title,
        stateCulture,
        railInfo,
        busHub,
      }),
    },
  };
}
