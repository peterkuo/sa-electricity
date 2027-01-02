'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const secCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SaElectricityCalc !== 'undefined' ? SaElectricityCalc : null);

if (!secCalcMod) {
  throw new Error('SaElectricityCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
  isLawReviewDue,
  BREAKER_TIERS,
  TARIFF_YEARS,
  SHORT_CYCLE_CAUSES,
  MAX_KWH,
  MIN_DAYS,
  MAX_DAYS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  fmtInt,
  fmtSarHalalas,
  isolateLtr,
  formatMoneyBidi,
  fmtHalalasRateFromTenths,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = secCalcMod;

// R266 guardrail: complete list of derived DOM outputs retracted to '—' whenever any input is invalid.
const DERIVED_OUTPUT_IDS = Object.freeze([
  'totalBillOut',
  'cycleSuffixOut',
  'annualProjectedOut',
  'barTier1Val',
  'barTier2Val',
  'barMeterVal',
  'barVatVal',
  'headroomOut',
  'headroomSub',
  'acImpactOut',
  'acImpactSub',
  'preVatOut',
  'preVatSub',
  'effRateOut',
  'effRateSub',
  'proRataHintOut',
  'traceRuleVal'
]);

const BREAKER_TEXT_KEYS = Object.freeze({
  lt100: { '2027': 'breakerLt100Btn', '2026': 'breakerLt100Btn2026' },
  a100: { '2027': 'breakerA100Btn', '2026': 'breakerA100Btn2026' },
  a200: { '2027': 'breakerA200Btn', '2026': 'breakerA200Btn2026' },
  a300: { '2027': 'breakerA300Btn', '2026': 'breakerA300Btn2026' },
  a400: { '2027': 'breakerA400Btn', '2026': 'breakerA400Btn2026' },
  gt400: { '2027': 'breakerGt400Btn', '2026': 'breakerGt400Btn2026' }
});

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    consumptionKwh: {
      type: 'int',
      min: 0,
      max: MAX_KWH,
      default: DEFAULT_STATE.consumptionKwh,
      v2String: true
    },
    billingDays: {
      type: 'int',
      min: MIN_DAYS,
      max: MAX_DAYS,
      default: DEFAULT_STATE.billingDays,
      v2String: true
    },
    breakerCapacity: {
      type: 'enum',
      options: [...BREAKER_TIERS],
      default: DEFAULT_STATE.breakerCapacity
    },
    tariffYear: {
      type: 'enum',
      options: [...TARIFF_YEARS],
      default: DEFAULT_STATE.tariffYear
    },
    shortCycleCause: {
      type: 'enum',
      options: [...SHORT_CYCLE_CAUSES],
      default: DEFAULT_STATE.shortCycleCause
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['aptWinter', 'presetAptWinterBtn'],
    ['familySpring', 'presetFamilySpringBtn'],
    ['summerAc', 'presetSummerAcBtn'],
    ['villaPeak', 'presetVillaPeakBtn']
  ];

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'sa-electricity',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'consumptionKwhInput',
        field: 'consumptionKwh',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'kwhDown',
        stepUpId: 'kwhUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_KWH
      },
      {
        id: 'billingDaysInput',
        field: 'billingDays',
        parse: raw => parseStrictQuantityInt(raw, { min: MIN_DAYS, max: MAX_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'daysDown',
        stepUpId: 'daysUp',
        stepDelta: 1,
        stepMin: MIN_DAYS,
        stepMax: MAX_DAYS
      }
    ],
    segmented: [
      {
        selector: '[data-breaker-capacity]',
        datasetKey: 'breakerCapacity',
        field: 'breakerCapacity'
      },
      {
        selector: '[data-tariff-year]',
        datasetKey: 'tariffYear',
        field: 'tariffYear'
      },
      {
        selector: '[data-short-cycle-cause]',
        datasetKey: 'shortCycleCause',
        field: 'shortCycleCause'
      }
    ],
    toggles: [],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

      const langToggleBtn = el('langToggleBtn');
      if (langToggleBtn) {
        langToggleBtn.textContent = t.langSwitchLabel;
        langToggleBtn.setAttribute('aria-label', t.langSwitchAria);
      }

      const activeYear = state.tariffYear === '2026' ? '2026' : '2027';
      const is2026 = activeYear === '2026';

      // Sync dynamic tariff-year labels on breaker buttons & section heading
      const breakerLabelNode = el('breakerLabelOut');
      if (breakerLabelNode) {
        breakerLabelNode.textContent = is2026 ? t.breakerLabel2026 : t.breakerLabel;
      }
      for (const btn of document.querySelectorAll('[data-breaker-capacity]')) {
        const capKey = btn.dataset.breakerCapacity;
        const msgKey = BREAKER_TEXT_KEYS[capKey]?.[activeYear];
        if (msgKey && t[msgKey]) btn.textContent = t[msgKey];
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const shortCycleBox = el('shortCycleCauseBox');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        if (shortCycleBox) shortCycleBox.hidden = !(Number(state.billingDays) < 30);
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barTier1Fill').style.width = '0%';
        el('barTier2Fill').style.width = '0%';
        el('barMeterFill').style.width = '0%';
        el('barVatFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const r1Str = isolateLtr(String(res.tier1RateHalalas), lang);
      const r2Str = isolateLtr(String(res.tier2RateHalalas), lang);

      const barTier1Label = el('barTier1Label');
      const barTier2Label = el('barTier2Label');
      const barMeterLabel = el('barMeterLabel');
      const kpiHeadroomLabel = el('kpiHeadroomLabel');
      if (barTier1Label) barTier1Label.textContent = t.barTier1LabelFmt.replaceAll('{r1}', r1Str);
      if (barTier2Label) barTier2Label.textContent = t.barTier2LabelFmt.replaceAll('{r2}', r2Str);
      if (barMeterLabel) barMeterLabel.textContent = is2026 ? t.barMeterLabel2026 : t.barMeterLabel;
      if (kpiHeadroomLabel) kpiHeadroomLabel.textContent = t.kpiHeadroomLabelFmt.replaceAll('{r2}', r2Str);

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const daysStr = isolateLtr(String(res.state.billingDays), lang);
      const capStr = isolateLtr(fmtInt(res.tier1CapKwh), lang);
      const totalStr = formatMoneyBidi(res.totalBillHalalas, lang);
      const annualStr = formatMoneyBidi(res.annualProjectedHalalas, lang);
      const dailyStr = formatMoneyBidi(res.dailyAvgHalalas, lang);
      const energyStr = formatMoneyBidi(res.energyChargeHalalas, lang);
      const meterStr = formatMoneyBidi(res.meterFeeHalalas, lang);
      const monthlyMeterStr = formatMoneyBidi(res.monthlyMeterFeeHalalas, lang);
      const vatStr = formatMoneyBidi(res.vat15PctHalalas, lang);
      const acImpactStr = formatMoneyBidi(res.plus1000AcImpactWithVatHalalas, lang, { signed: true });

      el('totalBillOut').textContent = fmtSarHalalas(res.totalBillHalalas);
      el('cycleSuffixOut').textContent = t.perCycleFmt.replaceAll('{days}', daysStr);
      el('annualProjectedOut').textContent = t.annualProjectedFmt
        .replaceAll('{annual}', annualStr)
        .replaceAll('{daily}', dailyStr);

      if (res.state.consumptionKwh === 0) {
        pill.dataset.status = 'ok';
        pill.textContent = is2026 ? t.statusZeroKwh2026 : t.statusZeroKwh2027;
      } else if (res.inTier2) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusTier2OverFmt.replaceAll('{r2}', r2Str);
      } else if (res.headroomKwh <= 1000) {
        pill.dataset.status = 'warn';
        pill.textContent = t.statusTier1NearFmt.replaceAll('{r1}', r1Str);
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusTier1SafeFmt.replaceAll('{r1}', r1Str);
      }

      const maxComp = Math.max(
        res.tier1ChargeHalalas,
        res.tier2ChargeHalalas,
        res.meterFeeHalalas,
        res.vat15PctHalalas,
        100
      );
      const pctWidth = val => (val > 0 ? Math.min(100, Math.max(4, (val / maxComp) * 100)) : 0);

      el('barTier1Fill').style.width = `${pctWidth(res.tier1ChargeHalalas).toFixed(1)}%`;
      el('barTier2Fill').style.width = `${pctWidth(res.tier2ChargeHalalas).toFixed(1)}%`;
      el('barMeterFill').style.width = `${pctWidth(res.meterFeeHalalas).toFixed(1)}%`;
      el('barVatFill').style.width = `${pctWidth(res.vat15PctHalalas).toFixed(1)}%`;

      el('barTier1Val').textContent = fmtSarHalalas(res.tier1ChargeHalalas);
      el('barTier2Val').textContent = fmtSarHalalas(res.tier2ChargeHalalas);
      el('barMeterVal').textContent = fmtSarHalalas(res.meterFeeHalalas);
      el('barVatVal').textContent = fmtSarHalalas(res.vat15PctHalalas);

      if (res.inTier2) {
        el('headroomOut').textContent = t.kpiHeadroomOverFmt.replaceAll('{kwh}', isolateLtr(fmtInt(res.tier2Kwh), lang));
      } else {
        el('headroomOut').textContent = t.kpiHeadroomRemainFmt.replaceAll('{kwh}', isolateLtr(fmtInt(res.headroomKwh), lang));
      }
      el('headroomSub').textContent = t.kpiHeadroomSubFmt
        .replaceAll('{days}', daysStr)
        .replaceAll('{cap}', capStr);

      el('acImpactOut').textContent = formatMoneyBidi(res.plus1000AcImpactWithVatHalalas, 'en', { signed: true });
      el('acImpactSub').textContent = t.kpiAcImpactSubFmt;

      el('preVatOut').textContent = `${fmtSarHalalas(res.subtotalExclVatHalalas)} + ${fmtSarHalalas(res.vat15PctHalalas)}`;
      el('preVatSub').textContent = (is2026 ? t.kpiPreVatSubFmt2026 : t.kpiPreVatSubFmt2027)
        .replaceAll('{energy}', energyStr)
        .replaceAll('{meter}', meterStr);

      el('effRateOut').textContent = res.state.consumptionKwh === 0
        ? t.kpiEffRateZero
        : t.kpiEffRateFmt.replaceAll('{rate}', isolateLtr(fmtHalalasRateFromTenths(res.effectiveRateTenthsHalala), lang));
      el('effRateSub').textContent = is2026 ? t.kpiEffRateSubFmt2026 : t.kpiEffRateSubFmt;

      if (shortCycleBox) {
        shortCycleBox.hidden = !(res.state.billingDays < 30);
      }
      let proRataTemplate;
      if (res.state.billingDays < 30 && res.providerCapProtected) {
        proRataTemplate = is2026 ? t.proRataHintProviderFmt2026 : t.proRataHintProviderFmt2027;
      } else if (res.state.billingDays < 30) {
        proRataTemplate = is2026 ? t.proRataHintNonProviderFmt2026 : t.proRataHintNonProviderFmt2027;
      } else {
        proRataTemplate = is2026 ? t.proRataHintFmt2026 : t.proRataHintFmt2027;
      }
      el('proRataHintOut').textContent = proRataTemplate
        .replaceAll('{days}', daysStr)
        .replaceAll('{cap}', capStr)
        .replaceAll('{monthly}', monthlyMeterStr);

      if (res.state.consumptionKwh === 0) {
        banner.dataset.tone = 'ok';
        banner.textContent = (is2026 ? t.insightZeroFmt2026 : t.insightZeroFmt2027)
          .replaceAll('{meter}', meterStr)
          .replaceAll('{vat}', vatStr)
          .replaceAll('{total}', totalStr)
          .replaceAll('{cap}', capStr);
      } else if (res.inTier2) {
        banner.dataset.tone = 'negative';
        banner.textContent = t.insightTier2Fmt
          .replaceAll('{cap}', capStr)
          .replaceAll('{over}', isolateLtr(fmtInt(res.tier2Kwh), lang))
          .replaceAll('{r1}', r1Str)
          .replaceAll('{r2}', r2Str)
          .replaceAll('{acImpact}', acImpactStr);
      } else {
        banner.dataset.tone = res.headroomKwh <= 1000 ? 'warn' : 'ok';
        banner.textContent = t.insightTier1Fmt
          .replaceAll('{r1}', r1Str)
          .replaceAll('{headroom}', isolateLtr(fmtInt(res.headroomKwh), lang))
          .replaceAll('{cap}', capStr)
          .replaceAll('{days}', daysStr)
          .replaceAll('{acImpact}', acImpactStr);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: never leak kWh or SAR figures unless explicitly opted in!
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const is2026 = res.tariffYear === '2026';
      const summary = t.summaryTemplate
        .replaceAll('{yr}', res.tariffYear)
        .replaceAll('{days}', String(state.billingDays))
        .replaceAll('{total}', fmtSarHalalas(res.totalBillHalalas))
        .replaceAll('{annual}', fmtSarHalalas(res.annualProjectedHalalas))
        .replaceAll('{kwh}', fmtInt(state.consumptionKwh))
        .replaceAll('{cap}', fmtInt(res.tier1CapKwh))
        .replaceAll('{r1}', String(res.tier1RateHalalas))
        .replaceAll('{r2}', String(res.tier2RateHalalas))
        .replaceAll('{t1Kwh}', fmtInt(res.tier1Kwh))
        .replaceAll('{t1Cost}', fmtSarHalalas(res.tier1ChargeHalalas))
        .replaceAll('{t2Kwh}', fmtInt(res.tier2Kwh))
        .replaceAll('{t2Cost}', fmtSarHalalas(res.tier2ChargeHalalas))
        .replaceAll('{feeName}', is2026 ? t.feeName2026 : t.feeName2027)
        .replaceAll('{meter}', fmtSarHalalas(res.meterFeeHalalas))
        .replaceAll('{vat}', fmtSarHalalas(res.vat15PctHalalas))
        .replaceAll('{acImpact}', fmtSarHalalas(res.plus1000AcImpactWithVatHalalas));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const is2026 = res.tariffYear === '2026';
      const shortCauseText = state.billingDays < 30
        ? (res.providerCapProtected ? t.shortCycleCauseProvider : t.shortCycleCauseNonProvider)
        : t.shortCycleCauseStandard;
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvTariffYear }, { kind: 'text', value: res.tariffYear }, { kind: 'text', value: 'SEC' }],
        [{ kind: 'text', value: t.consumptionKwhLabel }, { kind: 'validated-number', minor: BigInt(state.consumptionKwh), digits: 0 }, { kind: 'text', value: 'kWh' }],
        [{ kind: 'text', value: t.billingDaysLabel }, { kind: 'validated-number', minor: BigInt(state.billingDays), digits: 0 }, { kind: 'text', value: 'days' }],
        [{ kind: 'text', value: t.csvShortCycleCause }, { kind: 'text', value: shortCauseText }, { kind: 'text', value: 'SERA §36-2-2' }],
        [{ kind: 'text', value: t.csvTier1Cap }, { kind: 'validated-number', minor: BigInt(res.tier1CapKwh), digits: 0 }, { kind: 'text', value: 'kWh' }],
        [{ kind: 'text', value: t.csvTier1ChargeFmt.replaceAll('{r1}', String(res.tier1RateHalalas)) }, { kind: 'validated-number', minor: BigInt(res.tier1ChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvTier2ChargeFmt.replaceAll('{r2}', String(res.tier2RateHalalas)) }, { kind: 'validated-number', minor: BigInt(res.tier2ChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvEnergyTotal }, { kind: 'validated-number', minor: BigInt(res.energyChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: is2026 ? t.csvMeterFee2026 : t.csvMeterFee2027 }, { kind: 'validated-number', minor: BigInt(res.meterFeeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvPreVat }, { kind: 'validated-number', minor: BigInt(res.subtotalExclVatHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvVat15 }, { kind: 'validated-number', minor: BigInt(res.vat15PctHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvTotalBill }, { kind: 'validated-number', minor: BigInt(res.totalBillHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvDailyAvg }, { kind: 'validated-number', minor: BigInt(res.dailyAvgHalalas), digits: 2 }, { kind: 'text', value: 'SAR/day' }],
        [{ kind: 'text', value: t.csvAnnualProj }, { kind: 'validated-number', minor: BigInt(res.annualProjectedHalalas), digits: 2 }, { kind: 'text', value: 'SAR/year' }],
        [{ kind: 'text', value: t.csvAcImpact }, { kind: 'validated-number', minor: BigInt(res.plus1000AcImpactWithVatHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }]
      ];
    }
  });

  const langToggleBtn = el('langToggleBtn');
  const langSelect = el('language');
  if (langToggleBtn && langSelect) {
    langToggleBtn.onclick = () => {
      const nextLang = workbench.getLang() === 'ar' ? 'en' : 'ar';
      langSelect.value = nextLang;
      if (typeof langSelect.onchange === 'function') {
        langSelect.onchange();
      }
    };
  }

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      const curState = workbench.getState ? workbench.getState() : DEFAULT_STATE;
      workbench.applyExternalState(
        { ...preset, tariffYear: curState.tariffYear || DEFAULT_STATE.tariffYear, shortCycleCause: DEFAULT_STATE.shortCycleCause },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = { ...secCalcMod, DERIVED_OUTPUT_IDS };
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
