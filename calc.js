'use strict';

// Single-source-of-truth adapter delegating Saudi Electricity Company (SEC / SERA)
// residential electricity tariff calculations (2027 active: 21/33 halalas & SAR 70/80/90/100
// Fixed Monthly Tariff per SERA Decision No. 5/71/2026; 2026 historical: 18/30 halalas &
// SAR 10-30 legacy meter fee; 30-day pro-rata 6,000 kWh Tier 1, 15% ZATCA VAT, and exact
// counterfactual +1,000 kWh Summer AC impact) to calculator-kit + descriptor (BigInt halalas, HALF_UP).
const SaElectricityCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const RULE_SETS = [...DESCRIPTOR.ruleSets].sort((a, b) => a.from.localeCompare(b.from));
const EARLIEST_RULESET = RULE_SETS[0];
const LATEST_RULESET = RULE_SETS[RULE_SETS.length - 1];
const SA_PARAMS = DESCRIPTOR.params[LATEST_RULESET.paramsRef];
const RULESET_BY_ID = Object.fromEntries(RULE_SETS.map(rs => [rs.id, rs]));

const LAW_META = Object.freeze({
  region: 'SA',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getRiyadhIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Riyadh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getRiyadhIsoDate(now) >= LAW_META.reviewDue;
}

const BREAKER_TIERS = Object.freeze(['lt100', 'a100', 'a200', 'a300', 'a400', 'gt400']);
const TARIFF_YEARS = Object.freeze(['2027', '2026']);
const SHORT_CYCLE_CAUSES = Object.freeze(['nonProvider', 'provider']);
const MAX_KWH = Number(SA_PARAMS.maxKwh);
const MIN_DAYS = Number(SA_PARAMS.minDays);
const MAX_DAYS = Number(SA_PARAMS.maxDays);

const DEFAULT_STATE = Object.freeze({
  consumptionKwh: 4200,
  billingDays: 30,
  breakerCapacity: 'a100',
  tariffYear: '2027',
  shortCycleCause: 'nonProvider'
});

const PRESET_SCENARIOS = Object.freeze({
  aptWinter: Object.freeze({
    consumptionKwh: 1800,
    billingDays: 30,
    breakerCapacity: 'lt100'
  }),
  familySpring: Object.freeze({
    consumptionKwh: 4200,
    billingDays: 30,
    breakerCapacity: 'a100'
  }),
  summerAc: Object.freeze({
    consumptionKwh: 6500,
    billingDays: 30,
    breakerCapacity: 'a200'
  }),
  villaPeak: Object.freeze({
    consumptionKwh: 9500,
    billingDays: 30,
    breakerCapacity: 'a300'
  })
});

// Normalize Eastern Arabic (٠-٩), Extended Arabic-Indic (۰-۹), and Fullwidth (０-９) digits
// while preserving commas (, and ٬) and decimal separators so strict integer validation rejects them.
function normalizeArabicNumericString(raw) {
  if (typeof raw !== 'string') return '';
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= 0x0660 && code <= 0x0669) {
      out += String(code - 0x0660);
    } else if (code >= 0x06F0 && code <= 0x06F9) {
      out += String(code - 0x06F0);
    } else if (code >= 0xFF10 && code <= 0xFF19) {
      out += String(code - 0xFF10);
    } else {
      out += raw[i];
    }
  }
  return out;
}

function parseStrictQuantityInt(raw, { min = 0, max = MAX_KWH } = {}) {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    if (raw < min || raw > max) return { ok: false, value: null };
    return { ok: true, value: raw };
  }
  const normalized = normalizeArabicNumericString(String(raw ?? '')).trim();
  if (!/^\d+$/.test(normalized)) return { ok: false, value: null };
  const val = Number(normalized);
  if (!Number.isSafeInteger(val) || val < min || val > max) return { ok: false, value: null };
  return { ok: true, value: val };
}

function fmtInt(n) {
  const num = Number(n) || 0;
  return num.toLocaleString('en-US');
}

