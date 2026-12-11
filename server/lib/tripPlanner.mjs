import { findCuratedCircuit } from '../data/curatedCircuits.mjs';
import { haversineKm } from './dynamicPlace.mjs';

function formatClock(decimalHour) {
  const totalMins = Math.round(decimalHour * 60);
  const h24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

function formatDateOffset(arrivalDateStr, offsetDays) {
  if (!arrivalDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(arrivalDateStr)) {
    return `Day ${offsetDays + 1}`;
  }
  const base = new Date(`${arrivalDateStr}T00:00:00`);
  if (Number.isNaN(base.getTime())) return `Day ${offsetDays + 1}`;
  base.setDate(base.getDate() + offsetDays);
  return base.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function timeSlotStops(stopsList, startHour) {
  let cursorH = startHour;
  const timed = [];

  for (let i = 0; i < stopsList.length; i += 1) {
    const s = stopsList[i];
    const travelMin = Number(s.travelPrevMin) || 20;
    const spendH = Number(s.spendHours) || 1.5;

    const departH = cursorH;
    const arriveH = departH + travelMin / 60;
    const leaveH = arriveH + spendH;

    // Realistic 45-minute midday meal pause after Stop 2 if afternoon & more stops follow
    const hasLunchAfter = i === 1 && stopsList.length >= 3 && leaveH >= 11.5 && leaveH <= 15.5;
    cursorH = hasLunchAfter ? leaveH + 0.75 : leaveH;

    timed.push({
      ...s,
      departStr: formatClock(departH),
      arriveStr: formatClock(arriveH),
      leaveStr: formatClock(leaveH),
      lunchNote: hasLunchAfter
        ? `${formatClock(leaveH)} – ${formatClock(leaveH + 0.75)} • Local Meal Break (~45 min nearby)`
        : null,
    });
  }

  return {
    timed,
    wrapClock: formatClock(cursorH + 0.4),
  };
}

function selectCuratedDaySlices({ circuit, daysCount, overnightChoice, anchorSlug }) {
  const bySlug = new Map(circuit.spots.map((s) => [s.slug, s]));
  const pick = (slugs) => slugs.map((sl) => bySlug.get(sl)).filter(Boolean);

  // Order Day 1 so any anchored spot (like Bishop Falls) lands right at Stop 1 when present
  const baseStay = circuit.stayGuide.recommendedStayArea;
  const baseCoords = circuit.stayGuide.stayCoords;

  if (circuit.state === 'Meghalaya') {
    const d1Slugs = ['bishop-beadon-falls', 'wards-lake', 'elephant-falls', 'shillong-peak'];
    if (anchorSlug && !d1Slugs.includes(anchorSlug) && bySlug.has(anchorSlug)) {
      d1Slugs.unshift(anchorSlug);
    }

    if (daysCount === 1) {
      return [
        {
          day: 1,
          title: 'Stay Base → Shillong Waterfalls → Umiam → Return GHY',
          startStay: baseStay,
          startCoords: baseCoords,
          stops: pick(['bishop-beadon-falls', 'wards-lake', 'umiam-lake']),
          endAdvice: {
            mode: 'depart',
            title: 'Wrap & Drop at Guwahati Jn (GHY) / ISBT',
            reason: 'Umiam Lake sits straight on the NH-6 corridor toward Guwahati Junction for evening departure.',
            toggleable: false,
          },
        },
      ];
    }

    if (daysCount === 2) {
      return [
        {
          day: 1,
          title: 'From Shillong Stay → Bishop Falls & City Ridge',
          startStay: baseStay,
          startCoords: baseCoords,
          stops: pick(d1Slugs.slice(0, 4)),
          endAdvice: {
            mode: 'return',
            title: 'Return 25 min downhill to Police Bazar Stay',
            reason: 'All Day 1 sights lie within 12 km of Shillong center — same hotel room tonight.',
            toggleable: false,
          },
        },
        {
          day: 2,
          title: 'Shillong Stay → Sohra Nohkalikai → Umiam → Return GHY',
          startStay: baseStay,
          startCoords: baseCoords,
          stops: pick(['nohkalikai-falls', 'umiam-lake']),
          endAdvice: {
            mode: 'depart',
            title: 'Trip Ends at Guwahati Jn (GHY) / ISBT',
            reason: 'Zero backtracking — finishes smoothly along NH-6 after Umiam Lake.',
            toggleable: false,
          },
        },
      ];
    }

    const useSohraStay = overnightChoice !== 'stay';
    const d2Advice = {
      mode: useSohraStay ? 'overnight' : 'return',
      title: useSohraStay ? circuit.overnightOption.overnightTitle : circuit.overnightOption.returnTitle,
      reason: circuit.overnightOption.reason,
      toggleable: true,
    };

    if (daysCount === 3) {
      return [
        {
          day: 1,
          title: 'From Shillong Stay → Bishop Falls & Shillong Ridge',
          startStay: baseStay,
          startCoords: baseCoords,
          stops: pick(d1Slugs.slice(0, 4)),
          endAdvice: {
            mode: 'return',
            title: 'Return to Police Bazar Stay (~25 min)',
            reason: 'All sights stay close to Police Bazar tonight.',
            toggleable: false,
          },
        },
        {
          day: 2,
          title: 'Shillong Stay → Sohra Falls & Nongriat Root Bridge',
          startStay: baseStay,
          startCoords: baseCoords,
          stops: pick(['nohkalikai-falls', 'nongriat-root-bridge']),
          endAdvice: d2Advice,
        },
        {
          day: 3,
          title: useSohraStay
            ? 'Sohra Stay → Dawki River → Umiam → Return GHY'
            : 'Shillong Stay → Laitlum Canyon → Umiam → Return GHY',
          startStay: useSohraStay ? circuit.overnightOption.areaName : baseStay,
          startCoords: useSohraStay ? circuit.overnightOption.coords : baseCoords,
          stops: pick(useSohraStay ? ['dawki-umngot', 'umiam-lake'] : ['laitlum-canyons', 'umiam-lake']),
          endAdvice: {
            mode: 'depart',
            title: 'Trip Ends at Guwahati Jn (GHY) / ISBT',
            reason: 'Umiam sits along your downhill highway directly to Guwahati Station & ISBT.',
            toggleable: false,
          },
        },
      ];
    }

    // 4 or 5 Days
    const days4 = [
      {
        day: 1,
        title: 'From Shillong Stay → Bishop Falls & Shillong Ridge',
        startStay: baseStay,
        startCoords: baseCoords,
        stops: pick(d1Slugs.slice(0, 4)),
        endAdvice: {
          mode: 'return',
          title: 'Return to Police Bazar Stay (~25 min)',
          reason: 'Keep the same Police Bazar room tonight.',
          toggleable: false,
        },
      },
      {
        day: 2,
        title: 'Shillong Stay → Sohra Falls & Nongriat Root Bridge',
        startStay: baseStay,
        startCoords: baseCoords,
        stops: pick(['nohkalikai-falls', 'nongriat-root-bridge']),
        endAdvice: d2Advice,
      },
      {
        day: 3,
        title: useSohraStay
          ? 'Sohra Stay → Mawlynnong Skywalk → Dawki Crystal River'
          : 'Shillong Stay → Laitlum Canyon → Dawki Crystal River',
        startStay: useSohraStay ? circuit.overnightOption.areaName : baseStay,
        startCoords: useSohraStay ? circuit.overnightOption.coords : baseCoords,
        stops: pick(useSohraStay ? ['mawlynnong', 'dawki-umngot'] : ['laitlum-canyons', 'dawki-umngot']),
        endAdvice: {
          mode: 'return',
          title: 'Evening Drive Up to Police Bazar Stay, Shillong',
          reason: 'Rest in central Shillong tonight so final Guwahati Rail/Bus transfer is relaxed.',
          toggleable: false,
        },
      },
      {
        day: 4,
        title: 'Shillong Stay → Laitlum Morning & Umiam → Return GHY',
        startStay: baseStay,
        startCoords: baseCoords,
        stops: pick(useSohraStay ? ['laitlum-canyons', 'umiam-lake'] : ['mawlynnong', 'umiam-lake']),
        endAdvice: {
          mode: 'depart',
          title: 'Trip Ends at Guwahati Jn (GHY) / ISBT',
          reason: 'Final stop at Umiam Barapani exits cleanly down NH-6 to Guwahati Junction.',
          toggleable: false,
        },
      },
    ];
    return days4;
  }

  // Other curated multi-spot hubs (Jaipur / Hampi) split evenly
  const allSpots = [...circuit.spots];
  if (anchorSlug) {
    const idx = allSpots.findIndex((s) => s.slug === anchorSlug);
    if (idx > 0) {
      const [anchored] = allSpots.splice(idx, 1);
      allSpots.unshift(anchored);
    }
  }
  const slices = [];
  const totalDays = Math.min(Math.max(daysCount, 1), Math.max(1, allSpots.length));
  const perDay = Math.max(1, Math.ceil(allSpots.length / totalDays));

  for (let d = 0; d < totalDays; d += 1) {
    const chunk = allSpots.slice(d * perDay, (d + 1) * perDay);
    if (chunk.length === 0) break;
    const isLast = d === totalDays - 1 || (d + 1) * perDay >= allSpots.length;
    slices.push({
      day: d + 1,
      title: `From ${baseStay.split(',')[0]} → ${chunk.map((c) => c.name.split(' ')[0]).join(' & ')}`,
      startStay: baseStay,
      startCoords: baseCoords,
      stops: chunk,
      endAdvice: isLast
        ? {
            mode: 'depart',
            title: 'Checkout & Return to Railhead / Bus Terminus',
            reason: 'Allows relaxed travel buffer before your return train or state highway coach.',
            toggleable: false,
          }
        : {
            mode: 'return',
            title: `Return to ${baseStay.split(',')[0]}`,
            reason: 'Short local ride back to your central stay — no hotel repacking needed.',
            toggleable: false,
          },
    });
  }
  return slices;
}

function buildGenericDynamicDays({ destination, daysCount, focusSpot }) {
  const stayArea = destination.stayGuide?.recommendedStayArea || `${destination.title} Central Stay`;
  const stayCoords = destination.stayGuide?.stayCoords || destination.coordinates;
  const stationCode = destination.connectivity?.primaryStationCode || 'Station';
  const busOperator = destination.connectivity?.busOperator || 'State Bus';

  const rawSpots = Array.isArray(destination.places) ? [...destination.places] : [];
  if (focusSpot) {
    const fLower = focusSpot.toLowerCase();
    const matchIdx = rawSpots.findIndex((p) => p.name.toLowerCase().includes(fLower));
    if (matchIdx > 0) {
      const [matched] = rawSpots.splice(matchIdx, 1);
      rawSpots.unshift(matched);
    }
  }

  const enriched = rawSpots.map((p, idx) => {
    const sCoords = p.coordinates || stayCoords;
    const kmEst =
      stayCoords && sCoords && (sCoords.lat !== stayCoords.lat || sCoords.lon !== stayCoords.lon)
        ? Math.max(2, haversineKm(stayCoords.lat, stayCoords.lon, sCoords.lat, sCoords.lon))
        : 4 + idx * 3;
    const travelMin = Math.max(12, Math.min(90, Math.round((kmEst / 32) * 60)));

    return {
      slug: p.slug,
      name: p.name,
      category: p.category || 'must',
      lat: sCoords?.lat ?? null,
      lon: sCoords?.lon ?? null,
      spendHours: p.category === 'hidden' ? 1.5 : 1.5,
      travelPrevMin: travelMin,
      distLabel: p.distanceLabel || `${kmEst} km from stay`,
      whenToVisit: p.whenToVisit || `Morning or late afternoon (${destination.quickFacts?.bestTime || 'Oct–Mar'})`,
      summary: p.summary,
      imageUrl: p.imageUrl || destination.heroImage || null,
      modes: p.modes || {
        vanBus: `Local ${busOperator} city bus or shared auto/van route (~${travelMin} min).`,
        scooty: `Rent a scooty/bike near ${stayArea.split(',')[0]} (~${kmEst} km scenic ride).`,
        car: `Direct cab/car hire from stay (~${travelMin} min drive, ${kmEst} km).`,
        walk: kmEst <= 2 ? `Pleasant ${Math.round(kmEst * 14)} min walk from central stay.` : `Take transport for ${kmEst} km approach, then walk around the site.`,
      },
    };
  });

  if (enriched.length === 0) {
    return [
      {
        day: 1,
        title: `Explore ${destination.title} Heritage & Local Bazaars`,
        startStay: stayArea,
        startCoords: stayCoords,
        stops: [
          {
            slug: destination.slug,
            name: `${destination.title} Historic Heart & Craft Lanes`,
            category: 'must',
            lat: stayCoords?.lat ?? null,
            lon: stayCoords?.lon ?? null,
            spendHours: 2.0,
            travelPrevMin: 15,
            distLabel: 'Central Heritage Quarter',
            whenToVisit: `Morning light (${destination.quickFacts?.bestTime || 'Oct–Mar'})`,
            summary: destination.subtitle,
            imageUrl: destination.heroImage,
            modes: {
              vanBus: `Local shuttle or ${busOperator} town loop.`,
              scooty: `10 min ride around town center.`,
              car: `Local cab / auto available outside stay.`,
              walk: `Walkable market & heritage trail around ${destination.title}.`,
            },
          },
        ],
        endAdvice: {
          mode: 'depart',
          title: `Wrap up & Head to ${destination.connectivity?.primaryStationName || stationCode}`,
          reason: `Includes travel buffer back to ${stationCode} Railhead / Bus Stand.`,
          toggleable: false,
        },
      },
    ];
  }

  // Order remaining stops by simple nearest-neighbor chain around anchor
  const ordered = [];
  const pool = [...enriched];
  let curCoord = stayCoords;
  while (pool.length > 0) {
    if (!curCoord) {
      ordered.push(pool.shift());
      continue;
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < pool.length; i += 1) {
      const candidate = pool[i];
      if (candidate.lat !== null && candidate.lon !== null) {
        const d = haversineKm(curCoord.lat, curCoord.lon, candidate.lat, candidate.lon);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
    }
    const [picked] = pool.splice(bestIdx, 1);
    ordered.push(picked);
    if (picked.lat !== null && picked.lon !== null) {
      curCoord = { lat: picked.lat, lon: picked.lon };
    }
  }

  const clampedDays = Math.min(Math.max(daysCount, 1), Math.max(1, ordered.length));
  const perDay = Math.max(1, Math.min(3, Math.ceil(ordered.length / clampedDays)));
  const slices = [];

  for (let d = 0; d < clampedDays; d += 1) {
    const chunk = ordered.slice(d * perDay, (d + 1) * perDay);
    if (chunk.length === 0) break;
    const isLast = d === clampedDays - 1 || (d + 1) * perDay >= ordered.length;
    slices.push({
      day: d + 1,
      title: `From ${stayArea.split(',')[0]} → ${chunk[0].name.split('(')[0].trim()} Circuit`,
      startStay: stayArea,
      startCoords: stayCoords,
      stops: chunk,
      endAdvice: isLast
        ? {
            mode: 'depart',
            title: `Checkout & Reach ${destination.connectivity?.primaryStationName || stationCode} (${stationCode})`,
            reason: `Allows relaxed transit buffer back to railhead or bus hub.`,
            toggleable: false,
          }
        : {
            mode: 'return',
            title: `Return to ${stayArea.split(',')[0]}`,
            reason: `Evening drive back to your base hotel in ${destination.title}.`,
            toggleable: false,
          },
    });
  }
  return slices;
}

export function buildTripItinerary({
  destination,
  arrivalDate = '',
  days = 3,
  startHour = 9.5,
  overnightChoice = 'overnight',
  focusSpot = '',
}) {
  const clampedDays = Math.max(1, Math.min(5, Number(days) || 3));
  const validStart = Math.max(6, Math.min(15, Number(startHour) || 9.5));

  const curatedMatch = findCuratedCircuit(focusSpot || destination.query || destination.title, destination.state);
  const rawDays = curatedMatch?.circuit
    ? selectCuratedDaySlices({
        circuit: curatedMatch.circuit,
        daysCount: clampedDays,
        overnightChoice,
        anchorSlug: curatedMatch.anchorSlug,
      })
    : buildGenericDynamicDays({
        destination,
        daysCount: clampedDays,
        focusSpot,
      });

  const plannedDays = rawDays.map((dayObj, idx) => {
    const { timed, wrapClock } = timeSlotStops(dayObj.stops, validStart);
    return {
      day: dayObj.day,
      dateLabel: formatDateOffset(arrivalDate, idx),
      title: dayObj.title,
      startStay: dayObj.startStay,
      startCoords: dayObj.startCoords,
      startClock: formatClock(validStart),
      wrapClock,
      stops: timed,
      endAdvice: dayObj.endAdvice,
    };
  });

  return {
    destinationTitle: destination.title,
    state: destination.state,
    stayGuide: destination.stayGuide,
    daysCount: plannedDays.length,
    startHour: validStart,
    startClockLabel: formatClock(validStart),
    overnightChoice,
    days: plannedDays,
  };
}
