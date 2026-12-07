import type { IndiaRegion } from '../types/travel';

export const REGIONS_PART_2: IndiaRegion[] = [
  {
    slug: 'udaipur',
    name: 'Udaipur & Kumbhalgarh',
    state: 'Rajasthan',
    zone: 'West',
    tagline: 'Aravalli Lakes, Great Wall of India & Marble Temples',
    description:
      'Mewar’s shimmering lake city framed by the ancient Aravalli hills, hidden lakeside viewpoints, Kumbhalgarh’s 36-km fort walls, and Ranakpur’s carved marble valleys.',
    traditionHighlight: 'Mewar miniature painting, Rajput citadel engineering & centuries-old marble carving',
    keywords: ['udaipur', 'rajasthan', 'kumbhalgarh', 'ranakpur', 'badi lake', 'bahubali', 'falna', 'mewar', 'pichola'],
    accentGradient: 'from-rose-500/20 via-amber-500/15 to-orange-500/10',
    places: [
      {
        slug: 'city-palace-pichola',
        name: 'City Palace & Lake Pichola Ghats',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '3 km from Udaipur City (UDZ)',
        culturalNote: 'Built over 400 years along Lake Pichola, featuring Mewar glass mosaic work, Gangaur Ghat traditions, and historic stepwells.',
        summary:
          'Sandstone and marble palace balconies rising straight from Lake Pichola, paired with quiet morning walks around Gangaur Ghat.',
        train: {
          nearestStation: 'Udaipur City',
          stationCode: 'UDZ',
          alternateHub: 'Rana Pratap Nagar (RPZ) — ~4 km east',
          trains: [
            {
              number: '12963',
              name: 'Mewar Express',
              route: 'Hazrat Nizamuddin (NZM) → Udaipur City (UDZ)',
              frequency: 'Daily',
              duration: '~13 hrs 5 mins',
            },
            {
              number: '20473',
              name: 'Chetak Express',
              route: 'Delhi Sarai Rohilla (DEE) → Udaipur City (UDZ)',
              frequency: 'Daily',
              duration: '~12 hrs 8 mins',
            },
            {
              number: '20980',
              name: 'Jaipur – Udaipur Vande Bharat',
              route: 'Jaipur (JP) → Udaipur City (UDZ)',
              frequency: '3 days/wk (Wed, Fri, Sun)',
              duration: '~6 hrs 30 mins',
            },
          ],
          lastMile: 'Take a 10–15 minute auto-rickshaw from Udaipur City station directly to City Palace gate or Lal Ghat.',
        },
        bus: {
          nearestStand: 'Udaipur Udiapole Central Bus Stand (2.5 km)',
          officialPortalName: 'RSRTC (Rajasthan Govt)',
          officialPortalUrl: 'https://rsrtconline.rajasthan.gov.in/',
          operators: [
            {
              operator: 'RSRTC (Govt)',
              serviceType: 'Volvo / Deluxe / Express',
              route: 'Jaipur, Ahmedabad, Jodhpur, Mount Abu → Udaipur',
              frequency: 'Frequent daily & overnight',
            },
          ],
          localTip: 'Old City lanes around Lal Ghat are narrow—walk or take an auto instead of large cars.',
        },
        steps: [
          {
            title: 'Arrive at Udaipur City (UDZ) or Udiapole Bus Stand',
            detail: 'Connect directly from Delhi, Jaipur, Ahmedabad, or Mumbai via overnight trains or RSRTC Volvo buses.',
          },
          {
            title: 'Head to Old City (2.5 – 3 km)',
            detail: 'Take a quick auto to Jagdish Chowk, City Palace gate, or Lal Ghat.',
          },
          {
            title: 'Walk Gangaur Ghat at Dawn & Palace by Day',
            detail: 'Stroll the peaceful lake ghats early morning before visiting the palace courtyards.',
          },
        ],
      },
      {
        slug: 'badi-lake-bahubali',
        name: 'Badi Lake & Bahubali Hills',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Jul – Mar (Sunrise / Sunset)',
        idealTime: '2 – 3 hrs',
        distanceFromHub: '14 km from Udaipur City (UDZ)',
        culturalNote: 'Built in the 17th century by Maharana Raj Singh to shelter Mewar villagers during drought, surrounded by quiet Aravalli ridges.',
        summary:
          'A calm freshwater embankment outside tourist crowds—famous for a short ridge climb at Bahubali Hills overlooking green lake islands.',
        train: {
          nearestStation: 'Udaipur City',
          stationCode: 'UDZ',
          alternateHub: 'Rana Pratap Nagar (RPZ) — ~16 km',
          trains: [
            {
              number: '12963',
              name: 'Mewar Express',
              route: 'Hazrat Nizamuddin (NZM) → Udaipur City (UDZ)',
              frequency: 'Daily',
              duration: '~13 hrs 5 mins',
            },
            {
              number: '20473',
              name: 'Chetak Express',
              route: 'Delhi Sarai Rohilla (DEE) → Udaipur City (UDZ)',
              frequency: 'Daily',
              duration: '~12 hrs 8 mins',
            },
          ],
          lastMile: 'Take a local auto, cab, or rented two-wheeler northwest past Fateh Sagar via Tiger Hills road (25–30 mins).',
        },
        bus: {
          nearestStand: 'Udaipur Udiapole / Fateh Sagar Circle (12 km)',
          officialPortalName: 'RSRTC (Rajasthan Govt)',
          officialPortalUrl: 'https://rsrtconline.rajasthan.gov.in/',
          operators: [
            {
              operator: 'Udaipur City Bus / Auto',
              serviceType: 'Local Route',
              route: 'Udiapole / Chetak Circle → Badi Village',
              frequency: 'Daytime local shared autos & cabs',
            },
          ],
          localTip: 'Park near the lake embankment and hike 15 minutes up the marked ridge trail before sunset.',
        },
        steps: [
          {
            title: 'Reach Udaipur City (UDZ)',
            detail: 'Arrive in Udaipur by train or RSRTC bus.',
          },
          {
            title: 'Udaipur → Badi Village (13 km)',
            detail: 'Head west past Fateh Sagar Lake along the scenic rural road to Badi Lake embankment.',
          },
          {
            title: 'Walk 1 km to Bahubali Hills Ridge',
            detail: 'Follow the trail along the lake edge and climb 15 minutes up the hillock for panoramic views.',
          },
        ],
      },
      {
        slug: 'kumbhalgarh-fort',
        name: 'Kumbhalgarh Fort & Aravalli Trail',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Aug – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '84 km from Udaipur / 70 km from Falna (FA)',
        culturalNote: 'Birthplace of Maharana Pratap, encircled by 36 km of ramparts—the second-longest continuous fort wall in the world.',
        summary:
          'A soaring 15th-century Mewar hill fortress overlooking forested sanctuaries, hundreds of temples, and dramatic mountain passes.',
        train: {
          nearestStation: 'Falna Railway Station (Western Side) / Udaipur City',
          stationCode: 'FA / UDZ',
          alternateHub: 'Rani (RNI) — ~52 km west',
          trains: [
            {
              number: '12915',
              name: 'Ashram Express',
              route: 'Sabarmati (Ahmedabad) → Falna (FA) → Old Delhi',
              frequency: 'Daily',
              duration: 'Halts at Falna nightly',
            },
            {
              number: '14707',
              name: 'Ranakpur Express',
              route: 'Hanumangarh → Falna (FA) → Dadar (Mumbai)',
              frequency: 'Daily',
              duration: 'Halts at Falna (~17:15)',
            },
            {
              number: '12963',
              name: 'Mewar Express',
              route: 'Hazrat Nizamuddin → Udaipur City (UDZ)',
              frequency: 'Daily',
              duration: '~13 hrs 5 mins',
            },
          ],
          lastMile: 'From Udaipur (~2–2.5 hrs) or Falna (~2 hrs), connect by RSRTC bus or cab up to Kelwara / Kumbhalgarh gate.',
        },
        bus: {
          nearestStand: 'Kelwara Bus Stand (5 km below Fort Gate)',
          officialPortalName: 'RSRTC (Rajasthan Govt)',
          officialPortalUrl: 'https://rsrtconline.rajasthan.gov.in/',
          operators: [
            {
              operator: 'RSRTC (Govt)',
              serviceType: 'Regional Mountain Bus',
              route: 'Udaipur → Sayra → Kelwara (Kumbhalgarh)',
              frequency: 'Morning & daytime buses',
            },
            {
              operator: 'RSRTC (Govt)',
              serviceType: 'District Route',
              route: 'Falna / Sadri → Ranakpur → Kelwara',
              frequency: 'Limited daytime buses',
            },
          ],
          localTip: 'Walk the Badal Mahal ramparts late afternoon for golden light over the Aravalli folds.',
        },
        steps: [
          {
            title: 'Arrive at Udaipur (UDZ) or Falna (FA)',
            detail: 'Take a train from Delhi/Jaipur to Udaipur, or from Ahmedabad/Mumbai/Jodhpur to Falna.',
          },
          {
            title: 'Board an RSRTC Bus or Cab to Kelwara',
            detail: 'Travel ~82 km north from Udaipur via Sayra, or ~70 km east from Falna via Sadri/Ranakpur.',
          },
          {
            title: 'Kelwara → Kumbhalgarh Fort Gate (5 km)',
            detail: 'Take a local jeep or auto up the winding hill road straight to Ram Pol gate.',
          },
        ],
      },
      {
        slug: 'ranakpur-jain-temples',
        name: 'Ranakpur Marble Temples & Sadri Forest',
        category: 'hidden',
        vibe: 'Spiritual & Cultural',
        bestTime: 'Oct – Mar (12 PM – 5 PM Visitors)',
        idealTime: '2 – 3 hrs',
        distanceFromHub: '35 km from Falna (FA) / 92 km from Udaipur',
        culturalNote: 'Famous for 1,444 hand-carved white marble pillars where no two pillars share the exact same design.',
        summary:
          'A quiet forested Aravalli valley sheltering one of India’s most intricate 15th-century marble Chaumukha temples.',
        train: {
          nearestStation: 'Falna Railway Station',
          stationCode: 'FA',
          alternateHub: 'Udaipur City (UDZ) — ~92 km southeast',
          trains: [
            {
              number: '14707',
              name: 'Ranakpur Express',
              route: 'Hanumangarh / Jodhpur → Falna (FA) → Mumbai Dadar',
              frequency: 'Daily',
              duration: 'Direct halt at Falna',
            },
            {
              number: '12915',
              name: 'Ashram Express',
              route: 'Ahmedabad / Sabarmati → Falna (FA) → Delhi',
              frequency: 'Daily',
              duration: 'Direct halt at Falna',
            },
          ],
          lastMile: '35–45 mins (35 km) east from Falna station via Sadri town by RSRTC bus or local taxi.',
        },
        bus: {
          nearestStand: 'Ranakpur Temple Gate / Sadri Bus Stand (8 km)',
          officialPortalName: 'RSRTC (Rajasthan Govt)',
          officialPortalUrl: 'https://rsrtconline.rajasthan.gov.in/',
          operators: [
            {
              operator: 'RSRTC (Govt)',
              serviceType: 'Ordinary / Express',
              route: 'Falna / Pali / Jodhpur → Sadri → Ranakpur → Udaipur',
              frequency: 'Regular daytime services',
            },
          ],
          localTip: 'Non-Jain visitors are usually permitted inside the main Chaumukha temple after 12:00 noon—plan accordingly.',
        },
        steps: [
          {
            title: 'Take a Train to Falna (FA)',
            detail: 'Falna is the closest railhead (~35 km), connected daily to Mumbai, Ahmedabad, Jodhpur, and Delhi.',
          },
          {
            title: 'Falna → Sadri (27 km)',
            detail: 'Catch a local RSRTC bus or shared taxi east to Sadri town.',
          },
          {
            title: 'Sadri → Ranakpur Valley (8 km)',
            detail: 'Continue up the forest road straight to the temple complex; easily paired with Kumbhalgarh.',
          },
        ],
      },
    ],
  },
  {
    slug: 'kutch',
    name: 'Kutch & Dholavira (Bhuj)',
    state: 'Gujarat',
    zone: 'West',
    tagline: 'White Salt Desert, Harappan Ruins & Artisans of Banni',
    description:
      'Vast gleaming salt flats of the Great Rann, 4,500-year-old Harappan ruins at Dholavira, black hills, and centuries-old Kutchi embroidery & Rogan art.',
    traditionHighlight: 'Bhunga mud-mirror huts, Ajrakh block printing, Rogan art & Indus Valley archaeology',
    keywords: ['kutch', 'bhuj', 'rann', 'dhordo', 'dholavira', 'mandvi', 'kala dungar', 'gujarat', 'samakhiali'],
    accentGradient: 'from-amber-400/20 via-orange-400/10 to-cyan-500/15',
    places: [
      {
        slug: 'dhordo-white-rann',
        name: 'Dhordo White Rann Salt Desert',
        category: 'must',
        vibe: 'Nature & Water',
        bestTime: 'Nov – Feb (Full Moon)',
        idealTime: '1 Night',
        distanceFromHub: '82 km from Bhuj (BHUJ)',
        culturalNote: 'Crosses the Banni grasslands, famous for traditional circular Bhunga mud-huts, Kutchi folk music, and leather/embroidery crafts.',
        summary:
          'Endless white salt crust stretching to the horizon—glowing silver under winter moonlight and crimson at sunset.',
        train: {
          nearestStation: 'Bhuj Railway Station',
          stationCode: 'BHUJ',
          alternateHub: 'Gandhidham Junction (GIMB) — ~58 km east of Bhuj',
          trains: [
            {
              number: '22955',
              name: 'Kutch Express',
              route: 'Bandra Terminus (BDTS) → Ahmedabad → Bhuj (BHUJ)',
              frequency: 'Daily',
              duration: '~14 hrs 50 mins',
            },
            {
              number: '19115',
              name: 'Sayajinagari Express',
              route: 'Dadar (DDR) → Vadodara → Bhuj (BHUJ)',
              frequency: 'Daily',
              duration: '~15 hrs 15 mins',
            },
            {
              number: '12959',
              name: 'Bandra – Bhuj SF Express',
              route: 'Bandra Terminus (BDTS) → Bhuj (BHUJ)',
              frequency: 'Weekly (Sat)',
              duration: '~16 hrs 50 mins',
            },
          ],
          lastMile: 'From Bhuj, travel ~82 km north via Bhirandiyara checkpost (1.5–2 hrs by GSRTC seasonal bus or cab).',
        },
        bus: {
          nearestStand: 'Bhuj Central Bus Stand (82 km) / Dhordo Tent City Stop',
          officialPortalName: 'GSRTC (Gujarat Govt)',
          officialPortalUrl: 'https://gsrtc.in/',
          operators: [
            {
              operator: 'GSRTC (Govt)',
              serviceType: 'Volvo / Sleeper / Express',
              route: 'Ahmedabad, Rajkot, Surat, Vadodara → Bhuj',
              frequency: 'Every 30 – 60 mins',
            },
            {
              operator: 'GSRTC Rann Utsav / Rural Bus',
              serviceType: 'Seasonal & Local Bus',
              route: 'Bhuj → Bhirandiyara → Dhordo',
              frequency: 'Scheduled departures during winter',
            },
          ],
          localTip: 'Carry valid photo ID to get your Rann entry permit at the Bhirandiyara checkpost (or online beforehand).',
        },
        steps: [
          {
            title: 'Arrive at Bhuj (BHUJ) by Train or GSRTC Bus',
            detail: 'Board 22955 Kutch Express or 19115 Sayajinagari Express from Mumbai/Ahmedabad directly to Bhuj.',
          },
          {
            title: 'Stop at Bhirandiyara Checkpost (55 km)',
            detail: 'Head north across Banni grasslands and obtain the White Rann entry permit with your ID.',
          },
          {
            title: 'Bhirandiyara → Dhordo Salt Pan (27 km)',
            detail: 'Continue to Dhordo village (stop by craft stalls at Hodka or Nirona on the return loop).',
          },
        ],
      },
      {
        slug: 'dholavira-harappan-city',
        name: 'Dholavira Harappan City (Road to Heaven)',
        category: 'hidden',
        vibe: 'Heritage & Craft',
        bestTime: 'Nov – Feb',
        idealTime: '1 Night',
        distanceFromHub: '138 km from Samakhiali (SIOB) / 220 km from Bhuj',
        culturalNote: 'UNESCO Indus Valley Civilization metropolis (c. 3000–1500 BCE) featuring stone reservoirs, citadel walls, and the famous 10-sign Indus script.',
        summary:
          'Ancient Harappan island city tucked inside Khadir Bet—reached across the dramatic "Road to Heaven" built right through the white Rann.',
        train: {
          nearestStation: 'Samakhiali Junction',
          stationCode: 'SIOB',
          alternateHub: 'Bhachau (BCOB) or Bhuj (BHUJ)',
          trains: [
            {
              number: '22955',
              name: 'Kutch Express',
              route: 'Mumbai (BDTS) → Ahmedabad → Samakhiali (SIOB) → Bhuj',
              frequency: 'Daily',
              duration: '~12.5 hrs to SIOB',
            },
            {
              number: '19115',
              name: 'Sayajinagari Express',
              route: 'Dadar (DDR) → Ahmedabad → Samakhiali (SIOB) → Bhuj',
              frequency: 'Daily',
              duration: '~13 hrs to SIOB',
            },
          ],
          lastMile: 'From Samakhiali, take a GSRTC bus or cab via Rapar (or travel east from Bhuj via Khavda along the Road to Heaven).',
        },
        bus: {
          nearestStand: 'Rapar Bus Stand (~90 km) / Dholavira Village Stop',
          officialPortalName: 'GSRTC (Gujarat Govt)',
          officialPortalUrl: 'https://gsrtc.in/',
          operators: [
            {
              operator: 'GSRTC (Govt)',
              serviceType: 'Express / Rural',
              route: 'Bhuj / Samakhiali → Bhachau → Rapar → Dholavira',
              frequency: 'Limited daily buses to Dholavira; frequent to Rapar',
            },
          ],
          localTip: 'If visiting from Dhordo/Bhuj, take the scenic Khavda–Khadir "Road to Heaven" causeway across the salt lake.',
        },
        steps: [
          {
            title: 'Alight at Samakhiali (SIOB) or Bhuj (BHUJ)',
            detail: 'Both Kutch Express and Sayajinagari Express halt at Samakhiali Junction before reaching Bhuj.',
          },
          {
            title: 'Samakhiali → Rapar (48 km)',
            detail: 'Board a frequent GSRTC bus or shared jeep north to Rapar town.',
          },
          {
            title: 'Rapar → Khadir Bet / Dholavira (90 km)',
            detail: 'Take a connecting GSRTC bus or local taxi onto Khadir island to explore the archaeological park & Fossil Park.',
          },
        ],
      },
      {
        slug: 'kala-dungar',
        name: 'Kala Dungar (Black Hill) & India Bridge View',
        category: 'hidden',
        vibe: 'Mountains & Canyons',
        bestTime: 'Nov – Feb (Sunset)',
        idealTime: '2 hrs',
        distanceFromHub: '95 km from Bhuj (BHUJ)',
        culturalNote: 'Houses a 400-year-old Dattatreya shrine where local priests observe a daily ritual feeding wild jackals.',
        summary:
          'The highest hill in Kutch (462 m), offering sweeping panoramic views of the entire White Rann basin stretching towards the horizon.',
        train: {
          nearestStation: 'Bhuj Railway Station',
          stationCode: 'BHUJ',
          alternateHub: 'Gandhidham Junction (GIMB)',
          trains: [
            {
              number: '22955',
              name: 'Kutch Express',
              route: 'Bandra Terminus → Bhuj (BHUJ)',
              frequency: 'Daily',
              duration: '~14 hrs 50 mins',
            },
          ],
          lastMile: '95 km north from Bhuj past Khavda town (or 46 km northeast from Dhordo White Rann).',
        },
        bus: {
          nearestStand: 'Khavda Bus Stand (25 km below Kala Dungar)',
          officialPortalName: 'GSRTC (Gujarat Govt)',
          officialPortalUrl: 'https://gsrtc.in/',
          operators: [
            {
              operator: 'GSRTC (Govt)',
              serviceType: 'Rural Bus',
              route: 'Bhuj → Khavda',
              frequency: 'Regular daytime',
            },
          ],
          localTip: 'Pair Kala Dungar sunset with Dhordo White Rann and Nirona village (famous for Rogan painting & copper bells).',
        },
        steps: [
          {
            title: 'Reach Bhuj by Train or Bus',
            detail: 'Arrive at Bhuj station or Central Bus Stand.',
          },
          {
            title: 'Bhuj → Khavda (70 km)',
            detail: 'Take a GSRTC bus towards Khavda or travel by cab along the Banni grassland road.',
          },
          {
            title: 'Khavda → Kala Dungar Summit (25 km)',
            detail: 'Climb the hill road to the Dattatreya temple ridge for 360-degree White Rann views.',
          },
        ],
      },
      {
        slug: 'mandvi-vijay-vilas',
        name: 'Mandvi Coast, Shipyard & Vijay Vilas Palace',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '60 km from Bhuj (BHUJ)',
        culturalNote: '400-year-old wooden dhow shipbuilding yard still crafts giant ocean vessels by hand along the Rukmavati river.',
        summary:
          'Breezy Arabian Sea coastline paired with the sandstone domes of Vijay Vilas Palace and living traditional wooden shipbuilding.',
        train: {
          nearestStation: 'Bhuj Railway Station',
          stationCode: 'BHUJ',
          alternateHub: 'Gandhidham (GIMB) — ~108 km',
          trains: [
            {
              number: '19115',
              name: 'Sayajinagari Express',
              route: 'Mumbai Dadar → Bhuj (BHUJ)',
              frequency: 'Daily',
              duration: '~15 hrs 15 mins',
            },
          ],
          lastMile: '1 to 1.5 hrs (60 km) southwest from Bhuj by frequent GSRTC bus.',
        },
        bus: {
          nearestStand: 'Mandvi Bus Stand (4 km from Beach / 8 km from Palace)',
          officialPortalName: 'GSRTC (Gujarat Govt)',
          officialPortalUrl: 'https://gsrtc.in/',
          operators: [
            {
              operator: 'GSRTC (Govt)',
              serviceType: 'Shuttle / Express',
              route: 'Bhuj ↔ Mandvi (via Mirzapar)',
              frequency: 'Every 20 – 30 mins (daytime)',
            },
          ],
          localTip: 'Stop at the wooden dhow shipyard near Mandvi bridge before heading to the beach for sunset.',
        },
        steps: [
          {
            title: 'Arrive at Bhuj (BHUJ)',
            detail: 'Reach Bhuj by train or overnight GSRTC Volvo.',
          },
          {
            title: 'Bhuj → Mandvi (60 km)',
            detail: 'Take a frequent GSRTC bus right from Bhuj Bus Stand (~1 hr 15 mins).',
          },
          {
            title: 'Mandvi → Vijay Vilas & Beach (8 km)',
            detail: 'Take an auto to the palace grounds, shipyard, and Mandvi shoreline.',
          },
        ],
      },
    ],
  },
  {
    slug: 'khajuraho',
    name: 'Khajuraho & Orchha',
    state: 'Madhya Pradesh',
    zone: 'Central',
    tagline: 'Chandela Sculpted Temples, River Cenotaphs & Granite Canyons',
    description:
      'Bundelkhand’s artistic heart combining UNESCO Chandela temples with dramatic volcanic canyons at Raneh Falls and the serene Betwa river town of Orchha.',
    traditionHighlight: '10th-century Nagara stone sculpture, Bundeli folk traditions & Betwa river chhatris',
    keywords: ['khajuraho', 'orchha', 'madhya pradesh', 'mp', 'panna', 'raneh', 'pandav', 'jhansi', 'kurj'],
    accentGradient: 'from-amber-500/20 via-rose-500/10 to-emerald-500/15',
    places: [
      {
        slug: 'khajuraho-western-temples',
        name: 'Khajuraho Western Group of Temples',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: '3 – 4 hrs',
        distanceFromHub: '6 km from Khajuraho (KURJ)',
        culturalNote: 'Built between 950–1050 CE by the Chandela dynasty in warm buff sandstone celebrating life, music, dance, and sacred architecture.',
        summary:
          'Soaring Nagara-style sandstone spires including Kandariya Mahadev and Lakshmana temples set inside lush heritage gardens.',
        train: {
          nearestStation: 'Khajuraho Railway Station',
          stationCode: 'KURJ',
          alternateHub: 'Veerangana Lakshmibai Jhansi Jn (VGLJ) — ~175 km west',
          trains: [
            {
              number: '22470',
              name: 'Nizamuddin – Khajuraho Vande Bharat',
              route: 'Hazrat Nizamuddin (NZM) → Agra → Jhansi → Khajuraho (KURJ)',
              frequency: '6 days/wk (exc. Mon)',
              duration: '~8 hrs 20 mins',
            },
            {
              number: '19666',
              name: 'Udaipur – Khajuraho Express',
              route: 'Udaipur City (UDZ) → Agra → Jhansi → Khajuraho (KURJ)',
              frequency: 'Daily',
              duration: '~21 hrs',
            },
          ],
          lastMile: 'Take a 15-minute auto-rickshaw or e-rickshaw from Khajuraho railway station straight to the Western Group gate.',
        },
        bus: {
          nearestStand: 'Khajuraho Bus Stand (1 km from Western Temples)',
          officialPortalName: 'IRCTC Bus / Regional Bus',
          officialPortalUrl: 'https://www.bus.irctc.co.in/',
          operators: [
            {
              operator: 'MP Regional Intercity Buses',
              serviceType: 'Express / Deluxe',
              route: 'Jhansi, Chhatarpur, Satna, Panna → Khajuraho',
              frequency: 'Frequent daytime',
            },
          ],
          localTip: 'Don’t miss the quieter Eastern Jain temples and Old Khajuraho village lanes nearby.',
        },
        steps: [
          {
            title: 'Take a Direct Train to Khajuraho (KURJ)',
            detail: 'Board 22470 Vande Bharat from Delhi/Agra/Jhansi or 19666 Express from Udaipur/Jaipur.',
          },
          {
            title: 'Khajuraho Station → Temple Gate (6 km)',
            detail: 'Take an e-rickshaw or auto (~15 mins) to the Western Group entrance.',
          },
          {
            title: 'Visit Early Morning & Stay for Light Show',
            detail: 'Explore sculptures in soft morning sun and stroll the nearby artisan markets.',
          },
        ],
      },
      {
        slug: 'raneh-falls-canyon',
        name: 'Raneh Falls & Ken River Canyon',
        category: 'hidden',
        vibe: 'Mountains & Canyons',
        bestTime: 'Aug – Feb',
        idealTime: '2 hrs',
        distanceFromHub: '21 km from Khajuraho (KURJ)',
        culturalNote: 'A 5-km-long, 30-m-deep crystalline granite canyon formed by ancient volcanic activity where the Ken River carves multi-colored rock strata.',
        summary:
          'India’s hidden miniature Grand Canyon of pink, green, and grey granite cliffs—just 30 minutes outside Khajuraho.',
        train: {
          nearestStation: 'Khajuraho Railway Station',
          stationCode: 'KURJ',
          alternateHub: 'Satna Junction (STA) — ~115 km east',
          trains: [
            {
              number: '22470',
              name: 'Nizamuddin – Khajuraho Vande Bharat',
              route: 'Hazrat Nizamuddin (NZM) → Khajuraho (KURJ)',
              frequency: '6 days/wk (exc. Mon)',
              duration: '~8 hrs 20 mins',
            },
          ],
          lastMile: 'No direct bus to the canyon gate; take an auto, cab, or rented scooter 21 km northeast from Khajuraho.',
        },
        bus: {
          nearestStand: 'Khajuraho Bus Stand (21 km away)',
          officialPortalName: 'IRCTC Bus / Regional Bus',
          officialPortalUrl: 'https://www.bus.irctc.co.in/',
          operators: [
            {
              operator: 'Local Auto / Scooter / Safari Jeep',
              serviceType: 'Half-day Trip',
              route: 'Khajuraho ↔ Raneh Falls Sanctuary Gate',
              frequency: 'On demand (35 mins drive)',
            },
          ],
          localTip: 'Entry tickets include a mandatory forest guide at the canyon gate; best water flow is post-monsoon (Aug–Nov).',
        },
        steps: [
          {
            title: 'Reach Khajuraho by Train or Bus',
            detail: 'Arrive at Khajuraho (KURJ) and check in near the temple area.',
          },
          {
            title: 'Khajuraho → Raneh Falls (21 km)',
            detail: 'Hire an auto or scooter northeast past Rajnagar road (~35 mins).',
          },
          {
            title: 'Guided Walk Along the Canyon Rim',
            detail: 'Walk the marked viewpoints overlooking the crystalline granite gorge and Ken Gharial sanctuary.',
          },
        ],
      },
      {
        slug: 'orchha-fort-cenotaphs',
        name: 'Orchha Fort & Betwa Chhatris',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: '1 Day',
        distanceFromHub: '2 km from Orchha (ORC) / 17 km from Jhansi (VGLJ)',
        culturalNote: '16th-century Bundela capital where Lord Ram is revered as a king (Raja Ram Temple) alongside majestic riverside royal cenotaphs.',
        summary:
          'A quiet medieval riverside town of towering palace domes, painted murals, and golden cenotaphs reflected in the Betwa River.',
        train: {
          nearestStation: 'Orchha / Veerangana Lakshmibai Jhansi Jn',
          stationCode: 'ORC / VGLJ',
          alternateHub: 'VGLJ Jhansi (17 km) is a major trunk station with 100+ daily trains across India',
          trains: [
            {
              number: '11107',
              name: 'Bundelkhand Express',
              route: 'Gwalior → VGLJ Jhansi → Orchha (ORC) → Banaras',
              frequency: 'Daily',
              duration: '20 mins from VGLJ',
            },
            {
              number: '11801 / 11802',
              name: 'Gwalior/Jhansi – Prayagraj Express',
              route: 'VGLJ Jhansi ↔ Orchha (ORC) ↔ Prayagraj',
              frequency: 'Daily',
              duration: '~40 mins from VGLJ',
            },
          ],
          lastMile: 'From VGLJ Jhansi, autos, shared tempos, and buses take 30–35 mins across the Betwa to Orchha Fort.',
        },
        bus: {
          nearestStand: 'Orchha Stand (500 m) / Jhansi Bus Stand (18 km)',
          officialPortalName: 'UPSRTC / IRCTC Bus',
          officialPortalUrl: 'https://www.onlineupsrtc.co.in/',
          operators: [
            {
              operator: 'UPSRTC / Regional Buses',
              serviceType: 'Intercity Express',
              route: 'Agra, Gwalior, Lucknow, Khajuraho → Jhansi',
              frequency: 'Frequent daily',
            },
            {
              operator: 'Jhansi – Orchha Local Shuttle',
              serviceType: 'Shared Tempo / Bus',
              route: 'Jhansi Medical / Bus Stand → Orchha Gate',
              frequency: 'Every 15 – 20 mins',
            },
          ],
          localTip: 'Walk across the narrow Betwa stone bridge at sunset for the classic postcard silhouette of the Chhatris.',
        },
        steps: [
          {
            title: 'Arrive at VGLJ Jhansi (or Orchha ORC)',
            detail: 'Jhansi connects to almost every major city in India via Shatabdi, Rajdhani, and express trains.',
          },
          {
            title: 'Jhansi → Orchha (17 km)',
            detail: 'Take a direct auto, shared tempo, or local train (11107/11801) straight into Orchha.',
          },
          {
            title: 'Explore Palace Complex & Betwa Bank on Foot',
            detail: 'Everything in Orchha—Jahangir Mahal, Raja Ram Temple, and Betwa Chhatris—is walkable.',
          },
        ],
      },
      {
        slug: 'pandav-falls-panna',
        name: 'Pandav Falls & Panna Emerald Cave Pool',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Jul – Feb',
        idealTime: '2 hrs',
        distanceFromHub: '32 km from Khajuraho (KURJ)',
        culturalNote: 'Set in a serene heart-shaped sandstone amphitheater linked to Mahabharata folklore inside Panna National Park’s buffer zone.',
        summary:
          'A tranquil emerald plunge pool tucked beneath overhanging caves and dense Vindhya forest on the Khajuraho–Panna highway.',
        train: {
          nearestStation: 'Khajuraho Railway Station',
          stationCode: 'KURJ',
          alternateHub: 'Satna Junction (STA) — ~85 km east',
          trains: [
            {
              number: '22470',
              name: 'Nizamuddin – Khajuraho Vande Bharat',
              route: 'Hazrat Nizamuddin (NZM) → Khajuraho (KURJ)',
              frequency: '6 days/wk (exc. Mon)',
              duration: '~8 hrs 20 mins',
            },
          ],
          lastMile: '32 km southeast from Khajuraho via Madla along NH-39 towards Panna (~45 mins).',
        },
        bus: {
          nearestStand: 'Madla Gate / Pandav Falls Turnoff (3 km)',
          officialPortalName: 'IRCTC Bus / Regional Bus',
          officialPortalUrl: 'https://www.bus.irctc.co.in/',
          operators: [
            {
              operator: 'Regional Highway Bus',
              serviceType: 'Ordinary Bus',
              route: 'Khajuraho / Chhatarpur → Madla → Panna → Satna',
              frequency: 'Regular daytime buses',
            },
          ],
          localTip: 'Combine with Raneh Falls on the same day or morning safari at Panna Tiger Reserve.',
        },
        steps: [
          {
            title: 'Arrive at Khajuraho (KURJ)',
            detail: 'Take a train to Khajuraho or bus from Jhansi/Satna.',
          },
          {
            title: 'Khajuraho → Pandav Falls Gate (32 km)',
            detail: 'Board a Panna/Satna-bound bus or cab past Ken River bridge at Madla.',
          },
          {
            title: 'Descend the Forest Steps',
            detail: 'Walk 15 minutes down shaded stone steps into the serene bowl around the waterfall pool.',
          },
        ],
      },
    ],
  },
  {
    slug: 'puri',
    name: 'Puri, Konark & Raghurajpur',
    state: 'Odisha',
    zone: 'East',
    tagline: 'Kalinga Sun Chariots, Pattachitra Village & Dolphin Lagoons',
    description:
      'Coastal Odisha’s sacred and artistic Golden Triangle—pairing Puri’s temple shore and Konark’s Sun Chariot with living Pattachitra craft alleys in Raghurajpur and Chilika Lagoon.',
    traditionHighlight: 'Living Pattachitra scroll painting, Odissi dance heritage, Gotipua & Kalinga sandstone carving',
    keywords: ['puri', 'odisha', 'orissa', 'konark', 'raghurajpur', 'chilika', 'satapada', 'jagannath', 'bhubaneswar'],
    accentGradient: 'from-cyan-500/20 via-teal-500/10 to-amber-500/15',
    places: [
      {
        slug: 'jagannath-golden-beach',
        name: 'Shree Jagannath Temple & Golden Beach',
        category: 'must',
        vibe: 'Spiritual & Cultural',
        bestTime: 'Oct – Mar',
        idealTime: '1 Day',
        distanceFromHub: '2.5 km from Puri (PURI)',
        culturalNote: 'One of India’s Char Dham pilgrimage sites, famous for its towering Kalinga spire, Mahaprasad kitchens, and annual Rath Yatra.',
        summary:
          'Ancient 12th-century temple spires rising beside Blue Flag Golden Beach, bustling with morning fishermen and serene coastal sunrises.',
        train: {
          nearestStation: 'Puri Railway Station',
          stationCode: 'PURI',
          alternateHub: 'Bhubaneswar (BBS) — ~60 km north',
          trains: [
            {
              number: '22895',
              name: 'Howrah – Puri Vande Bharat Express',
              route: 'Howrah (HWH) → Bhubaneswar → Puri (PURI)',
              frequency: '6 days/wk (exc. Thu)',
              duration: '~6 hrs 50 mins',
            },
            {
              number: '12802',
              name: 'Purushottam Express',
              route: 'Anand Vihar (ANVT, Delhi) → Gaya → Puri (PURI)',
              frequency: 'Daily',
              duration: '~31 hrs',
            },
            {
              number: '12837',
              name: 'Howrah – Puri SF Express',
              route: 'Howrah (HWH) → Puri (PURI)',
              frequency: 'Daily',
              duration: '~9 hrs 5 mins',
            },
          ],
          lastMile: 'Auto-rickshaws and e-rickshaws outside Puri station reach Golden Beach and Grand Road (Bada Danda) in 10 minutes.',
        },
        bus: {
          nearestStand: 'Puri Gundicha / Malatipatpur Bus Terminus',
          officialPortalName: 'OSRTC (Odisha Govt)',
          officialPortalUrl: 'https://osrtc.org/',
          operators: [
            {
              operator: 'OSRTC / Mo Bus (CRUT)',
              serviceType: 'AC / Express / City Bus',
              route: 'Bhubaneswar, Cuttack, Konark → Puri',
              frequency: 'Every 15 – 20 mins',
            },
          ],
          localTip: 'Only practicing Hindus are allowed inside the Jagannath sanctum; others can view the spire from the nearby Raghunandan Library rooftop.',
        },
        steps: [
          {
            title: 'Take a Direct Train or Bus to Puri (PURI)',
            detail: 'Puri has a major terminal station directly linked to Delhi, Kolkata, Bhubaneswar, Mumbai, and Chennai.',
          },
          {
            title: 'Puri Station → Grand Road / Golden Beach (2.5 km)',
            detail: 'Hop on an e-rickshaw straight to Chakra Tirtha Road or the temple lane.',
          },
          {
            title: 'Catch Sunrise at Golden Beach',
            detail: 'Start at the beach at 5:30 AM before heading down Grand Road.',
          },
        ],
      },
      {
        slug: 'raghurajpur-crafts-village',
        name: 'Raghurajpur Heritage Pattachitra Village',
        category: 'hidden',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '12 km from Puri (PURI)',
        culturalNote: 'India’s first declared Heritage Crafts Village—birthplace of Odissi Guru Kelucharan Mohapatra, where every home paints Pattachitra scrolls and palm-leaf manuscripts.',
        summary:
          'Two quiet palm-lined lanes painted with colorful murals where you walk directly into master artisans’ courtyard studios.',
        train: {
          nearestStation: 'Puri Railway Station / Jankideipur Halt',
          stationCode: 'PURI',
          alternateHub: 'Sakhigopal (SIL) — ~9 km north',
          trains: [
            {
              number: '22895',
              name: 'Howrah – Puri Vande Bharat Express',
              route: 'Howrah (HWH) → Puri (PURI)',
              frequency: '6 days/wk (exc. Thu)',
              duration: '~6 hrs 50 mins',
            },
            {
              number: '12837',
              name: 'Howrah – Puri SF Express',
              route: 'Howrah (HWH) → Puri (PURI)',
              frequency: 'Daily',
              duration: '~9 hrs 5 mins',
            },
          ],
          lastMile: 'Just 20–25 mins (12 km) north of Puri via Chandanpur junction on NH-316 by auto or bus.',
        },
        bus: {
          nearestStand: 'Chandanpur Junction (2 km from Village)',
          officialPortalName: 'OSRTC (Odisha Govt)',
          officialPortalUrl: 'https://osrtc.org/',
          operators: [
            {
              operator: 'OSRTC / Mo Bus',
              serviceType: 'Puri–Bhubaneswar Highway Bus',
              route: 'Puri → Chandanpur → Bhubaneswar',
              frequency: 'Every 15 mins',
            },
          ],
          localTip: 'Ask artisans to demonstrate how tamarind-seed paste, conch-shell white, and palm-leaf etching are made—support by buying straight from artists.',
        },
        steps: [
          {
            title: 'Reach Puri (or Bhubaneswar)',
            detail: 'Arrive at Puri (PURI) by train or bus.',
          },
          {
            title: 'Puri → Chandanpur Junction (10 km)',
            detail: 'Take a Puri–Bhubaneswar highway bus or auto up to Chandanpur.',
          },
          {
            title: 'Chandanpur → Raghurajpur Village (2 km)',
            detail: 'Turn east over the Bhargavi river bridge into the painted village street.',
          },
        ],
      },
      {
        slug: 'konark-sun-temple',
        name: 'Konark Sun Temple & Marine Drive',
        category: 'must',
        vibe: 'Heritage & Craft',
        bestTime: 'Oct – Mar',
        idealTime: 'Half Day',
        distanceFromHub: '35 km from Puri (PURI)',
        culturalNote: '13th-century UNESCO sandstone temple shaped like Surya’s 24-wheeled chariot, famed for accurate sundial wheel spokes.',
        summary:
          'Monumental carved wheels and celestial sculptures standing near Chandrabhaga coast along Odisha’s scenic Marine Drive.',
        train: {
          nearestStation: 'Puri Railway Station',
          stationCode: 'PURI',
          alternateHub: 'Bhubaneswar (BBS) — ~65 km northwest',
          trains: [
            {
              number: '22895',
              name: 'Howrah – Puri Vande Bharat Express',
              route: 'Howrah (HWH) → Puri (PURI)',
              frequency: '6 days/wk (exc. Thu)',
              duration: '~6 hrs 50 mins',
            },
            {
              number: '12802',
              name: 'Purushottam Express',
              route: 'Anand Vihar (ANVT) → Puri (PURI)',
              frequency: 'Daily',
              duration: '~31 hrs',
            },
          ],
          lastMile: 'Take a 1-hour scenic bus or cab east along the Puri–Konark Marine Drive (35 km).',
        },
        bus: {
          nearestStand: 'Konark Bus Stand (400 m from Temple)',
          officialPortalName: 'OSRTC (Odisha Govt)',
          officialPortalUrl: 'https://osrtc.org/',
          operators: [
            {
              operator: 'OSRTC / Mo Bus',
              serviceType: 'Coastal Highway Bus',
              route: 'Puri ↔ Konark (via Marine Drive) & Bhubaneswar ↔ Konark',
              frequency: 'Every 20 – 30 mins',
            },
          ],
          localTip: 'Catch sunrise at nearby Chandrabhaga Beach (3 km), then enter Konark temple early before tour buses arrive.',
        },
        steps: [
          {
            title: 'Arrive at Puri (or Bhubaneswar)',
            detail: 'Take a train to Puri (PURI) or Bhubaneswar (BBS).',
          },
          {
            title: 'Board the Marine Drive Bus (35 km)',
            detail: 'Take an OSRTC/Mo Bus along the casuarina-lined coastal highway straight to Konark.',
          },
          {
            title: 'Walk to Temple & Chandrabhaga Coast',
            detail: 'Explore the Sun Chariot complex and take a quick auto 3 km east to Chandrabhaga Beach.',
          },
        ],
      },
      {
        slug: 'satapada-chilika-lagoon',
        name: 'Satapada & Chilika Irrawaddy Dolphin Lagoon',
        category: 'hidden',
        vibe: 'Nature & Water',
        bestTime: 'Nov – Feb (Migratory Birds)',
        idealTime: 'Half Day',
        distanceFromHub: '48 – 50 km from Puri (PURI)',
        culturalNote: 'Asia’s largest brackish water lagoon, home to traditional fishing villages and wild Irrawaddy dolphins near Rajhans Island.',
        summary:
          'Quiet coastal backwaters and sandbar islands where flocks of winter migratory birds gather beside brackish dolphin channels.',
        train: {
          nearestStation: 'Puri (East Gate Satapada) / Balugaon (West Gate Barkul)',
          stationCode: 'PURI / BALU',
          alternateHub: 'Chilka (CHIK) — small station near Barkul edge',
          trains: [
            {
              number: '12837',
              name: 'Howrah – Puri SF Express',
              route: 'Howrah (HWH) → Puri (PURI)',
              frequency: 'Daily',
              duration: '~9 hrs 5 mins',
            },
            {
              number: '12802',
              name: 'Purushottam Express',
              route: 'Anand Vihar (ANVT) → Puri (PURI)',
              frequency: 'Daily',
              duration: '~31 hrs',
            },
          ],
          lastMile: 'Take a 1.5–2 hr bus or cab southwest from Puri via Brahmagiri to Satapada (48–50 km).',
        },
        bus: {
          nearestStand: 'Satapada Bus Stand / Boat Jetty',
          officialPortalName: 'OSRTC (Odisha Govt)',
          officialPortalUrl: 'https://osrtc.org/',
          operators: [
            {
              operator: 'OSRTC / Private Regional Bus',
              serviceType: 'Coastal Rural Bus',
              route: 'Puri → Brahmagiri → Satapada',
              frequency: 'Hourly during daytime',
            },
          ],
          localTip: 'Use only the official OTDC / cooperative boat counter at Satapada jetty with fixed printed rates.',
        },
        steps: [
          {
            title: 'Start from Puri (or Balugaon for Barkul side)',
            detail: 'For Satapada and Rajhans sea mouth, start from Puri; for Nalabana/Kalijai island, alight at Balugaon (BALU).',
          },
          {
            title: 'Puri → Satapada via Brahmagiri (50 km)',
            detail: 'Take an early morning local bus or cab (~1.5 hrs) across paddy fields to Satapada jetty.',
          },
          {
            title: 'Board Official Cooperative Boat',
            detail: 'Cruise out early before noon winds pick up to spot Irrawaddy dolphins and Rajhans sandbar.',
          },
        ],
      },
    ],
  },
];
