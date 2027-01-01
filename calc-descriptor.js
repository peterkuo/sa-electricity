'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sa-electricity",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SA",
    "jurisdiction": "SA-National",
    "taxYear": 2027,
    "effectiveFrom": "2027-01-01",
    "effectiveTo": "2027-12-31",
    "reviewDue": "2028-01-01",
    "authority": "Saudi Electricity Company (SEC / Saudi Energy) · Saudi Electricity Regulatory Authority (SERA) · ZATCA",
    "officialUrl": "https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Riyadh",
    "sources": [
      "Official Gazette (Umm Al-Qura) — SERA Board Decision No. 5/71/2026 (https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698, published 25 Dec 2026, effective 1 Jan 2027): Amendments to the Electricity Service Guide introducing the monthly Fixed Tariff (replacing legacy meter reading/maintenance fees) prorated by billing days and updated 2027 residential consumption tariff.",
      "Saudi Electricity Company (SEC / Saudi Energy) Official Residential Tariff (https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1 & https://www.se.com.sa/ar-SA/News/CorporateNews/CorporateNews55/, effective 2027-01-01): 2-tier progressive residential tariff for a 30-day cycle — Tier 1 (1–6,000 kWh/30d, 200 kWh/day): 21 Halalas/kWh (SAR 0.21/kWh); Tier 2 (>6,000 kWh/30d): 33 Halalas/kWh (SAR 0.33/kWh); Fixed Monthly Tariff by main breaker capacity before 15% VAT: 20–<100A: SAR 70/mo; 100–<200A: SAR 80/mo; 200–<300A: SAR 90/mo; ≥300A (300–<400A, 400A, >400A): SAR 100/mo.",
      "Saudi Electricity Regulatory Authority (SERA) Electricity Service Guide (https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx, §36-2-2 pro-rata billing cycle formula & provider-caused short-cycle <30d full 6,000 kWh Tier 1 protection; historical 2026 Appendix 2 Table 1 energy 18/30 halalas & Appendix 5 Table 3 legacy meter fee SAR 10/15/21/22/25/30 retained in sa-sec-res-2026).",
      "Zakat, Tax and Customs Authority (ZATCA, https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx): 15% standard Value Added Tax (VAT) applied to the combined pre-VAT subtotal of residential electricity consumption charges and fixed/meter tariff."
    ],
    "exclusions": [
      "Models 2027 (active from 2027-01-01) and 2026 (historical) SEC Residential Consumption Tariffs for standard and customer-initiated billing cycles (2 progressive tiers with 30-day pro-rata scaling 200 * D kWh, breaker-based Fixed Monthly Tariff / legacy meter fee prorated D/30, and 15% ZATCA VAT). Under SERA Electricity Service Guide §36-2-2, a billing cycle shorter than 30 days caused by the service provider retains the full 6,000 kWh Tier 1 slab rather than pro-rating down (a dynamic UI warning is shown whenever billingDays < 30). For cross-year bills spanning 2026-12-31 and 2027-01-01, SEC splits consumption by date (no retroactive repricing). Excludes Commercial, Private Educational/Medical, Governmental, Industrial, Agricultural, and Charitable tariffs, Citizen Account / Social Security direct support credits, breakers <20A, and connection/reconnection fees."
    ],
    "assumptions": [
      "All monetary values are computed in exact integer Saudi Halalas (1 SAR = 100 Halalas, BigInt) with HALF_UP rounding. Tier 1 pro-rata threshold is exact integer 200 * billingDays kWh (6,000 * D / 30) for standard/customer-initiated cycles. Monthly Fixed Tariff (2027) / legacy meter fee (2026) is prorated by D / 30 with HALF_UP rounding, and 15% ZATCA VAT is rounded HALF_UP on the combined pre-VAT subtotal. The +1,000 kWh Summer AC impact is computed as the exact counterfactual difference between two full VAT-inclusive bills (totalBill(kwh + 1000) - totalBill(kwh))."
    ]
  },
  "ruleSets": [
    {
      "id": "sa-sec-res-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sa2026"
    },
    {
      "id": "sa-sec-res-2027",
      "from": "2027-01-01",
      "toExclusive": "2028-01-01",
      "paramsRef": "sa2027"
    }
  ],
  "format": {
    "currency": "SAR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "consumptionKwh",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "4200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "billingDays",
      "type": "integer",
      "min": "25",
      "max": "35",
      "default": "30",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "breakerCapacity",
      "type": "enum",
      "options": [
        "lt100",
        "a100",
        "a200",
        "a300",
        "a400",
        "gt400"
      ],
      "default": "a100",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "apt-winter",
      "kind": "synthetic",
      "values": {
        "consumptionKwh": "1800",
        "billingDays": "30",
        "breakerCapacity": "lt100"
      }
    },
    {
      "id": "family-spring",
      "kind": "synthetic",
      "values": {
        "consumptionKwh": "4200",
        "billingDays": "30",
        "breakerCapacity": "a100"
      }
    },
    {
      "id": "summer-ac",
      "kind": "synthetic",
      "values": {
        "consumptionKwh": "6500",
        "billingDays": "30",
        "breakerCapacity": "a200"
      }
    },
    {
      "id": "villa-peak",
      "kind": "synthetic",
      "values": {
        "consumptionKwh": "9500",
        "billingDays": "30",
        "breakerCapacity": "a300"
      }
    }
  ],
  "params": {
    "sa2026": {
      "maxKwh": "50000",
      "minDays": "25",
      "maxDays": "35",
      "standardDays": "30",
      "tier1DailyKwh": "200",
      "tier1RateHalalas": "18",
      "tier2RateHalalas": "30",
      "vatRatePct": "15",
      "vatMultiplierPct": "115",
      "plusAcDeltaKwh": "1000",
      "annualDays": "360",
      "breakerFees": {
        "lt100": {
          "halalas": "1000"
        },
        "a100": {
          "halalas": "1500"
        },
        "a200": {
          "halalas": "2100"
        },
        "a300": {
          "halalas": "2200"
        },
        "a400": {
          "halalas": "2500"
        },
        "gt400": {
          "halalas": "3000"
        }
      }
    },
    "sa2027": {
      "maxKwh": "50000",
      "minDays": "25",
      "maxDays": "35",
      "standardDays": "30",
      "tier1DailyKwh": "200",
      "tier1RateHalalas": "21",
      "tier2RateHalalas": "33",
      "vatRatePct": "15",
      "vatMultiplierPct": "115",
      "plusAcDeltaKwh": "1000",
      "annualDays": "360",
      "breakerFees": {
        "lt100": {
          "halalas": "7000"
        },
        "a100": {
          "halalas": "8000"
        },
        "a200": {
          "halalas": "9000"
        },
        "a300": {
          "halalas": "10000"
        },
        "a400": {
          "halalas": "10000"
        },
        "gt400": {
          "halalas": "10000"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.consumptionKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKwh",
      "errorField": "consumptionKwh"
    },
    {
      "id": "checkedDays",
      "op": "round.clamp",
      "args": [
        "$in.billingDays"
      ],
      "hardMin": "$p.minDays",
      "hardMax": "$p.maxDays",
      "errorField": "billingDays"
    },
    {
      "id": "tier1CapKwh",
      "op": "math.mul",
      "args": [
        "$n.checkedDays",
        "$p.tier1DailyKwh"
      ]
    },
    {
      "id": "tier1Kwh",
      "op": "math.min",
      "args": [
        "$n.checkedKwh",
        "$n.tier1CapKwh"
      ]
    },
    {
      "id": "rawOverCapKwh",
      "op": "math.sub",
      "args": [
        "$n.checkedKwh",
        "$n.tier1CapKwh"
      ]
    },
    {
      "id": "tier2Kwh",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawOverCapKwh"
      ]
    },
    {
      "id": "rawHeadroomKwh",
      "op": "math.sub",
      "args": [
        "$n.tier1CapKwh",
        "$n.checkedKwh"
      ]
    },
    {
      "id": "headroomKwh",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawHeadroomKwh"
      ]
    },
    {
      "id": "inTier2",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        "$n.tier1CapKwh"
      ]
    },
    {
      "id": "tier1ChargeHalalas",
      "op": "math.mul",
      "args": [
        "$n.tier1Kwh",
        "$p.tier1RateHalalas"
      ]
    },
    {
      "id": "tier2ChargeHalalas",
      "op": "math.mul",
      "args": [
        "$n.tier2Kwh",
        "$p.tier2RateHalalas"
      ]
    },
    {
      "id": "energyChargeHalalas",
      "op": "math.add",
      "args": [
        "$n.tier1ChargeHalalas",
        "$n.tier2ChargeHalalas"
      ]
    },
    {
      "id": "monthlyMeterFeeHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.breakerFees",
        "$in.breakerCapacity"
      ],
      "field": "halalas"
    },
    {
      "id": "meterFeeHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyMeterFeeHalalas",
        "$n.checkedDays",
        "$p.standardDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "subtotalExclVatHalalas",
      "op": "math.add",
      "args": [
        "$n.energyChargeHalalas",
        "$n.meterFeeHalalas"
      ]
    },
    {
      "id": "vat15PctHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.subtotalExclVatHalalas",
        "$p.vatRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalBillHalalas",
      "op": "math.add",
      "args": [
        "$n.subtotalExclVatHalalas",
        "$n.vat15PctHalalas"
      ]
    },
    {
      "id": "dailyAvgHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalBillHalalas",
        {
          "int": "1"
        },
        "$n.checkedDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "normalized30dBillHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalBillHalalas",
        "$p.standardDays",
        "$n.checkedDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualProjectedHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalBillHalalas",
        "$p.annualDays",
        "$n.checkedDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasKwh",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeKwhDenom",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.checkedKwh",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffRateTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalBillHalalas",
        {
          "int": "10"
        },
        "$n.safeKwhDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateTenthsHalala",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.rawEffRateTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "plus1000TotalKwh",
      "op": "math.add",
      "args": [
        "$n.checkedKwh",
        "$p.plusAcDeltaKwh"
      ]
    },
    {
      "id": "plus1000Tier1Kwh",
      "op": "math.min",
      "args": [
        "$n.plus1000TotalKwh",
        "$n.tier1CapKwh"
      ]
    },
    {
      "id": "plus1000RawTier2Kwh",
      "op": "math.sub",
      "args": [
        "$n.plus1000TotalKwh",
        "$n.tier1CapKwh"
      ]
    },
    {
      "id": "plus1000Tier2Kwh",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.plus1000RawTier2Kwh"
      ]
    },
    {
      "id": "plus1000Tier1Halalas",
      "op": "math.mul",
      "args": [
        "$n.plus1000Tier1Kwh",
        "$p.tier1RateHalalas"
      ]
    },
    {
      "id": "plus1000Tier2Halalas",
      "op": "math.mul",
      "args": [
        "$n.plus1000Tier2Kwh",
        "$p.tier2RateHalalas"
      ]
    },
    {
      "id": "plus1000EnergyHalalas",
      "op": "math.add",
      "args": [
        "$n.plus1000Tier1Halalas",
        "$n.plus1000Tier2Halalas"
      ]
    },
    {
      "id": "plus1000SubtotalExclVatHalalas",
      "op": "math.add",
      "args": [
        "$n.plus1000EnergyHalalas",
        "$n.meterFeeHalalas"
      ]
    },
    {
      "id": "plus1000Vat15PctHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.plus1000SubtotalExclVatHalalas",
        "$p.vatRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "plus1000TotalBillHalalas",
      "op": "math.add",
      "args": [
        "$n.plus1000SubtotalExclVatHalalas",
        "$n.plus1000Vat15PctHalalas"
      ]
    },
    {
      "id": "plus1000AcImpactWithVatHalalas",
      "op": "math.sub",
      "args": [
        "$n.plus1000TotalBillHalalas",
        "$n.totalBillHalalas"
      ]
    },
    {
      "id": "hasTotal",
      "op": "logic.gt",
      "args": [
        "$n.totalBillHalalas",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeTotalDenom",
      "op": "logic.if",
      "args": [
        "$n.hasTotal",
        "$n.totalBillHalalas",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEnergyShareBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.energyChargeHalalas",
        {
          "int": "10000"
        },
        "$n.safeTotalDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "energyShareBps",
      "op": "logic.if",
      "args": [
        "$n.hasTotal",
        "$n.rawEnergyShareBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawVatShareBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.vat15PctHalalas",
        {
          "int": "10000"
        },
        "$n.safeTotalDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatShareBps",
      "op": "logic.if",
      "args": [
        "$n.hasTotal",
        "$n.rawVatShareBps",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "tier1CapKwh",
      "ref": "$n.tier1CapKwh",
      "type": "integer"
    },
    {
      "id": "tier1Kwh",
      "ref": "$n.tier1Kwh",
      "type": "integer"
    },
    {
      "id": "tier2Kwh",
      "ref": "$n.tier2Kwh",
      "type": "integer"
    },
    {
      "id": "headroomKwh",
      "ref": "$n.headroomKwh",
      "type": "integer"
    },
    {
      "id": "inTier2",
      "ref": "$n.inTier2",
      "type": "boolean"
    },
    {
      "id": "tier1ChargeHalalas",
      "ref": "$n.tier1ChargeHalalas",
      "type": "money"
    },
    {
      "id": "tier2ChargeHalalas",
      "ref": "$n.tier2ChargeHalalas",
      "type": "money"
    },
    {
      "id": "energyChargeHalalas",
      "ref": "$n.energyChargeHalalas",
      "type": "money"
    },
    {
      "id": "monthlyMeterFeeHalalas",
      "ref": "$n.monthlyMeterFeeHalalas",
      "type": "money"
    },
    {
      "id": "meterFeeHalalas",
      "ref": "$n.meterFeeHalalas",
      "type": "money"
    },
    {
      "id": "subtotalExclVatHalalas",
      "ref": "$n.subtotalExclVatHalalas",
      "type": "money"
    },
    {
      "id": "vat15PctHalalas",
      "ref": "$n.vat15PctHalalas",
      "type": "money"
    },
    {
      "id": "totalBillHalalas",
      "ref": "$n.totalBillHalalas",
      "type": "money"
    },
    {
      "id": "dailyAvgHalalas",
      "ref": "$n.dailyAvgHalalas",
      "type": "money"
    },
    {
      "id": "normalized30dBillHalalas",
      "ref": "$n.normalized30dBillHalalas",
      "type": "money"
    },
    {
      "id": "annualProjectedHalalas",
      "ref": "$n.annualProjectedHalalas",
      "type": "money"
    },
    {
      "id": "effectiveRateTenthsHalala",
      "ref": "$n.effectiveRateTenthsHalala",
      "type": "integer"
    },
    {
      "id": "plus1000AcImpactWithVatHalalas",
      "ref": "$n.plus1000AcImpactWithVatHalalas",
      "type": "money"
    },
    {
      "id": "energyShareBps",
      "ref": "$n.energyShareBps",
      "type": "integer"
    },
    {
      "id": "vatShareBps",
      "ref": "$n.vatShareBps",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalBillHalalas",
          "headroomKwh",
          "plus1000AcImpactWithVatHalalas",
          "vat15PctHalalas"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SA-SEC-01-DEFAULT-FAMILY-SPRING-4200KWH-30D-100A",
      "SA-SEC-02-APT-WINTER-1800KWH-30D-LT100A",
      "SA-SEC-03-SUMMER-AC-6500KWH-30D-200A",
      "SA-SEC-04-VILLA-PEAK-9500KWH-30D-300A",
      "SA-SEC-05-BOUNDARY-AT-6000KWH-30D",
      "SA-SEC-06-BOUNDARY-AFTER-6001KWH-30D",
      "SA-SEC-07-STRADDLE-CLIFF-5500KWH-PLUS1000AC",
      "SA-SEC-08-PRORATA-SHORT-28D-5800KWH-LT100A",
      "SA-SEC-09-PRORATA-LONG-33D-6400KWH-100A",
      "SA-SEC-10-PRORATA-MIN-25D-5000KWH",
      "SA-SEC-11-PRORATA-MAX-35D-7001KWH",
      "SA-SEC-12-BREAKER-400A-EXACT-25SAR",
      "SA-SEC-13-BREAKER-GT400A-30SAR",
      "SA-SEC-14-ZERO-KWH-VACANT-HOME-EDGE",
      "SA-SEC-15-HIGH-ESTATE-50000KWH-MAX",
      "SA-SEC-16-PRORATA-31D-200A-HALF-UP-CHECK",
      "SA-SEC-17-COUNTERFACTUAL-AC-5999KWH-EXACT-DIFF",
      "SA-SEC-2027-01-DEFAULT-FAMILY-SPRING-4200KWH-30D-100A",
      "SA-SEC-2027-02-BOUNDARY-AT-6000KWH-30D-100A",
      "SA-SEC-2027-03-BOUNDARY-AFTER-6001KWH-30D-100A",
      "SA-SEC-2027-04-SUMMER-AC-6500KWH-30D-200A",
      "SA-SEC-2027-05-VILLA-PEAK-9500KWH-30D-UNIFIED-300A",
      "SA-SEC-2027-06-PRORATA-SHORT-28D-5800KWH-LT100A",
      "SA-SEC-2027-07-PRORATA-LONG-33D-6400KWH-100A",
      "SA-SEC-2027-08-ZERO-KWH-VACANT-30D-100A"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
