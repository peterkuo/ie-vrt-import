'use strict';

(function (root) {
  const LAW_META = {
    region: 'IE',
    taxYear: '2025-2026',
    effectiveFrom: '2025-01-01',
    reviewDue: '2027-01-01',
    authority: 'Irish Revenue Commissioners',
    officialUrl: 'https://www.revenue.ie/en/vrt/index.aspx'
  };

  // Category A passenger car CO2 bands (WLTP g/km): [band, minExclusiveOrZero, maxInclusive, rateBps, minVrtCents]
  const CO2_BANDS = [
    { band: 1, label: '0–50 g/km', min: 0, max: 50, rateBps: 700, minCents: 14000 },
    { band: 2, label: '51–80 g/km', min: 50, max: 80, rateBps: 900, minCents: 18000 },
    { band: 3, label: '81–85 g/km', min: 80, max: 85, rateBps: 975, minCents: 19500 },
    { band: 4, label: '86–90 g/km', min: 85, max: 90, rateBps: 1050, minCents: 21000 },
    { band: 5, label: '91–95 g/km', min: 90, max: 95, rateBps: 1125, minCents: 22500 },
    { band: 6, label: '96–100 g/km', min: 95, max: 100, rateBps: 1200, minCents: 24000 },
    { band: 7, label: '101–105 g/km', min: 100, max: 105, rateBps: 1275, minCents: 25500 },
    { band: 8, label: '106–110 g/km', min: 105, max: 110, rateBps: 1350, minCents: 27000 },
    { band: 9, label: '111–115 g/km', min: 110, max: 115, rateBps: 1525, minCents: 30500 },
    { band: 10, label: '116–120 g/km', min: 115, max: 120, rateBps: 1600, minCents: 32000 },
    { band: 11, label: '121–125 g/km', min: 120, max: 125, rateBps: 1675, minCents: 33500 },
    { band: 12, label: '126–130 g/km', min: 125, max: 130, rateBps: 1750, minCents: 35000 },
    { band: 13, label: '131–135 g/km', min: 130, max: 135, rateBps: 1925, minCents: 38500 },
    { band: 14, label: '136–140 g/km', min: 135, max: 140, rateBps: 2000, minCents: 40000 },
    { band: 15, label: '141–145 g/km', min: 140, max: 145, rateBps: 2150, minCents: 43000 },
    { band: 16, label: '146–150 g/km', min: 145, max: 150, rateBps: 2500, minCents: 50000 },
    { band: 17, label: '151–155 g/km', min: 150, max: 155, rateBps: 2750, minCents: 55000 },
    { band: 18, label: '156–170 g/km', min: 155, max: 170, rateBps: 3000, minCents: 60000 },
    { band: 19, label: '171–190 g/km', min: 170, max: 190, rateBps: 3500, minCents: 70000 },
    { band: 20, label: '> 190 g/km', min: 190, max: Infinity, rateBps: 4100, minCents: 82000 }
  ];

  const NOX_CAPS_CENTS = {
    petrol: 60000,
    diesel: 485000,
    bev: 0
  };

  const BEV_MAX_RELIEF_CENTS = 500000;
  const BEV_FULL_RELIEF_OMSP_CENTS = 4000000;
  const BEV_TAPER_END_OMSP_CENTS = 5000000;
  const CUSTOMS_DUTY_BPS = 1000; // 10%
  const IMPORT_VAT_BPS = 2300; // 23%

  function parseIsoDateUtc(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const ms = Date.UTC(year, month - 1, day);
    const check = new Date(ms);
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      return null;
    }
    return ms;
  }

  function formatUtcIso(ms) {
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayUtcIso(now = new Date()) {
    return formatUtcIso(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  function isLawReviewOverdue(now = new Date(), reviewDue = LAW_META.reviewDue) {
    const dueMs = parseIsoDateUtc(reviewDue);
    if (dueMs === null) return false;
    const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return todayMs > dueMs;
  }

  function computeRegistrationDeadline(arrivalIso) {
    const baseMs = parseIsoDateUtc(arrivalIso);
    if (baseMs === null) return null;
    const DAY_MS = 86400000;
    return {
      arrivalIso: formatUtcIso(baseMs),
      bookByIso: formatUtcIso(baseMs + 7 * DAY_MS),
      registerByIso: formatUtcIso(baseMs + 30 * DAY_MS)
    };
  }

  function clampCents(value, maxCents = 100000000) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(Math.round(num), maxCents);
  }

  function parseCurrencyToCents(raw) {
    const cleaned = String(raw ?? '').replace(/[^0-9.]/g, '');
    if (!cleaned) return 0;
    const parts = cleaned.split('.');
    const whole = parts[0] || '0';
    const frac = (parts[1] || '').slice(0, 2).padEnd(2, '0');
    const cents = Number(whole) * 100 + Number(frac);
    return clampCents(cents);
  }

  function findCo2Band(co2Raw) {
    const co2 = Math.max(0, Math.min(1000, Math.round(Number(co2Raw) || 0)));
    for (const band of CO2_BANDS) {
      if (co2 <= band.max) return { ...band, co2 };
    }
    return { ...CO2_BANDS[CO2_BANDS.length - 1], co2 };
  }

  function calculateNoxLevy(fuel, noxMgKmRaw, noxMissing) {
    const normalizedFuel = Object.hasOwn(NOX_CAPS_CENTS, fuel) ? fuel : 'petrol';
    const capCents = NOX_CAPS_CENTS[normalizedFuel];
    if (normalizedFuel === 'bev') {
      return {
        fuel: normalizedFuel,
        noxMgKm: 0,
        tier1Cents: 0,
        tier2Cents: 0,
        tier3Cents: 0,
        uncappedCents: 0,
        capCents: 0,
        capped: false,
        missingApplied: false,
        levyCents: 0
      };
    }
    if (noxMissing) {
      return {
        fuel: normalizedFuel,
        noxMgKm: null,
        tier1Cents: 0,
        tier2Cents: 0,
        tier3Cents: 0,
        uncappedCents: capCents,
        capCents,
        capped: true,
        missingApplied: true,
        levyCents: capCents
      };
    }
    const nox = Math.max(0, Math.min(2000, Math.round(Number(noxMgKmRaw) || 0)));
    const t1 = Math.min(nox, 40);
    const t2 = Math.max(0, Math.min(nox, 80) - 40);
    const t3 = Math.max(0, nox - 80);
    const tier1Cents = t1 * 500;
    const tier2Cents = t2 * 1500;
    const tier3Cents = t3 * 2500;
    const uncappedCents = tier1Cents + tier2Cents + tier3Cents;
    const levyCents = Math.min(uncappedCents, capCents);
    return {
      fuel: normalizedFuel,
      noxMgKm: nox,
      tier1Cents,
      tier2Cents,
      tier3Cents,
      uncappedCents,
      capCents,
      capped: uncappedCents > capCents,
      missingApplied: false,
      levyCents
    };
  }

  function calculateBevRelief(omspCents, rawVrtCents, applyBevRelief) {
    if (!applyBevRelief || omspCents <= 0 || omspCents >= BEV_TAPER_END_OMSP_CENTS) {
      return 0;
    }
    let maxRelief = BEV_MAX_RELIEF_CENTS;
    if (omspCents > BEV_FULL_RELIEF_OMSP_CENTS) {
      const span = BEV_TAPER_END_OMSP_CENTS - BEV_FULL_RELIEF_OMSP_CENTS;
      const remaining = BEV_TAPER_END_OMSP_CENTS - omspCents;
      maxRelief = Math.round((BEV_MAX_RELIEF_CENTS * remaining) / span);
    }
    return Math.min(rawVrtCents, maxRelief);
  }

  function convertToEurCents(amountCents, currency, eurPerGbpMilli) {
    const cleanCents = clampCents(amountCents);
    if (currency !== 'GBP') return cleanCents;
    const rateMilli = Math.max(500, Math.min(3000, Math.round(Number(eurPerGbpMilli) || 1200)));
    return Math.round((cleanCents * rateMilli) / 1000);
  }

  function calculateForOrigin(params) {
    const {
      origin,
      omspCents,
      priceEurCents,
      shippingEurCents,
      co2Band,
      co2VrtPayableCents,
      noxLevyCents,
      totalVrtCents,
      isNewVehicle,
      preferentialOrigin
    } = params;

    const customsValueEurCents = priceEurCents + shippingEurCents;
    let customsDutyBps = 0;
    let customsDutyCents = 0;
    let vatBaseCents = 0;
    let importVatBps = 0;
    let importVatCents = 0;

    if (origin === 'gb') {
      customsDutyBps = preferentialOrigin ? 0 : CUSTOMS_DUTY_BPS;
      customsDutyCents = customsDutyBps > 0 ? Math.round((customsValueEurCents * customsDutyBps) / 10000) : 0;
      vatBaseCents = customsValueEurCents + customsDutyCents;
      importVatBps = IMPORT_VAT_BPS;
      importVatCents = Math.round((vatBaseCents * importVatBps) / 10000);
    } else if (origin === 'ni' || origin === 'eu') {
      customsDutyBps = 0;
      customsDutyCents = 0;
      if (isNewVehicle) {
        vatBaseCents = priceEurCents;
        importVatBps = IMPORT_VAT_BPS;
        importVatCents = Math.round((vatBaseCents * importVatBps) / 10000);
      }
    }

    const totalTaxesCents = totalVrtCents + customsDutyCents + importVatCents;
    const totalLandedCents = customsValueEurCents + totalTaxesCents;

    return {
      origin,
      omspCents,
      priceEurCents,
      shippingEurCents,
      customsValueEurCents,
      customsDutyBps,
      customsDutyCents,
      vatBaseCents,
      importVatBps,
      importVatCents,
      co2Band,
      co2VrtPayableCents,
      noxLevyCents,
      totalVrtCents,
      totalTaxesCents,
      totalLandedCents
    };
  }

  function calculateImportTaxes(input = {}) {
    const origin = ['gb', 'ni', 'eu'].includes(input.origin) ? input.origin : 'gb';
    const fuel = Object.hasOwn(NOX_CAPS_CENTS, input.fuel) ? input.fuel : 'diesel';
    const currency = input.currency === 'GBP' ? 'GBP' : 'EUR';
    const eurPerGbpMilli = Math.max(500, Math.min(3000, Math.round(Number(input.eurPerGbpMilli) || 1200)));

    const omspCents = clampCents(input.omspCents);
    const priceInputCents = clampCents(input.priceInputCents);
    const shippingEurCents = clampCents(input.shippingEurCents);
    const priceEurCents = convertToEurCents(priceInputCents, currency, eurPerGbpMilli);

    const co2Value = fuel === 'bev' ? 0 : (Number(input.co2) || 0);
    const co2Band = findCo2Band(co2Value);
    const rawCo2VrtCents = omspCents > 0 ? Math.round((omspCents * co2Band.rateBps) / 10000) : 0;
    const minFloorApplied = omspCents > 0 && rawCo2VrtCents < co2Band.minCents;
    const co2VrtBeforeReliefCents = omspCents > 0 ? Math.max(rawCo2VrtCents, co2Band.minCents) : 0;

    const applyBevRelief = input.applyBevRelief !== false;
    const bevReliefCents = fuel === 'bev'
      ? calculateBevRelief(omspCents, co2VrtBeforeReliefCents, applyBevRelief)
      : 0;
    const co2VrtPayableCents = co2VrtBeforeReliefCents - bevReliefCents;

    const noxMissing = Boolean(input.noxMissing);
    const nox = calculateNoxLevy(fuel, input.nox, noxMissing);
    const totalVrtCents = co2VrtPayableCents + nox.levyCents;

    const isNewVehicle = Boolean(input.isNewVehicle);
    const preferentialOrigin = Boolean(input.preferentialOrigin);

    const current = calculateForOrigin({
      origin,
      omspCents,
      priceEurCents,
      shippingEurCents,
      co2Band,
      co2VrtPayableCents,
      noxLevyCents: nox.levyCents,
      totalVrtCents,
      isNewVehicle,
      preferentialOrigin
    });

    const gbBaseline = calculateForOrigin({
      origin: 'gb',
      omspCents,
      priceEurCents,
      shippingEurCents,
      co2Band,
      co2VrtPayableCents,
      noxLevyCents: nox.levyCents,
      totalVrtCents,
      isNewVehicle,
      preferentialOrigin
    });

    const niBaseline = calculateForOrigin({
      origin: 'ni',
      omspCents,
      priceEurCents,
      shippingEurCents,
      co2Band,
      co2VrtPayableCents,
      noxLevyCents: nox.levyCents,
      totalVrtCents,
      isNewVehicle,
      preferentialOrigin
    });

    const deadline = computeRegistrationDeadline(input.arrivalDate);

    return {
      ...current,
      fuel,
      currency,
      priceInputCents,
      eurPerGbpMilli,
      rawCo2VrtCents,
      minFloorApplied,
      co2VrtBeforeReliefCents,
      bevReliefCents,
      nox,
      isNewVehicle,
      preferentialOrigin,
      niSavingsVsGbCents: gbBaseline.totalTaxesCents - niBaseline.totalTaxesCents,
      gbTotalTaxesCents: gbBaseline.totalTaxesCents,
      niTotalTaxesCents: niBaseline.totalTaxesCents,
      deadline
    };
  }

  const api = {
    LAW_META,
    CO2_BANDS,
    NOX_CAPS_CENTS,
    BEV_MAX_RELIEF_CENTS,
    BEV_FULL_RELIEF_OMSP_CENTS,
    BEV_TAPER_END_OMSP_CENTS,
    CUSTOMS_DUTY_BPS,
    IMPORT_VAT_BPS,
    parseIsoDateUtc,
    formatUtcIso,
    todayUtcIso,
    isLawReviewOverdue,
    computeRegistrationDeadline,
    clampCents,
    parseCurrencyToCents,
    findCo2Band,
    calculateNoxLevy,
    calculateBevRelief,
    convertToEurCents,
    calculateImportTaxes
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.IE_VRT_CALC = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
