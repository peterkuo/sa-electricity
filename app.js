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

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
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
        pill.textContent = t.statusZeroKwh;
      } else if (res.inTier2) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusTier2Over;
      } else if (res.headroomKwh <= 1000) {
        pill.dataset.status = 'warn';
        pill.textContent = t.statusTier1Near;
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusTier1Safe;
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
      el('preVatSub').textContent = t.kpiPreVatSubFmt
        .replaceAll('{energy}', energyStr)
        .replaceAll('{meter}', meterStr);

      el('effRateOut').textContent = res.state.consumptionKwh === 0
        ? t.kpiEffRateZero
        : t.kpiEffRateFmt.replaceAll('{rate}', isolateLtr(fmtHalalasRateFromTenths(res.effectiveRateTenthsHalala), lang));
      el('effRateSub').textContent = t.kpiEffRateSubFmt;

      const baseProRata = t.proRataHintFmt
        .replaceAll('{days}', daysStr)
        .replaceAll('{cap}', capStr)
        .replaceAll('{monthly}', monthlyMeterStr);
      el('proRataHintOut').textContent = res.state.billingDays < 30
        ? `${baseProRata} · ${t.shortCycleSeraNote}`
        : baseProRata;

      if (res.state.consumptionKwh === 0) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightZeroFmt
          .replaceAll('{meter}', meterStr)
          .replaceAll('{vat}', vatStr)
          .replaceAll('{total}', totalStr)
          .replaceAll('{cap}', capStr);
      } else if (res.inTier2) {
        banner.dataset.tone = 'negative';
        banner.textContent = t.insightTier2Fmt
          .replaceAll('{cap}', capStr)
          .replaceAll('{over}', isolateLtr(fmtInt(res.tier2Kwh), lang))
          .replaceAll('{acImpact}', acImpactStr);
      } else {
        banner.dataset.tone = res.headroomKwh <= 1000 ? 'warn' : 'ok';
        banner.textContent = t.insightTier1Fmt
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

      const summary = t.summaryTemplate
        .replaceAll('{days}', String(state.billingDays))
        .replaceAll('{total}', fmtSarHalalas(res.totalBillHalalas))
        .replaceAll('{annual}', fmtSarHalalas(res.annualProjectedHalalas))
        .replaceAll('{kwh}', fmtInt(state.consumptionKwh))
        .replaceAll('{cap}', fmtInt(res.tier1CapKwh))
        .replaceAll('{t1Kwh}', fmtInt(res.tier1Kwh))
        .replaceAll('{t1Cost}', fmtSarHalalas(res.tier1ChargeHalalas))
        .replaceAll('{t2Kwh}', fmtInt(res.tier2Kwh))
        .replaceAll('{t2Cost}', fmtSarHalalas(res.tier2ChargeHalalas))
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
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.consumptionKwhLabel }, { kind: 'validated-number', minor: BigInt(state.consumptionKwh), digits: 0 }, { kind: 'text', value: 'kWh' }],
        [{ kind: 'text', value: t.billingDaysLabel }, { kind: 'validated-number', minor: BigInt(state.billingDays), digits: 0 }, { kind: 'text', value: 'days' }],
        [{ kind: 'text', value: t.csvTier1Cap }, { kind: 'validated-number', minor: BigInt(res.tier1CapKwh), digits: 0 }, { kind: 'text', value: 'kWh' }],
        [{ kind: 'text', value: t.csvTier1Charge }, { kind: 'validated-number', minor: BigInt(res.tier1ChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvTier2Charge }, { kind: 'validated-number', minor: BigInt(res.tier2ChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvEnergyTotal }, { kind: 'validated-number', minor: BigInt(res.energyChargeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
        [{ kind: 'text', value: t.csvMeterFee }, { kind: 'validated-number', minor: BigInt(res.meterFeeHalalas), digits: 2 }, { kind: 'text', value: 'SAR' }],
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
      workbench.applyExternalState(
        { ...preset },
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
