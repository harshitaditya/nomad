import type { IndiaRegion } from '../types/travel';

export const REGIONS_PART_1: IndiaRegion[] = [
  {
    slug: 'hampi',
    name: 'Hampi & Anegundi',
    state: 'Karnataka',
    zone: 'South',
    tagline: 'Vijayanagara Stone Heritage & River Villages',
    description:
      'Ancient boulder-strewn capital of the Vijayanagara Empire blending iconic stone temples with quiet coracle river trails and timeless village heritage.',
    traditionHighlight: '14th-century Dravidian temple craft, Tungabhadra coracle boats & ancient Kishkindha legends',
    keywords: ['hampi', 'karnataka', 'hosapete', 'hospet', 'anegundi', 'sanapur', 'vittala', 'matanga'],
    accentGradient: 'from-amber-500/20 via-orange-500/10 to-teal-500/15',
    places: [
      {
        slug: 'vittala-temple',
        name: 'Vittala Temple & Stone Chariot',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Feb (Morning)',
        idealTime: '2.5 – 3 hrs',
        distanceFromHub: '15 km from Hosapete Jn (HPT)',
        culturalNote: 'Built in the 15th–16th century under Vijayanagara rulers, famed for its monolithic Stone Chariot and 56 musical granite pillars.',
        summary:
          'UNESCO architectural marvel on the southern bank of the Tungabhadra River, connected by a historic stone-pillared bazaar trail.',
        train: {
          nearestStation: 'Hosapete Junction',
          stationCode: 'HPT',
          alternateHub: 'SSS Hubballi Junction (UBL) — ~144 km west (major broad-gauge junction)',
          trains: [
            {
              number: '16592',
              name: 'Hampi Express',
              route: 'Mysuru / KSR Bengaluru → Hosapete (HPT)',
              frequency: 'Daily',
              duration: '~8.5 – 9 hrs (from Bengaluru)',
            },
            {
              number: '17415',
              name: 'Haripriya Express',
              route: 'Tirupati → Hosapete (HPT) → Kolhapur',
              frequency: 'Daily',
              duration: 'Overnight from Tirupati',
            },
            {
              number: '18048',
              name: 'Amaravati Express',
              route: 'Vasco da Gama (Goa) → Hosapete (HPT) → Shalimar',
              frequency: '4 days/wk',
              duration: '~6.5 hrs from Goa',
            },
          ],
          lastMile:
            'Take an auto or KSRTC shuttle bus from Hosapete to Hampi Bazaar (25 mins), then walk or board the heritage electric buggy from Gejjala Mantapa.',
        },
        bus: {
          nearestStand: 'Hampi Bazaar Bus Stand (2 km) / Hosapete Central Bus Stand (15 km)',
          officialPortalName: 'KSRTC (Karnataka Govt)',
          officialPortalUrl: 'https://ksrtc.in/',
          operators: [
            {
              operator: 'KSRTC (Govt)',
              serviceType: 'Airavat Volvo / Rajahamsa / Express',
              route: 'Bengaluru, Mysuru, Hubballi, Gokarna → Hosapete',
              frequency: 'Frequent daily & overnight',
            },
            {
              operator: 'KSRTC Local Shuttle',
              serviceType: 'Ordinary City Bus',
              route: 'Hosapete Bus Stand → Hampi Bazaar',
              frequency: 'Every 20 – 30 mins',
            },
          ],
          localTip: 'Arrive before 8:30 AM to beat midday sun across the open granite courtyard.',
        },
        steps: [
          {
            title: 'Reach Hosapete (HPT) by Train or KSRTC Bus',
            detail: 'Board 16592 Hampi Express from Bengaluru/Mysuru or 18048 Amaravati Express from Goa/Coastal AP to Hosapete.',
          },
          {
            title: 'Hosapete → Hampi Bazaar (13 km)',
            detail: 'Catch a KSRTC local bus outside Hosapete Bus Stand (~25 mins) or hire an auto-rickshaw.',
          },
          {
            title: 'Hampi Bazaar → Vittala Temple (2 km)',
            detail: 'Walk the scenic Tungabhadra river footpath past Achyutaraya Temple, or take the temple-road electric buggy.',
          },
        ],
      },
      {
        slug: 'anegundi-village',
        name: 'Anegundi Heritage Village',
        category: 'hidden',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '18 km from Hosapete Jn (HPT)',
        culturalNote: 'Older than Hampi itself, home to banana-fibre artisans, traditional Karnataka courtyard homes, and Pampa Sarovar.',
        summary:
          'A quiet living heritage village on the northern bank of the Tungabhadra with ancient fort gates, paddy fields, and timeless rural warmth.',
        train: {
          nearestStation: 'Hosapete Junction',
          stationCode: 'HPT',
          alternateHub: 'Koppal (KBL) — ~35 km west',
          trains: [
            {
              number: '16592',
              name: 'Hampi Express',
              route: 'Mysuru / Bengaluru → Hosapete (HPT)',
              frequency: 'Daily',
              duration: '~8.5 – 9 hrs',
            },
            {
              number: '17225',
              name: 'Amaravati Express',
              route: 'Narasapur / Vijayawada / Guntakal → Hosapete (HPT)',
              frequency: 'Daily',
              duration: 'Overnight from AP',
            },
          ],
          lastMile:
            'Travel by KSRTC bus or cab from Hosapete via Bukkasagara bridge / Gangavathi road (35–40 mins), or cross by river ferry from Hampi when active.',
        },
        bus: {
          nearestStand: 'Anegundi Village Stop / Gangavathi Bus Stand (14 km)',
          officialPortalName: 'KSRTC (Karnataka Govt)',
          officialPortalUrl: 'https://ksrtc.in/',
          operators: [
            {
              operator: 'KSRTC (Govt)',
              serviceType: 'Intercity Express',
              route: 'Bengaluru / Hubballi → Gangavathi',
              frequency: 'Regular daily & overnight',
            },
            {
              operator: 'Local KSRTC Feeder',
              serviceType: 'Rural Bus / Auto',
              route: 'Gangavathi ↔ Anegundi Village',
              frequency: 'Hourly during daytime',
            },
          ],
          localTip: 'Rent a bicycle in Anegundi to explore Chintamani Temple, Gagan Mahal, and Pampa Sarovar.',
        },
        steps: [
          {
            title: 'Arrive at Hosapete (HPT) or Gangavathi',
            detail: 'Take an overnight train to Hosapete or a direct KSRTC bus to Gangavathi.',
          },
          {
            title: 'Cross to the Northern Bank',
            detail: 'Use the road route via Bukkasagara bridge (bus/cab) or check local ferry timings at Hampi river ghat.',
          },
          {
            title: 'Walk or Cycle Through Anegundi',
            detail: 'Visit the Kishkindha Trust craft shop, Huchappa Matha riverside temple, and Pampa Sarovar.',
          },
        ],
      },
      {
        slug: 'sanapur-lake',
        name: 'Sanapur Lake & Boulder Waterfall',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Aug – Feb (Evening)',
        idealTime: '2 – 3 hrs',
        distanceFromHub: '22 km from Hosapete Jn (HPT)',
        culturalNote: 'Traditional round bamboo-and-hide coracles (theppa) are rowed by local villagers across calm boulder-rimmed waters.',
        summary:
          'A peaceful turquoise reservoir tucked behind granite ridges, loved for sunset boulder views, coracle rides, and nearby rocky cascades.',
        train: {
          nearestStation: 'Hosapete Junction',
          stationCode: 'HPT',
          alternateHub: 'Koppal (KBL) — ~40 km',
          trains: [
            {
              number: '16592',
              name: 'Hampi Express',
              route: 'Bengaluru → Hosapete (HPT)',
              frequency: 'Daily',
              duration: '~8.5 – 9 hrs',
            },
            {
              number: '17322',
              name: 'Jasidih – Vasco Express',
              route: 'Jasidih / Guntakal → Hosapete (HPT) → Goa',
              frequency: 'Weekly (Mon)',
              duration: 'Via Ballari',
            },
          ],
          lastMile: 'Take a local bus towards Gangavathi and alight at Sanapur Cross, or ride an auto/scooter from Virupapur Gadde (~20 mins).',
        },
        bus: {
          nearestStand: 'Sanapur Cross / Gangavathi Bus Stand (12 km)',
          officialPortalName: 'KSRTC (Karnataka Govt)',
          officialPortalUrl: 'https://ksrtc.in/',
          operators: [
            {
              operator: 'KSRTC (Govt)',
              serviceType: 'Ordinary / Express',
              route: 'Hosapete → Gangavathi (via Sanapur Cross)',
              frequency: 'Every 30 – 45 mins',
            },
          ],
          localTip: 'Avoid swimming near unmarked rocky drops; enjoy the evening view and traditional coracle ride safely.',
        },
        steps: [
          {
            title: 'Reach Hosapete or Gangavathi',
            detail: 'Arrive by rail at Hosapete (HPT) or take a direct KSRTC bus to Gangavathi.',
          },
          {
            title: 'Board a Bus or Auto to Sanapur',
            detail: 'Take a Gangavathi–Hampi side road bus or auto and stop at Sanapur village.',
          },
          {
            title: 'Walk to the Reservoir Ridge',
            detail: 'Walk 10 minutes past the canal bridge to reach the calm lake banks for sunset.',
          },
        ],
      },
      {
        slug: 'matanga-hill',
        name: 'Matanga Hill Sunrise Viewpoint',
        category: 'must',
        vibe: 'Mountains & Canyons',
        bestTime: 'Oct – Feb (Dawn)',
        idealTime: '1.5 – 2 hrs',
        distanceFromHub: '14 km from Hosapete Jn (HPT)',
        culturalNote: 'Mentioned in Ramayana folklore as Sage Matanga’s hermitage, offering a sweeping panorama of the sacred Tungabhadra bend.',
        summary:
          'The highest rocky vantage point in central Hampi with 360-degree sunrise views over Virupaksha Temple and glowing granite hills.',
        train: {
          nearestStation: 'Hosapete Junction',
          stationCode: 'HPT',
          alternateHub: 'Toranagallu (TNGL) — ~35 km',
          trains: [
            {
              number: '16592',
              name: 'Hampi Express',
              route: 'Bengaluru → Hosapete (HPT)',
              frequency: 'Daily',
              duration: 'Arrives ~07:00 AM',
            },
            {
              number: '17415',
              name: 'Haripriya Express',
              route: 'Tirupati → Hosapete (HPT)',
              frequency: 'Daily',
              duration: 'Via Guntakal',
            },
          ],
          lastMile: 'Take a morning KSRTC bus or auto from Hosapete to Hampi Bazaar (25 mins), then hike 25–30 mins up the stone steps.',
        },
        bus: {
          nearestStand: 'Hampi Bazaar Bus Stand (800 m from base trail)',
          officialPortalName: 'KSRTC (Karnataka Govt)',
          officialPortalUrl: 'https://ksrtc.in/',
          operators: [
            {
              operator: 'KSRTC (Govt)',
              serviceType: 'Morning Shuttle',
              route: 'Hosapete → Hampi Bazaar',
              frequency: '5:30 AM onwards',
            },
          ],
          localTip: 'Stay near Hampi Bazaar the night before and start climbing at 5:30 AM with a torch and sturdy shoes.',
        },
        steps: [
          {
            title: 'Arrive at Hosapete & Stay Near Hampi Bazaar',
            detail: 'Reach Hampi Bazaar the evening before so you can walk to the trailhead before dawn.',
          },
          {
            title: 'Find the Stone Steps East of Virupaksha',
            detail: 'Walk 10 minutes east from Virupaksha Temple along the bazaar road past the Nandi statue.',
          },
          {
            title: 'Climb 30 Minutes to Veerabhadra Rooftop',
            detail: 'Follow the carved stone staircase up to the flat temple roof at the summit for sunrise.',
          },
        ],
      },
    ],
  },
  {
    slug: 'meghalaya',
    name: 'Meghalaya (Shillong & Dawki)',
    state: 'Meghalaya',
    zone: 'Northeast',
    tagline: 'Living Root Bridges, Bamboo Skywalks & Emerald Rivers',
    description:
      'Misty East Khasi Hills famous for community-protected forests, centuries-old living Ficus root bridges, and glass-clear border rivers.',
    traditionHighlight: 'Khasi & Jaintia matrilineal village stewardship, Jingkieng Jri living root architecture & bamboo bridges',
    keywords: ['meghalaya', 'shillong', 'mawlynnong', 'dawki', 'riwai', 'shnongpdeng', 'laitlum', 'mawryngkhang', 'guwahati'],
    accentGradient: 'from-emerald-500/20 via-teal-500/10 to-sky-500/15',
    places: [
      {
        slug: 'riwai-root-bridge',
        name: 'Riwai Living Root Bridge & Mawlynnong',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Apr',
        idealTime: 'Half Day',
        distanceFromHub: '170 km from Guwahati Rail (GHY)',
        culturalNote: 'Guided across generations by Khasi villagers using aerial roots of rubber fig trees—zero steel or concrete.',
        summary:
          'Iconic single-decker living root suspension bridge nestled beside Mawlynnong, celebrated across India for community cleanliness.',
        train: {
          nearestStation: 'Guwahati Railway Station',
          stationCode: 'GHY',
          alternateHub: 'Kamakhya Junction (KYQ) — ~175 km (major Northeast rail hub)',
          trains: [
            {
              number: '12424',
              name: 'Dibrugarh Rajdhani Express',
              route: 'New Delhi (NDLS) → Guwahati (GHY)',
              frequency: 'Daily',
              duration: '~26 hrs 50 mins',
            },
            {
              number: '12345',
              name: 'Saraighat Express',
              route: 'Howrah (HWH) → Guwahati (GHY)',
              frequency: 'Daily',
              duration: '~17 hrs 35 mins',
            },
            {
              number: '22227',
              name: 'NJP – Guwahati Vande Bharat',
              route: 'New Jalpaiguri (NJP) → Guwahati (GHY)',
              frequency: '6 days/wk (exc. Tue)',
              duration: '~5 hrs 30 mins',
            },
          ],
          lastMile: 'Travel from Guwahati to Shillong (~3 hrs via ASTC/MTC bus or shared cab), then ~2.5 hrs south to Riwai/Mawlynnong.',
        },
        bus: {
          nearestStand: 'Shillong Bara Bazaar / MTC Stand (78 km away)',
          officialPortalName: 'Meghalaya Transport (MTC)',
          officialPortalUrl: 'https://megtransport.gov.in/',
          operators: [
            {
              operator: 'ASTC / MTC (Govt)',
              serviceType: 'Hill Interstate Bus',
              route: 'Guwahati Paltan Bazaar / ISBT → Shillong',
              frequency: 'Every 30 – 60 mins (daytime)',
            },
            {
              operator: 'Shared Sumo / Feeder Taxi',
              serviceType: 'Local Village Line',
              route: 'Shillong Bara Bazaar → Pynursla → Riwai / Mawlynnong',
              frequency: 'Morning to early afternoon',
            },
          ],
          localTip: 'Shared Sumos from Shillong leave early; carry cash for small village parking & bridge upkeep fees.',
        },
        steps: [
          {
            title: 'Take a Train to Guwahati (GHY)',
            detail: 'Guwahati is the primary broad-gauge railhead connecting Meghalaya with Delhi, Kolkata, and South India.',
          },
          {
            title: 'Guwahati → Shillong (95 km)',
            detail: 'Board an ASTC/MTC bus or shared taxi up NH-6 to Shillong (~3 hrs).',
          },
          {
            title: 'Shillong → Riwai & Mawlynnong (78 km)',
            detail: 'Take a morning shared Sumo or cab via Pynursla; stop at Riwai trailhead and walk 15 mins down stone steps.',
          },
        ],
      },
      {
        slug: 'mawryngkhang-bamboo-trek',
        name: 'Mawryngkhang Bamboo Skywalk Trek',
        category: 'hidden',
        vibe: 'Mountains & Canyons',
        bestTime: 'Oct – May',
        idealTime: '3 – 4 hrs Trek',
        distanceFromHub: '145 km from Guwahati Rail (GHY)',
        culturalNote: 'Entirely handcrafted and maintained every season by Wahkhen villagers using local bamboo and cane lashing.',
        summary:
          'A thrilling canyon-side bamboo walkway suspended above rushing turquoise streams leading to the towering "King of Stones" ridge.',
        train: {
          nearestStation: 'Guwahati Railway Station',
          stationCode: 'GHY',
          alternateHub: 'Kamakhya Junction (KYQ)',
          trains: [
            {
              number: '22227',
              name: 'NJP – Guwahati Vande Bharat',
              route: 'New Jalpaiguri (NJP) → Guwahati (GHY)',
              frequency: '6 days/wk (exc. Tue)',
              duration: '~5 hrs 30 mins',
            },
            {
              number: '12509',
              name: 'SMVT Bengaluru – Guwahati SF',
              route: 'SMVT Bengaluru → Guwahati (GHY)',
              frequency: '3 days/wk',
              duration: '~53 hrs',
            },
          ],
          lastMile: 'Reach Shillong from Guwahati, then travel ~45 km south towards Pynursla to Wahkhen village.',
        },
        bus: {
          nearestStand: 'Wahkhen Village Gate (45 km from Shillong)',
          officialPortalName: 'Meghalaya Transport (MTC)',
          officialPortalUrl: 'https://megtransport.gov.in/',
          operators: [
            {
              operator: 'ASTC / MTC (Govt)',
              serviceType: 'Guwahati–Shillong Bus',
              route: 'Guwahati → Shillong',
              frequency: 'Regular daytime',
            },
            {
              operator: 'Pynursla-bound Sumo',
              serviceType: 'Shared Taxi',
              route: 'Shillong Bara Bazaar → Wahkhen Turnoff',
              frequency: 'Morning departures',
            },
          ],
          localTip: 'Start the trek before 10 AM and arrange return transport in advance as Wahkhen has minimal evening buses.',
        },
        steps: [
          {
            title: 'Arrive in Shillong via Guwahati',
            detail: 'Take a train to Guwahati (GHY) and ride up to Shillong via ASTC/MTC bus or shared cab.',
          },
          {
            title: 'Shillong → Wahkhen Village (45 km)',
            detail: 'Head south along Pynursla road (~1.5–2 hrs) to the Wahkhen village trek registration counter.',
          },
          {
            title: 'Hike the Bamboo Gorge Trail',
            detail: 'Follow the marked bamboo suspension bridges across the Wahrew canyon to the summit rock.',
          },
        ],
      },
      {
        slug: 'shnongpdeng-river',
        name: 'Shnongpdeng Crystal River',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Nov – Mar (Clear Water)',
        idealTime: '1 Night',
        distanceFromHub: '185 km from Guwahati Rail (GHY)',
        culturalNote: 'Managed by local Jaintia community river cooperatives promoting eco-camping and clean water conservation.',
        summary:
          'A serene upstream stretch of the Umngot River past busy Dawki, where boats appear to float on air over clear pebbles.',
        train: {
          nearestStation: 'Guwahati Railway Station',
          stationCode: 'GHY',
          alternateHub: 'Kamakhya Junction (KYQ)',
          trains: [
            {
              number: '12424',
              name: 'Dibrugarh Rajdhani Express',
              route: 'New Delhi (NDLS) → Guwahati (GHY)',
              frequency: 'Daily',
              duration: '~26 hrs 50 mins',
            },
            {
              number: '15959',
              name: 'Kamrup Express',
              route: 'Howrah (HWH) → Guwahati (GHY)',
              frequency: 'Daily',
              duration: '~20 hrs 30 mins',
            },
          ],
          lastMile: 'Guwahati → Shillong → Dawki (~82 km) → 7 km upstream hill road to Shnongpdeng suspension bridge.',
        },
        bus: {
          nearestStand: 'Dawki Market (7 km away) / Shillong Bara Bazaar',
          officialPortalName: 'Meghalaya Transport (MTC)',
          officialPortalUrl: 'https://megtransport.gov.in/',
          operators: [
            {
              operator: 'Shillong–Dawki Sumo',
              serviceType: 'Shared Mountain Cab',
              route: 'Shillong Bara Bazaar → Dawki',
              frequency: 'Morning to early afternoon',
            },
          ],
          localTip: 'Visit between November and March for crystal transparency; monsoon rains turn the river muddy.',
        },
        steps: [
          {
            title: 'Guwahati → Shillong',
            detail: 'Reach Guwahati by train and travel 3 hours uphill to Shillong.',
          },
          {
            title: 'Shillong → Dawki (82 km)',
            detail: 'Take a morning Dawki Sumo or cab (~3 hrs) past Pynursla valleys.',
          },
          {
            title: 'Dawki → Shnongpdeng (7 km)',
            detail: 'Head 7 km upstream from Dawki town to reach the quiet suspension bridge and riverside camps.',
          },
        ],
      },
      {
        slug: 'laitlum-canyons',
        name: 'Laitlum Grand Canyons',
        category: 'hidden',
        vibe: 'Mountains & Canyons',
        bestTime: 'Sep – Apr',
        idealTime: '2 – 3 hrs',
        distanceFromHub: '118 km from Guwahati Rail (GHY)',
        culturalNote: 'Overlooks the secluded Rasong village tucked deep inside the gorge, reachable via a historic 3,000-step stone path.',
        summary:
          'Sweeping amphitheater of emerald cliffs and drifting clouds just 23 km outside Shillong with dramatic afternoon light.',
        train: {
          nearestStation: 'Guwahati Railway Station',
          stationCode: 'GHY',
          alternateHub: 'Kamakhya Junction (KYQ)',
          trains: [
            {
              number: '12345',
              name: 'Saraighat Express',
              route: 'Howrah (HWH) → Guwahati (GHY)',
              frequency: 'Daily',
              duration: '~17 hrs 35 mins',
            },
          ],
          lastMile: 'From Shillong, drive or take local transport 23 km via Smit village to Laitlum ridge.',
        },
        bus: {
          nearestStand: 'Smit Junction (5 km) / Shillong Bara Bazaar (23 km)',
          officialPortalName: 'Meghalaya Transport (MTC)',
          officialPortalUrl: 'https://megtransport.gov.in/',
          operators: [
            {
              operator: 'MTC / Local Feeder',
              serviceType: 'Local Shared Cab / Bus',
              route: 'Shillong Bara Bazaar → Smit → Laitlum',
              frequency: 'Regular daytime',
            },
          ],
          localTip: 'Morning mist clears intermittently between 10 AM and 2 PM—wait patiently on the grassy ridge.',
        },
        steps: [
          {
            title: 'Reach Shillong from Guwahati',
            detail: 'Travel by train to Guwahati (GHY) and onward bus/cab to Shillong.',
          },
          {
            title: 'Shillong → Smit Village (18 km)',
            detail: 'Board a local shared taxi towards Smit via Nongkrem road.',
          },
          {
            title: 'Smit → Laitlum Canyon Ridge (5 km)',
            detail: 'Continue up the plateau road straight to the cliff viewpoint.',
          },
        ],
      },
    ],
  },
  {
    slug: 'spiti',
    name: 'Spiti Valley (Kaza)',
    state: 'Himachal Pradesh',
    zone: 'North',
    tagline: 'Cold Desert Monasteries & 14,500-ft Villages',
    description:
      'High-altitude trans-Himalayan valley dotted with millennium-old mud-brick monasteries, fossil plateaus, and epic HRTC mountain routes.',
    traditionHighlight: 'Spitian Tibetan-Buddhist gompas, mud-rammed vernacular architecture & ancient trade trails',
    keywords: ['spiti', 'himachal', 'kaza', 'key monastery', 'langza', 'pin valley', 'mudh', 'shimla', 'kinnaur'],
    accentGradient: 'from-sky-500/20 via-indigo-500/10 to-amber-500/15',
    places: [
      {
        slug: 'key-monastery',
        name: 'Key Monastery (Ki Gompa)',
        category: 'must',
        vibe: 'Spiritual & Cultural',
        bestTime: 'May – Oct',
        idealTime: '2 – 3 hrs',
        distanceFromHub: '14 km from Kaza / ~420 km from Shimla',
        culturalNote: 'Founded in the 11th century, famous for ancient thankas, sacred Chaam mask dances, and hillside monastic cells.',
        summary:
          'An iconic whitewashed fortress-monastery perched at 13,668 ft above the braided channels of the Spiti River.',
        train: {
          nearestStation: 'Shimla (Narrow Gauge) / Chandigarh (Broad Gauge)',
          stationCode: 'SML / CDG',
          alternateHub: 'Kalka (KLK) — connects broad-gauge trains to the UNESCO Kalka–Shimla Toy Train',
          trains: [
            {
              number: '12011',
              name: 'Kalka Shatabdi Express',
              route: 'New Delhi (NDLS) → Chandigarh (CDG) / Kalka',
              frequency: 'Daily',
              duration: '~3 hrs 19 mins to CDG',
            },
            {
              number: '52451',
              name: 'Shivalik Deluxe Toy Train',
              route: 'Kalka (KLK) → Shimla (SML)',
              frequency: 'Daily',
              duration: '~5 hrs',
            },
          ],
          lastMile: 'No rail lines cross Kinnaur or Spiti; board HRTC mountain buses from Shimla/Chandigarh via Reckong Peo to Kaza.',
        },
        bus: {
          nearestStand: 'Kaza Bus Stand (14 km below Key Monastery)',
          officialPortalName: 'HRTC (Himachal Govt)',
          officialPortalUrl: 'https://hrtchp.com/',
          operators: [
            {
              operator: 'HRTC (Govt)',
              serviceType: 'Hill Ordinary Bus',
              route: 'Shimla → Reckong Peo → Kaza (via Kinnaur)',
              frequency: 'Daily morning (2-day split journey)',
            },
            {
              operator: 'HRTC Local Village Bus',
              serviceType: 'Kibber Route Bus',
              route: 'Kaza → Key Monastery → Kibber',
              frequency: 'Daily afternoon',
            },
          ],
          localTip: 'Travel via the Shimla–Kinnaur route to acclimatize gradually instead of rushing straight over high passes.',
        },
        steps: [
          {
            title: 'Take a Train to Chandigarh or Shimla',
            detail: 'Board 12011 Kalka Shatabdi from Delhi and connect up to Shimla by toy train or HRTC bus.',
          },
          {
            title: 'Shimla → Reckong Peo → Kaza (HRTC)',
            detail: 'Travel along NH-5 through Kinnaur (overnight halt at Reckong Peo/Kalpa), then take the morning HRTC bus to Kaza.',
          },
          {
            title: 'Kaza → Key Monastery (14 km)',
            detail: 'Board the afternoon Kaza–Kibber HRTC bus or hire a shared taxi 25 minutes uphill to the monastery gate.',
          },
        ],
      },
      {
        slug: 'langza-fossil-village',
        name: 'Langza Fossil Village',
        category: 'hidden',
        vibe: 'Heritage & Craft',
        bestTime: 'May – Oct',
        idealTime: 'Half Day / Overnight',
        distanceFromHub: '16 km uphill from Kaza',
        culturalNote: 'Traditional mud-plastered Spitian homestays sit beneath a giant Buddha statue overlooking marine Tethys Sea fossils.',
        summary:
          'A quiet 14,500-ft highland plateau rimmed by Chau Chau Kang Nilda peak, ancient fossil beds, and warm homestays.',
        train: {
          nearestStation: 'Chandigarh Junction / Shimla',
          stationCode: 'CDG / SML',
          alternateHub: 'Kalka (KLK)',
          trains: [
            {
              number: '12011',
              name: 'Kalka Shatabdi Express',
              route: 'New Delhi (NDLS) → Chandigarh (CDG)',
              frequency: 'Daily',
              duration: '~3 hrs 19 mins',
            },
          ],
          lastMile: 'Reach Kaza via Shimla or Manali (summer), then climb 16 km up switchbacks from Kaza.',
        },
        bus: {
          nearestStand: 'Kaza Bus Stand (16 km)',
          officialPortalName: 'HRTC (Himachal Govt)',
          officialPortalUrl: 'https://hrtchp.com/',
          operators: [
            {
              operator: 'HRTC (Govt)',
              serviceType: 'High-Altitude Village Bus',
              route: 'Kaza → Langza → Hikkim → Komic',
              frequency: 'Limited seasonal schedule (check Kaza depot)',
            },
          ],
          localTip: 'Respect heritage conservation rules—do not remove fossils from the protected mountain slopes.',
        },
        steps: [
          {
            title: 'Reach Kaza via HRTC Bus',
            detail: 'Take the Shimla–Kinnaur all-weather route (or Manali–Kunzum Pass between June and October).',
          },
          {
            title: 'Acclimatize One Night in Kaza',
            detail: 'Rest at 12,500 ft in Kaza before ascending to 14,500 ft at Langza.',
          },
          {
            title: 'Kaza → Langza (16 km)',
            detail: 'Check local HRTC Kaza–Komic village bus timings at Kaza bus stand or share a cab uphill.',
          },
        ],
      },
      {
        slug: 'pin-valley-mudh',
        name: 'Pin Valley & Mudh Village',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Jun – Oct',
        idealTime: '1 Night',
        distanceFromHub: '48 km from Kaza',
        culturalNote: 'Home to Chamurti mountain horses, Nyingma Buddhist shrines at Kungri, and the dramatic Pin-Bhaba ancient pass trail.',
        summary:
          'A surprisingly green side valley carved by the Pin River, ending at Mudh—the last motorable hamlet beneath towering peaks.',
        train: {
          nearestStation: 'Chandigarh / Kalka / Shimla',
          stationCode: 'CDG / KLK',
          alternateHub: 'None inside Spiti',
          trains: [
            {
              number: '12005',
              name: 'Kalka Shatabdi Express (Evening)',
              route: 'New Delhi (NDLS) → Kalka (KLK)',
              frequency: 'Daily',
              duration: '~4 hrs',
            },
          ],
          lastMile: 'Turn off the main Spiti highway at Attargo Bridge (17 km south of Kaza) and drive 30 km up Pin Valley.',
        },
        bus: {
          nearestStand: 'Mudh Village / Sangam Bus Stop',
          officialPortalName: 'HRTC (Himachal Govt)',
          officialPortalUrl: 'https://hrtchp.com/',
          operators: [
            {
              operator: 'HRTC (Govt)',
              serviceType: 'Daily Valley Bus',
              route: 'Kaza → Attargo → Gulling → Sagnam → Mudh',
              frequency: '1 – 2 daily afternoon departures from Kaza',
            },
          ],
          localTip: 'You can hop off the Reckong Peo–Kaza bus right at Attargo Bridge if arriving from the Kinnaur side.',
        },
        steps: [
          {
            title: 'Reach Attargo Bridge or Kaza',
            detail: 'Travel by train to Chandigarh/Kalka and HRTC bus via Shimla & Reckong Peo into Spiti.',
          },
          {
            title: 'Board the Pin Valley Bus',
            detail: 'Take the afternoon Kaza–Mudh HRTC bus through Kungri Monastery and Sagnam.',
          },
          {
            title: 'Stay in Mudh Village',
            detail: 'Walk along the braided Pin River flats and stay with local Mudh homestay hosts.',
          },
        ],
      },
    ],
  },
  {
    slug: 'varanasi',
    name: 'Varanasi & Vindhya Belt',
    state: 'Uttar Pradesh',
    zone: 'North',
    tagline: 'Timeless Ganga Ghats, Sandstone Forts & Forest Falls',
    description:
      'One of the world’s oldest continuously inhabited cities, paired with quiet 11th-century river forts and Vindhya forest waterfalls nearby.',
    traditionHighlight: 'Banarasi silk weaving, morning Ganga ghat music, Vedic chanting & Vindhya hill heritage',
    keywords: ['varanasi', 'banaras', 'kashi', 'up', 'uttar pradesh', 'chunar', 'rajdari', 'assi', 'ghat'],
    accentGradient: 'from-orange-500/20 via-amber-500/15 to-rose-500/10',
    places: [
      {
        slug: 'assi-dashashwamedh-ghats',
        name: 'Assi to Dashashwamedh Ghats',
        category: 'must',
        vibe: 'Spiritual & Cultural',
        bestTime: 'Oct – Mar',
        idealTime: 'Morning + Evening',
        distanceFromHub: '4 km from Varanasi Jn (BSB)',
        culturalNote: 'Experience Subah-e-Banaras classical music at sunrise and centuries-old evening Ganga Aarti rituals.',
        summary:
          'A continuous riverside promenade of 84 stone ghats linking serene dawn meditation at Assi with vibrant evening rituals at Dashashwamedh.',
        train: {
          nearestStation: 'Varanasi Junction / Banaras',
          stationCode: 'BSB / BNRS',
          alternateHub: 'Pt. Deen Dayal Upadhyaya Jn (DDU) — 18 km (major Howrah–Delhi trunk hub)',
          trains: [
            {
              number: '22436',
              name: 'Vande Bharat Express',
              route: 'New Delhi (NDLS) → Varanasi Jn (BSB)',
              frequency: '6 days/wk (exc. Thu)',
              duration: '8 hrs',
            },
            {
              number: '12560',
              name: 'Shiv Ganga Express',
              route: 'New Delhi (NDLS) → Banaras (BNRS)',
              frequency: 'Daily',
              duration: '~10 hrs 5 mins',
            },
            {
              number: '12167',
              name: 'LTT – Banaras SF Express',
              route: 'Mumbai LTT → Banaras (BNRS)',
              frequency: 'Daily',
              duration: '~27 hrs 10 mins',
            },
          ],
          lastMile: 'Take a 15–20 min e-rickshaw or auto straight from BSB/BNRS to Assi Ghat or Godowlia crossing.',
        },
        bus: {
          nearestStand: 'Chaudhary Charan Singh Cantt Bus Stand (4.5 km)',
          officialPortalName: 'UPSRTC (UP Govt)',
          officialPortalUrl: 'https://www.onlineupsrtc.co.in/',
          operators: [
            {
              operator: 'UPSRTC (Govt)',
              serviceType: 'Janrath AC / Volvo / Ordinary',
              route: 'Lucknow, Prayagraj, Ayodhya, Gorakhpur, Kanpur → Varanasi Cantt',
              frequency: 'Every 15 – 30 mins',
            },
            {
              operator: 'Varanasi City E-Bus',
              serviceType: 'Electric City Bus',
              route: 'Cantt Station → Lanka / Assi',
              frequency: 'Every 15 mins',
            },
          ],
          localTip: 'Walk from Assi Ghat northwards around 6 AM—much quieter and cooler than midday.',
        },
        steps: [
          {
            title: 'Arrive at BSB, BNRS, DDU Jn, or Cantt Bus Stand',
            detail: 'Direct trains and UPSRTC buses connect Varanasi with Delhi, Mumbai, Kolkata, Lucknow, and Prayagraj.',
          },
          {
            title: 'Take an E-Rickshaw or City E-Bus to Assi Ghat',
            detail: 'Reaches Assi in 15–20 minutes (motor vehicles stop at Godowlia near Dashashwamedh).',
          },
          {
            title: 'Walk Along the Riverside Ghats',
            detail: 'Stroll north past Tulsi, Harishchandra, and Kedar ghats toward Dashashwamedh for the evening aarti.',
          },
        ],
      },
      {
        slug: 'chunar-fort',
        name: 'Chunar River Fort & Mughal Ruins',
        category: 'hidden',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Feb',
        idealTime: 'Half Day',
        distanceFromHub: '2.5 km from Chunar Jn (CAR)',
        culturalNote: 'Perched above a sweeping crescent bend of the Ganga, tied to Sher Shah Suri, Emperor Akbar, and Mirzapur’s famous pottery craft.',
        summary:
          'A dramatic sandstone hilltop citadel overlooking the Ganga, uncrowded and rich with stepwells, riverside pavilions, and old bastions.',
        train: {
          nearestStation: 'Chunar Junction',
          stationCode: 'CAR',
          alternateHub: 'Varanasi Jn (BSB) — 39 km | Mirzapur (MZP) — 30 km',
          trains: [
            {
              number: '12312',
              name: 'Netaji Express',
              route: 'Kalka / Delhi / Prayagraj → Chunar (CAR) → Howrah',
              frequency: 'Daily',
              duration: 'Scheduled halt at CAR',
            },
            {
              number: '13343 / 13345',
              name: 'Varanasi – Shaktinagar / Singrauli Intercity',
              route: 'Varanasi Jn (BSB) → Chunar (CAR)',
              frequency: 'Daily combined',
              duration: '~1 hr 30 mins',
            },
          ],
          lastMile: 'Take a 10-minute e-rickshaw from Chunar railway station directly up to the fort entrance.',
        },
        bus: {
          nearestStand: 'Chunar Bus Stand (2 km from Fort)',
          officialPortalName: 'UPSRTC (UP Govt)',
          officialPortalUrl: 'https://www.onlineupsrtc.co.in/',
          operators: [
            {
              operator: 'UPSRTC (Govt)',
              serviceType: 'Regional Bus',
              route: 'Varanasi Cantt / Mirzapur → Chunar',
              frequency: 'Regular daytime (~1.5 hrs)',
            },
          ],
          localTip: 'Look for local Chunar glazed terracotta pottery workshops in town on your way back to the station.',
        },
        steps: [
          {
            title: 'Take a Train or Bus to Chunar (CAR)',
            detail: 'Catch an intercity/passenger train from Varanasi (BSB) or a UPSRTC bus towards Mirzapur via Chunar.',
          },
          {
            title: 'Chunar Station → Fort Gate (2.5 km)',
            detail: 'Take an e-rickshaw straight up to the Ganga-facing sandstone ramparts.',
          },
          {
            title: 'Explore Ramparts & River Bend',
            detail: 'Walk along Sonwa Mandap, the ancient stepwell, and sunset viewpoints above the river.',
          },
        ],
      },
      {
        slug: 'rajdari-devdari-falls',
        name: 'Rajdari & Devdari Forest Waterfalls',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Aug – Jan (Post-Monsoon)',
        idealTime: 'Half Day',
        distanceFromHub: '50 km from DDU Jn / 62 km from Varanasi',
        culturalNote: 'Hidden inside Chandraprabha Wildlife Sanctuary across the Vindhya sandstone plateau—one of UP’s earliest protected forests.',
        summary:
          'Stepped sandstone cascades plunging into forested gorges just two hours outside Varanasi.',
        train: {
          nearestStation: 'Pt. Deen Dayal Upadhyaya Junction',
          stationCode: 'DDU',
          alternateHub: 'Varanasi Junction (BSB) — ~62 km',
          trains: [
            {
              number: '12302',
              name: 'Howrah Rajdhani (via Gaya)',
              route: 'New Delhi (NDLS) → DDU Junction',
              frequency: '6 days/wk (exc. Fri)',
              duration: '~8 hrs 43 mins',
            },
            {
              number: '12394',
              name: 'Sampoorna Kranti Express',
              route: 'New Delhi (NDLS) → DDU Junction',
              frequency: 'Daily',
              duration: '~9 hrs 48 mins',
            },
          ],
          lastMile: 'Take a UPSRTC bus or shared cab from DDU/Varanasi to Chakia (40 km), then local transport up into Chandraprabha Sanctuary.',
        },
        bus: {
          nearestStand: 'Chakia Bus Stand (18 km from Falls)',
          officialPortalName: 'UPSRTC (UP Govt)',
          officialPortalUrl: 'https://www.onlineupsrtc.co.in/',
          operators: [
            {
              operator: 'UPSRTC (Govt)',
              serviceType: 'District Bus',
              route: 'Varanasi / Mughalsarai (DDU) → Chakia',
              frequency: 'Every 30 – 60 mins',
            },
          ],
          localTip: 'Sanctuary gates close before dusk—plan your return to Chakia or Varanasi by 4:30 PM.',
        },
        steps: [
          {
            title: 'Reach DDU Junction or Varanasi',
            detail: 'Arrive at DDU Junction (closest major rail hub) or start from Varanasi.',
          },
          {
            title: 'DDU / Varanasi → Chakia',
            detail: 'Take a UPSRTC bus or shared jeep south to Chakia town (~1.25 hrs).',
          },
          {
            title: 'Chakia → Chandraprabha Sanctuary (18 km)',
            detail: 'Hire an auto or cab up the forested Naugarh road to the Rajdari and Devdari viewpoints.',
          },
        ],
      },
    ],
  },
];
