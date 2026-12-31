'use strict';

// Compatibility adapter over the self-contained calculator-kit deterministic BigInt engine.
// Single source of truth: calc-kit.js + calc-descriptor.js (compiled from tools/calculator-kit/descriptor.json).
(function (root) {
  const isCjs = typeof module !== 'undefined' && module.exports;
  const kit = isCjs ? require('./calc-kit.js') : root.CalculatorKit;
  const descriptor = isCjs ? require('./calc-descriptor.js') : root.CalculatorDescriptor;

  if (!kit || !descriptor) {
    throw new Error('ie-vrt-import requires calc-kit.js and calc-descriptor.js before calc.js');
  }

  const engine = kit.createCalculatorEngine(descriptor);
  const params = descriptor.params.ie2026;

  const LAW_META = Object.freeze({
    region: descriptor.LAW_META.region,
    taxYear: descriptor.LAW_META.taxYear,
    effectiveFrom: descriptor.LAW_META.effectiveFrom,
    reviewDue: descriptor.LAW_META.reviewDue,
    authority: descriptor.LAW_META.authority,
    officialUrl: descriptor.LAW_META.officialUrl,
    timeZone: descriptor.LAW_META.timeZone,
    sources: descriptor.LAW_META.sources
  });

  const CO2_BANDS = params.co2Bands.map((b, idx) => ({
    band: Number(b.band),
    label: b.label,
    min: idx === 0 ? 0 : Number(b.min) - 1,
    max: b.max === null ? Infinity : Number(b.max),
    rateBps: Number(b.rateBps),
    minCents: Number(b.minCents)
  }));

  const NOX_CAPS_CENTS = {
    petrol: Number(params.noxCaps.petrol.capCents),
    diesel: Number(params.noxCaps.diesel.capCents),
    bev: Number(params.noxCaps.bev.capCents)
  };

  const BEV_MAX_RELIEF_CENTS = Number(params.bevMaxReliefCents);
  const BEV_FULL_RELIEF_OMSP_CENTS = Number(params.bevFullReliefOmspCents);
  const BEV_TAPER_END_OMSP_CENTS = Number(params.bevTaperEndOmspCents);
  const CUSTOMS_DUTY_BPS = Number(params.customsDutyBps);
  const IMPORT_VAT_BPS = Number(params.importVatBps);

  const MAX_AMOUNT_CENTS = 100000000n;
  const DAY_MS = 86400000;

  function toNum(v) {
    return typeof v === 'bigint' ? kit.toSafeIntegerOrThrow(v) : Number(v);
  }

  function parseIsoDateUtc(iso) {
    const parsed = kit.parseStrictIsoDate(String(iso || '').trim());
    if (parsed.status !== 'ok') return null;
    return parsed.value.dayIndex * DAY_MS;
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

  function centsToMajorString(cents) {
    return kit.formatMinorToDecimalString(BigInt(clampCents(cents)), 2, '.');
  }

  function milliToRateString(milli) {
    const clamped = Math.max(500, Math.min(3000, Math.round(Number(milli) || 1200)));
    return kit.formatMinorToDecimalString(BigInt(clamped), 3, '.');
  }

  function parseStrictAmountCents(raw) {
    const res = kit.parseStrictInputNumber(String(raw ?? ''), {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: MAX_AMOUNT_CENTS
    });
    if (res.status !== 'ok') {
      return { ok: false, cents: null, status: res.status, reason: res.reason };
    }
    return { ok: true, cents: kit.toSafeIntegerOrThrow(res.value), status: 'ok', reason: null };
  }

  // Never strips minus signs or malformed separators into a positive number (IE-VRT-IMPORT-P1-001).
  function parseCurrencyToCents(raw) {
    const parsed = parseStrictAmountCents(raw);
    return parsed.ok ? parsed.cents : 0;
  }

  function mapEngineOutput(origin, fuel, currency, arrivalDate, outputs, reviewNotice) {
    const bandNum = Number(outputs.co2BandNum);
    const bandBase = CO2_BANDS.find(b => b.band === bandNum) || CO2_BANDS[0];
    const co2Band = { ...bandBase, co2: toNum(outputs.effectiveCo2) };
    const noxMissingActive = Boolean(outputs.noxMissingActive);
    const nox = {
      fuel,
      noxMgKm: fuel === 'bev' ? 0 : (noxMissingActive ? null : toNum(outputs.effectiveNox)),
      tier1Cents: toNum(outputs.noxTier1Cents),
      tier2Cents: toNum(outputs.noxTier2Cents),
      tier3Cents: toNum(outputs.noxTier3Cents),
      uncappedCents: toNum(outputs.noxTieredUncapped),
      capCents: Number(outputs.noxCapCents),
      capped: Boolean(outputs.noxCapped),
      missingApplied: noxMissingActive,
      levyCents: toNum(outputs.noxLevyCents)
    };
    const deadline = computeRegistrationDeadline(arrivalDate);

    return {
      origin,
      omspCents: toNum(outputs.omspCents),
      priceEurCents: toNum(outputs.priceEurCents),
      shippingEurCents: toNum(outputs.shippingEurCents),
      customsValueEurCents: toNum(outputs.customsValueEurCents),
      customsDutyBps: toNum(outputs.customsDutyBps),
      customsDutyCents: toNum(outputs.customsDutyCents),
      vatBaseCents: toNum(outputs.vatBaseCents),
      importVatBps: toNum(outputs.importVatBps),
      importVatCents: toNum(outputs.importVatCents),
      co2Band,
      co2VrtPayableCents: toNum(outputs.co2VrtPayableCents),
      noxLevyCents: nox.levyCents,
      totalVrtCents: toNum(outputs.totalVrtCents),
      totalTaxesCents: toNum(outputs.totalTaxesCents),
      totalLandedCents: toNum(outputs.totalLandedCents),
      fuel,
      currency,
      priceInputCents: toNum(outputs.priceInputCents),
      eurPerGbpMilli: toNum(outputs.eurPerGbpMilli),
      rawCo2VrtCents: toNum(outputs.rawCo2VrtCents),
      minFloorApplied: Boolean(outputs.minFloorApplied),
      co2VrtBeforeReliefCents: toNum(outputs.co2VrtBeforeReliefCents),
      bevMaxReliefAllowed: toNum(outputs.bevMaxReliefAllowed),
      bevReliefCents: toNum(outputs.bevReliefCents),
      nox,
      deadline,
      niSavingsVsGbCents: toNum(outputs.niSavingsVsGbCents),
      gbTotalTaxesCents: toNum(outputs.gbTotalTaxesCents),
      niTotalTaxesCents: toNum(outputs.niTotalTaxesCents),
      reviewNotice
    };
  }

  function evaluateImportForm(rawForm = {}) {
    const origin = ['gb', 'ni', 'eu'].includes(rawForm.origin) ? rawForm.origin : 'gb';
    const fuel = Object.hasOwn(NOX_CAPS_CENTS, rawForm.fuel) ? rawForm.fuel : 'diesel';
    const currency = rawForm.currency === 'EUR' ? 'EUR' : 'GBP';
    const isNewVehicle = Boolean(rawForm.isNewVehicle);
    const preferentialOrigin = origin === 'gb' && Boolean(rawForm.preferentialOrigin);
    const noxMissing = fuel !== 'bev' && Boolean(rawForm.noxMissing);
    const applyBevRelief = rawForm.applyBevRelief !== false;
    const rawArrival = String(rawForm.arrivalDate ?? '').trim();

    const engineInput = {
      origin,
      fuel,
      currency,
      omsp: String(rawForm.omsp ?? ''),
      price: String(rawForm.price ?? ''),
      shipping: String(rawForm.shipping ?? ''),
      eurPerGbp: String(rawForm.fxRate ?? rawForm.eurPerGbp ?? ''),
      co2: fuel === 'bev' ? '0' : String(rawForm.co2 ?? ''),
      nox: (fuel === 'bev' || noxMissing) ? '0' : String(rawForm.nox ?? ''),
      isNewVehicle,
      preferentialOrigin,
      noxMissing,
      applyBevRelief
    };

    const res = engine.evaluate(engineInput);
    if (!res.actionsAllowed) {
      return {
        ok: false,
        status: res.status,
        errorField: res.errorField,
        reason: res.reason,
        result: null
      };
    }

    if (rawArrival !== '' && parseIsoDateUtc(rawArrival) === null) {
      return {
        ok: false,
        status: 'invalid',
        errorField: 'arrivalDate',
        reason: 'invalid-date',
        result: null
      };
    }

    const mapped = mapEngineOutput(origin, fuel, currency, rawArrival, res.snapshot.outputs, res.reviewNotice);
    mapped.isNewVehicle = isNewVehicle;
    mapped.preferentialOrigin = preferentialOrigin;
    return { ok: true, status: 'ok', errorField: null, reason: null, result: mapped };
  }

  function findCo2Band(co2Raw) {
    const co2 = Math.max(0, Math.min(1000, Math.round(Number(co2Raw) || 0)));
    const res = engine.evaluate({
      origin: 'ni',
      fuel: 'petrol',
      currency: 'EUR',
      omsp: '10000',
      price: '10000',
      shipping: '0',
      eurPerGbp: '1.20',
      co2: String(co2),
      nox: '0',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: false
    });
    const bandNum = Number(res.snapshot.outputs.co2BandNum);
    const bandBase = CO2_BANDS.find(b => b.band === bandNum) || CO2_BANDS[0];
    return { ...bandBase, co2 };
  }

  function calculateNoxLevy(fuelRaw, noxMgKmRaw, noxMissingRaw) {
    const fuel = Object.hasOwn(NOX_CAPS_CENTS, fuelRaw) ? fuelRaw : 'petrol';
    const noxMissing = fuel !== 'bev' && Boolean(noxMissingRaw);
    const noxVal = (fuel === 'bev' || noxMissing) ? 0 : Math.max(0, Math.min(2000, Math.round(Number(noxMgKmRaw) || 0)));
    const res = engine.evaluate({
      origin: 'ni',
      fuel,
      currency: 'EUR',
      omsp: '10000',
      price: '10000',
      shipping: '0',
      eurPerGbp: '1.20',
      co2: '0',
      nox: String(noxVal),
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing,
      applyBevRelief: false
    });
    const o = res.snapshot.outputs;
    return {
      fuel,
      noxMgKm: fuel === 'bev' ? 0 : (noxMissing ? null : toNum(o.effectiveNox)),
      tier1Cents: toNum(o.noxTier1Cents),
      tier2Cents: toNum(o.noxTier2Cents),
      tier3Cents: toNum(o.noxTier3Cents),
      uncappedCents: toNum(o.noxTieredUncapped),
      capCents: Number(o.noxCapCents),
      capped: Boolean(o.noxCapped),
      missingApplied: Boolean(o.noxMissingActive),
      levyCents: toNum(o.noxLevyCents)
    };
  }

  function calculateBevRelief(omspCents, rawVrtCents, applyBevRelief) {
    const cleanOmsp = clampCents(omspCents);
    if (applyBevRelief === false || cleanOmsp <= 0 || cleanOmsp >= BEV_TAPER_END_OMSP_CENTS) return 0;
    const res = engine.evaluate({
      origin: 'ni',
      fuel: 'bev',
      currency: 'EUR',
      omsp: centsToMajorString(cleanOmsp),
      price: '0',
      shipping: '0',
      eurPerGbp: '1.20',
      co2: '0',
      nox: '0',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: true
    });
    const maxRelief = toNum(res.snapshot.outputs.bevMaxReliefAllowed);
    return Math.min(clampCents(rawVrtCents), maxRelief);
  }

  function convertToEurCents(amountCents, currency, eurPerGbpMilli) {
    const cleanCents = clampCents(amountCents);
    if (currency !== 'GBP') return cleanCents;
    const res = engine.evaluate({
      origin: 'ni',
      fuel: 'petrol',
      currency: 'GBP',
      omsp: '0',
      price: centsToMajorString(cleanCents),
      shipping: '0',
      eurPerGbp: milliToRateString(eurPerGbpMilli),
      co2: '0',
      nox: '0',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: false
    });
    return toNum(res.snapshot.outputs.priceEurCents);
  }

  function calculateImportTaxes(input = {}) {
    const origin = ['gb', 'ni', 'eu'].includes(input.origin) ? input.origin : 'gb';
    const fuel = Object.hasOwn(NOX_CAPS_CENTS, input.fuel) ? input.fuel : 'diesel';
    const currency = input.currency === 'GBP' ? 'GBP' : 'EUR';
    const co2Val = fuel === 'bev' ? 0 : Math.max(0, Math.min(1000, Math.round(Number(input.co2) || 0)));
    const noxMissing = fuel !== 'bev' && Boolean(input.noxMissing);
    const noxVal = (fuel === 'bev' || noxMissing) ? 0 : Math.max(0, Math.min(2000, Math.round(Number(input.nox) || 0)));
    const isNewVehicle = Boolean(input.isNewVehicle);
    const preferentialOrigin = Boolean(input.preferentialOrigin);
    const applyBevRelief = input.applyBevRelief !== false;

    const res = engine.evaluate({
      origin,
      fuel,
      currency,
      omsp: centsToMajorString(input.omspCents),
      price: centsToMajorString(input.priceInputCents),
      shipping: centsToMajorString(input.shippingEurCents),
      eurPerGbp: milliToRateString(input.eurPerGbpMilli),
      co2: String(co2Val),
      nox: String(noxVal),
      isNewVehicle,
      preferentialOrigin,
      noxMissing,
      applyBevRelief
    });

    if (!res.actionsAllowed) {
      throw new Error(`Calculation failed (${res.errorField}: ${res.reason})`);
    }
    const mapped = mapEngineOutput(origin, fuel, currency, input.arrivalDate, res.snapshot.outputs, res.reviewNotice);
    mapped.isNewVehicle = isNewVehicle;
    mapped.preferentialOrigin = preferentialOrigin;
    return mapped;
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
    KIT_ENGINE_VERSION: kit.ENGINE_VERSION,
    parseIsoDateUtc,
    formatUtcIso,
    todayUtcIso,
    isLawReviewOverdue,
    computeRegistrationDeadline,
    clampCents,
    parseStrictAmountCents,
    parseCurrencyToCents,
    evaluateImportForm,
    findCo2Band,
    calculateNoxLevy,
    calculateBevRelief,
    convertToEurCents,
    calculateImportTaxes
  };

  if (isCjs) {
    module.exports = api;
  } else {
    root.IE_VRT_CALC = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