function fmtSarHalalas(halalas) {
  const n = Math.round(Number(halalas) || 0);
  const neg = n < 0;
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}SAR ${whole.toLocaleString('en-US')}.${frac}`;
}

function fmtSignedSarHalalas(halalas) {
  const n = Math.round(Number(halalas) || 0);
  if (n > 0) return `+${fmtSarHalalas(n)}`;
  return fmtSarHalalas(n);
}

function isolateLtr(str, lang) {
  return lang === 'ar' ? `\u2066${str}\u2069` : str;
}

function formatMoneyBidi(halalas, lang, { signed = false } = {}) {
  const formatted = signed ? fmtSignedSarHalalas(halalas) : fmtSarHalalas(halalas);
  return isolateLtr(formatted, lang);
}

function fmtHalalasRateFromTenths(tenths) {
  const n = Math.max(0, Math.round(Number(tenths) || 0));
  const whole = Math.floor(n / 10);
  const frac = n % 10;
  return `${whole}.${frac}`;
}

function fmtPctFromBps(bps, decimals = 1) {
  const n = Math.max(0, Math.round(Number(bps) || 0));
  if (decimals === 0) return `${Math.round(n / 100)}%`;
  const scaled = Math.round(n / 10);
  return `${Math.floor(scaled / 10)}.${scaled % 10}%`;
}

function normalizeStateRuntime(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const kwhP = parseStrictQuantityInt(src.consumptionKwh, { min: 0, max: MAX_KWH });
  const daysP = parseStrictQuantityInt(src.billingDays, { min: MIN_DAYS, max: MAX_DAYS });
  const breaker = BREAKER_TIERS.includes(src.breakerCapacity) ? src.breakerCapacity : DEFAULT_STATE.breakerCapacity;
  const tariffYear = TARIFF_YEARS.includes(String(src.tariffYear || '')) ? String(src.tariffYear) : DEFAULT_STATE.tariffYear;
  const shortCycleCause = SHORT_CYCLE_CAUSES.includes(src.shortCycleCause) ? src.shortCycleCause : DEFAULT_STATE.shortCycleCause;
  return {
    consumptionKwh: kwhP.ok ? kwhP.value : DEFAULT_STATE.consumptionKwh,
    billingDays: daysP.ok ? daysP.value : DEFAULT_STATE.billingDays,
    breakerCapacity: breaker,
    tariffYear,
    shortCycleCause
  };
}

function detectMatchingPreset(state) {
  for (const [key, preset] of Object.entries(PRESET_SCENARIOS)) {
    if (
      state.consumptionKwh === preset.consumptionKwh &&
      state.billingDays === preset.billingDays &&
      state.breakerCapacity === preset.breakerCapacity
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(state) {
  const s = normalizeStateRuntime(state);
  const params = new URLSearchParams();
  params.set('kwh', String(s.consumptionKwh));
  params.set('days', String(s.billingDays));
  params.set('amp', s.breakerCapacity);
  if (s.tariffYear && s.tariffYear !== DEFAULT_STATE.tariffYear) {
    params.set('yr', s.tariffYear);
  }
  if (s.shortCycleCause && s.shortCycleCause !== DEFAULT_STATE.shortCycleCause) {
    params.set('sc', s.shortCycleCause);
  }
  return `#${params.toString()}`;
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || !hashStr.startsWith('#') || hashStr.length <= 1) return null;
  const params = new URLSearchParams(hashStr.slice(1));
  if (!params.has('kwh') && !params.has('days') && !params.has('amp') && !params.has('yr') && !params.has('sc')) return null;
  const patch = {};
  if (params.has('kwh')) {
    const p = parseStrictQuantityInt(params.get('kwh'), { min: 0, max: MAX_KWH });
    if (p.ok) patch.consumptionKwh = p.value;
  }
  if (params.has('days')) {
    const p = parseStrictQuantityInt(params.get('days'), { min: MIN_DAYS, max: MAX_DAYS });
    if (p.ok) patch.billingDays = p.value;
  }
  if (params.has('amp') && BREAKER_TIERS.includes(params.get('amp'))) {
    patch.breakerCapacity = params.get('amp');
  }
  if (params.has('yr') && TARIFF_YEARS.includes(params.get('yr'))) {
    patch.tariffYear = params.get('yr');
  }
  if (params.has('sc') && SHORT_CYCLE_CAUSES.includes(params.get('sc'))) {
    patch.shortCycleCause = params.get('sc');
  }
  return Object.keys(patch).length > 0 ? patch : null;
}

