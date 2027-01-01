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
    "officialUrl": "https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Riyadh",
    "sources": [
      "Official Gazette (Umm Al-Qura) — SERA Board Decision No. 5/71/2026, item 2 (https://www.uqn.gov.sa/decisions-and-regulations/authorities/4002696, published 25 Dec 2026, effective 1 Jan 2027).",
      "Official Gazette (Umm Al-Qura) — Amended Electricity Service Guide (https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698, items 18–20 & 38–40): Annex 1 Tables 1–2 residential 21/33 halalas/kWh & Fixed Monthly Tariff SAR 70/80/90/100 (lower-bound inclusive at 20/100/200/300 A); item 19 amending §36-2-2 B; §36-2-4 non-30-day Fixed Tariff D/30 proration; item 40 deleting Annex 4 Table 3 of the amended draft.",
      "Saudi Electricity Company (SEC) — Official Arabic Consumption Tariff FAQ (https://www.se.com.sa/ar-SA/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT2/FAQs): cross-year split by consumption date (not invoice date), transition bills listing both legacy meter fee and new fixed tariff, non-30-day billing, and VAT-exclusive posted rates.",
      "SERA Electricity Service Guide (pre-2027 edition, https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx#page=46): §36-2-2 A–C (p. 46: provider-caused <30d full 6,000 kWh Tier 1 protection vs. non-provider 200 * D proration), Appendix 2 Table 1 (2026 energy 18/30 halalas), and Appendix 5 Table 3 (p. 79: 2026 legacy meter fees SAR 10/15/21/22/25/30 where 400A = SAR 25 and >400A = SAR 30).",
      "Zakat, Tax and Customs Authority (ZATCA, https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx): 15% standard Value Added Tax (VAT) applied to the combined pre-VAT subtotal."
    ],
    "exclusions": [
      "Scoped strictly to single-year full residential billing cycles (25–35 days wholly within 2027-01-01..2027-12-31 OR wholly within 2026-01-01..2026-12-31) for one Saudi residential meter (>=20A). Cross-year transition bills spanning 2026-12-31 and 2027-01-01 are OUT OF SCOPE (per SEC CT2/FAQs, SEC splits by consumption date and transition bills may list both legacy meter fees and the new fixed tariff; toggling years in this 25–35d tool cannot verify split transition bills). Dates outside 2026-01-01..2027-12-31 (including <2026-01-01 and >=2028-01-01) return notApplicable per R274. Also excludes Commercial, Private Educational/Medical, Governmental, Industrial, Agricultural, and Charitable tariffs, Citizen Account / Social Security direct support credits, breakers <20A, and connection/reconnection fees."
    ],
    "assumptions": [
      "All monetary values are computed in exact integer Saudi Halalas (1 SAR = 100 Halalas, BigInt) with HALF_UP rounding. Tier 1 cap branches explicitly when billingDays < 30 via shortCycleCause: 'provider' retains full 6,000 kWh (SERA §36-2-2 A) while 'nonProvider' prorates to 200 * D kWh (§36-2-2 B/C); for 30–35 days Tier 1 cap is 200 * D kWh. 2027 Fixed Monthly Tariff prorates by D / 30 with HALF_UP rounding per §36-2-4 (Umm Al-Qura 4002698); 2026 historical meter fee uses D / 30 proportional estimation. 15% ZATCA VAT is rounded HALF_UP on the combined pre-VAT subtotal. The +1,000 kWh Summer AC impact is the exact counterfactual difference totalBill(kwh + 1000) - totalBill(kwh)."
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
    },
    {
      "id": "shortCycleCause",
      "type": "enum",
      "options": [
        "nonProvider",
        "provider"
      ],
      "default": "nonProvider",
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
      "fullTier1CapKwh": "6000",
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
      "fullTier1CapKwh": "6000",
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
      "id": "isShortCycle",
      "op": "logic.lt",
      "args": [
        "$n.checkedDays",
        "$p.standardDays"
      ]
    },
    {
      "id": "isProviderShortCause",
      "op": "logic.eq",
      "args": [
        "$in.shortCycleCause",
        {
          "literal": "provider"
        }
      ]
    },
    {
      "id": "applyProviderFullCap",
      "op": "logic.and",
      "args": [
        "$n.isShortCycle",
        "$n.isProviderShortCause"
      ]
    },
    {
      "id": "proRataTier1CapKwh",
      "op": "math.mul",
      "args": [
        "$n.checkedDays",
        "$p.tier1DailyKwh"
      ]
    },
    {
      "id": "tier1CapKwh",
      "op": "logic.if",
      "args": [
        "$n.applyProviderFullCap",
        "$p.fullTier1CapKwh",
        "$n.proRataTier1CapKwh"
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
      "id": "providerCapProtected",
      "ref": "$n.applyProviderFullCap",
      "type": "boolean"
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
      "SA-SEC-2027-08-ZERO-KWH-VACANT-30D-100A",
      "SA-SEC-2027-09-SHORT-28D-5800KWH-PROVIDER-CAP"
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