function toNumber(v) {
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'string' && /^-?\d+$/.test(v)) return Number(v);
  return v;
}

function resolveEvaluationDate(src, options) {
  if (options && typeof options.evaluationDate === 'string' && options.evaluationDate.trim()) {
    return options.evaluationDate.trim();
  }
  const yr = src && typeof src === 'object' ? String(src.tariffYear || '') : '';
  if (yr === '2026') return '2026-12-31';
  if (yr === '2027') {
    const today = getRiyadhIsoDate();
    return today >= '2027-01-01' ? today : '2027-01-01';
  }
  return getRiyadhIsoDate();
}

function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
  const src = state && typeof state === 'object' ? state : {};
  const evalDate = resolveEvaluationDate(src, options);
  // R274 strict window enforcement: dates outside 2026-01-01..2027-12-31 (both < 2026-01-01
  // and >= 2028-01-01) are NOT silently carried over; kitEngine returns notApplicable.
  const dateCtx = {
    evaluationDate: evalDate,
    staleRuleFallback: false,
    reviewDue: evalDate >= LAW_META.reviewDue
  };
  const domMap = {
    consumptionKwh: 'consumptionKwhInput',
    billingDays: 'billingDaysInput',
    breakerCapacity: null,
    shortCycleCause: null
  };

  // Strict validation: never silently replace explicitly provided invalid fields with defaults (P1-02).
  let rawKwh;
  if (Object.hasOwn(drafts, 'consumptionKwh')) {
    rawKwh = normalizeArabicNumericString(String(drafts.consumptionKwh));
  } else if (Object.hasOwn(src, 'consumptionKwh') && src.consumptionKwh !== undefined) {
    rawKwh = normalizeArabicNumericString(String(src.consumptionKwh));
  } else {
    rawKwh = String(DEFAULT_STATE.consumptionKwh);
  }

  let rawDays;
  if (Object.hasOwn(drafts, 'billingDays')) {
    rawDays = normalizeArabicNumericString(String(drafts.billingDays));
  } else if (Object.hasOwn(src, 'billingDays') && src.billingDays !== undefined) {
    rawDays = normalizeArabicNumericString(String(src.billingDays));
  } else {
    rawDays = String(DEFAULT_STATE.billingDays);
  }

  const rawBreaker = (Object.hasOwn(src, 'breakerCapacity') && src.breakerCapacity !== undefined)
    ? src.breakerCapacity
    : DEFAULT_STATE.breakerCapacity;

  if (typeof rawBreaker !== 'string' || !BREAKER_TIERS.includes(rawBreaker)) {
    return {
      ok: false,
      actionsAllowed: false,
      status: 'invalid',
      errorField: 'breakerCapacity',
      errorDomId: null,
      errorKind: 'enum',
      reason: 'invalid-enum',
      dateCtx
    };
  }

  const rawShortCause = (Object.hasOwn(src, 'shortCycleCause') && src.shortCycleCause !== undefined)
    ? src.shortCycleCause
    : DEFAULT_STATE.shortCycleCause;

  if (typeof rawShortCause !== 'string' || !SHORT_CYCLE_CAUSES.includes(rawShortCause)) {
    return {
      ok: false,
      actionsAllowed: false,
      status: 'invalid',
      errorField: 'shortCycleCause',
      errorDomId: null,
      errorKind: 'enum',
      reason: 'invalid-enum',
      dateCtx
    };
  }

  if (Object.hasOwn(src, 'tariffYear') && src.tariffYear !== undefined && !TARIFF_YEARS.includes(String(src.tariffYear))) {
    return {
      ok: false,
      actionsAllowed: false,
      status: 'invalid',
      errorField: 'tariffYear',
      errorDomId: null,
      errorKind: 'enum',
      reason: 'invalid-enum',
      dateCtx
    };
  }

  const res = kitEngine.evaluate(
    {
      consumptionKwh: rawKwh,
      billingDays: rawDays,
      breakerCapacity: rawBreaker,
      shortCycleCause: rawShortCause
    },
    { evaluationDate: evalDate }
  );

  if (!res.actionsAllowed) {
    return {
      ok: false,
      actionsAllowed: false,
      status: res.status || 'invalid',
      errorField: res.errorField || null,
      errorDomId: domMap[res.errorField] || null,
      errorKind: res.status === 'notApplicable' ? 'date' : 'int',
      reason: res.reason || 'invalid',
      dateCtx
    };
  }

  const activeRs = RULESET_BY_ID[res.snapshot.ruleSetId] || LATEST_RULESET;
  const activeParams = DESCRIPTOR.params[activeRs.paramsRef] || SA_PARAMS;
  const resolvedYear = activeRs.id.includes('2026') ? '2026' : '2027';

  const s = {
    consumptionKwh: Number(rawKwh.trim()),
    billingDays: Number(rawDays.trim()),
    breakerCapacity: rawBreaker,
    tariffYear: resolvedYear,
    shortCycleCause: rawShortCause
  };
  const out = res.snapshot.outputs;
  return {
    ok: true,
    actionsAllowed: true,
    state: s,
    snapshot: res.snapshot,
    dateCtx,
    tariffYear: resolvedYear,
    shortCycleCause: rawShortCause,
    providerCapProtected: Boolean(out.providerCapProtected),
    tier1RateHalalas: Number(activeParams.tier1RateHalalas),
    tier2RateHalalas: Number(activeParams.tier2RateHalalas),
    tier1CapKwh: toNumber(out.tier1CapKwh),
    tier1Kwh: toNumber(out.tier1Kwh),
    tier2Kwh: toNumber(out.tier2Kwh),
    headroomKwh: toNumber(out.headroomKwh),
    inTier2: Boolean(out.inTier2),
    tier1ChargeHalalas: toNumber(out.tier1ChargeHalalas),
    tier2ChargeHalalas: toNumber(out.tier2ChargeHalalas),
    energyChargeHalalas: toNumber(out.energyChargeHalalas),
    monthlyMeterFeeHalalas: toNumber(out.monthlyMeterFeeHalalas),
    meterFeeHalalas: toNumber(out.meterFeeHalalas),
    subtotalExclVatHalalas: toNumber(out.subtotalExclVatHalalas),
    vat15PctHalalas: toNumber(out.vat15PctHalalas),
    totalBillHalalas: toNumber(out.totalBillHalalas),
    dailyAvgHalalas: toNumber(out.dailyAvgHalalas),
    normalized30dBillHalalas: toNumber(out.normalized30dBillHalalas),
    annualProjectedHalalas: toNumber(out.annualProjectedHalalas),
    effectiveRateTenthsHalala: toNumber(out.effectiveRateTenthsHalala),
    plus1000AcImpactWithVatHalalas: toNumber(out.plus1000AcImpactWithVatHalalas),
    energyShareBps: toNumber(out.energyShareBps),
    vatShareBps: toNumber(out.vatShareBps)
  };
}

function computeSecBill(overrides = {}, options = {}) {
  const merged = { ...DEFAULT_STATE, ...(overrides && typeof overrides === 'object' ? overrides : {}) };
  return evaluateRuntimeWithDrafts(merged, {}, options);
}

return Object.freeze({
  LAW_META,
  getRiyadhIsoDate,
  isLawReviewDue,
  BREAKER_TIERS,
  TARIFF_YEARS,
  SHORT_CYCLE_CAUSES,
  MAX_KWH,
  MIN_DAYS,
  MAX_DAYS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  normalizeArabicNumericString,
  parseStrictQuantityInt,
  fmtInt,
  fmtSarHalalas,
  fmtSignedSarHalalas,
  isolateLtr,
  formatMoneyBidi,
  fmtHalalasRateFromTenths,
  fmtPctFromBps,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeSecBill
});
})();

if (typeof module !== 'undefined') {
  module.exports = SaElectricityCalc;
}
