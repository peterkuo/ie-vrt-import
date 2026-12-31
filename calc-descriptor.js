'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-vrt-import",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "IE-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Irish Revenue Commissioners",
    "officialUrl": "https://www.revenue.ie/en/vrt/index.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Finance Act 1992 Sec. 132 & Budget 2026 — Category A VRT CO2 Bands (7%-41%) and minimum VRT floors (https://www.revenue.ie/en/vrt/calculating-vrt/calculating-vrt.aspx)",
      "NOx Emissions Charge — EUR 5 / EUR 15 / EUR 25 per mg/km tiers and EUR 600 petrol / EUR 4,850 diesel caps (https://www.revenue.ie/en/vrt/calculating-vrt/calculating-nox-charge.aspx)",
      "Electric Vehicle VRT Relief — EUR 5,000 max up to EUR 40,000 OMSP tapering to EUR 0 at EUR 50,000 (https://www.revenue.ie/en/vrt/reliefs-and-exemptions/electric-and-hybrid-vehicles.aspx)"
    ],
    "exclusions": [
      "Revenue determines official Irish OMSP at NCTS inspection; excludes registration plate fees and local transport costs"
    ],
    "assumptions": [
      "Category A private passenger vehicle; monetary outputs rounded HALF_UP to EUR cents using exact BigInt arithmetic"
    ]
  },
  "ruleSets": [
    {
      "id": "ie-vrt-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ie2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "origin",
      "type": "enum",
      "options": [
        "gb",
        "ni",
        "eu"
      ],
      "default": "gb",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fuel",
      "type": "enum",
      "options": [
        "petrol",
        "diesel",
        "bev"
      ],
      "default": "diesel",
      "privacy": "public",
      "required": true
    },
    {
      "id": "currency",
      "type": "enum",
      "options": [
        "GBP",
        "EUR"
      ],
      "default": "GBP",
      "privacy": "public",
      "required": true
    },
    {
      "id": "omsp",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "24000",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "price",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "15500",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "shipping",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "450",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "public",
      "required": false
    },
    {
      "id": "eurPerGbp",
      "type": "decimal",
      "scale": 3,
      "min": "500",
      "max": "3000",
      "default": "1.20",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "co2",
      "type": "integer",
      "min": "0",
      "max": "1000",
      "default": "138",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "nox",
      "type": "integer",
      "min": "0",
      "max": "2000",
      "default": "55",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "arrivalDate",
      "type": "date",
      "privacy": "public",
      "required": false
    },
    {
      "id": "isNewVehicle",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "preferentialOrigin",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "noxMissing",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "applyBevRelief",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "gbDiesel",
      "kind": "synthetic",
      "values": {
        "origin": "gb",
        "fuel": "diesel",
        "omsp": "24000",
        "price": "15500",
        "currency": "GBP",
        "co2": "138",
        "nox": "55",
        "shipping": "450",
        "eurPerGbp": "1.20",
        "isNewVehicle": false,
        "preferentialOrigin": false,
        "noxMissing": false,
        "applyBevRelief": true
      }
    },
    {
      "id": "niHybrid",
      "kind": "synthetic",
      "values": {
        "origin": "ni",
        "fuel": "petrol",
        "omsp": "26500",
        "price": "18200",
        "currency": "GBP",
        "co2": "104",
        "nox": "22",
        "shipping": "200",
        "eurPerGbp": "1.20",
        "isNewVehicle": false,
        "preferentialOrigin": false,
        "noxMissing": false,
        "applyBevRelief": true
      }
    },
    {
      "id": "gbEv",
      "kind": "synthetic",
      "values": {
        "origin": "gb",
        "fuel": "bev",
        "omsp": "32000",
        "price": "19800",
        "currency": "GBP",
        "co2": "0",
        "nox": "0",
        "shipping": "450",
        "eurPerGbp": "1.20",
        "isNewVehicle": false,
        "preferentialOrigin": false,
        "noxMissing": false,
        "applyBevRelief": true
      }
    },
    {
      "id": "euPetrol",
      "kind": "synthetic",
      "values": {
        "origin": "eu",
        "fuel": "petrol",
        "omsp": "22000",
        "price": "16500",
        "currency": "EUR",
        "co2": "124",
        "nox": "34",
        "shipping": "900",
        "eurPerGbp": "1.20",
        "isNewVehicle": false,
        "preferentialOrigin": false,
        "noxMissing": false,
        "applyBevRelief": true
      }
    }
  ],
  "params": {
    "ie2026": {
      "co2Bands": [
        {
          "min": "0",
          "max": "50",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "1",
          "label": "0–50 g/km",
          "rateBps": "700",
          "minCents": "14000"
        },
        {
          "min": "51",
          "max": "80",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "2",
          "label": "51–80 g/km",
          "rateBps": "900",
          "minCents": "18000"
        },
        {
          "min": "81",
          "max": "85",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "3",
          "label": "81–85 g/km",
          "rateBps": "975",
          "minCents": "19500"
        },
        {
          "min": "86",
          "max": "90",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "4",
          "label": "86–90 g/km",
          "rateBps": "1050",
          "minCents": "21000"
        },
        {
          "min": "91",
          "max": "95",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "5",
          "label": "91–95 g/km",
          "rateBps": "1125",
          "minCents": "22500"
        },
        {
          "min": "96",
          "max": "100",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "6",
          "label": "96–100 g/km",
          "rateBps": "1200",
          "minCents": "24000"
        },
        {
          "min": "101",
          "max": "105",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "7",
          "label": "101–105 g/km",
          "rateBps": "1275",
          "minCents": "25500"
        },
        {
          "min": "106",
          "max": "110",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "8",
          "label": "106–110 g/km",
          "rateBps": "1350",
          "minCents": "27000"
        },
        {
          "min": "111",
          "max": "115",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "9",
          "label": "111–115 g/km",
          "rateBps": "1525",
          "minCents": "30500"
        },
        {
          "min": "116",
          "max": "120",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "10",
          "label": "116–120 g/km",
          "rateBps": "1600",
          "minCents": "32000"
        },
        {
          "min": "121",
          "max": "125",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "11",
          "label": "121–125 g/km",
          "rateBps": "1675",
          "minCents": "33500"
        },
        {
          "min": "126",
          "max": "130",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "12",
          "label": "126–130 g/km",
          "rateBps": "1750",
          "minCents": "35000"
        },
        {
          "min": "131",
          "max": "135",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "13",
          "label": "131–135 g/km",
          "rateBps": "1925",
          "minCents": "38500"
        },
        {
          "min": "136",
          "max": "140",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "14",
          "label": "136–140 g/km",
          "rateBps": "2000",
          "minCents": "40000"
        },
        {
          "min": "141",
          "max": "145",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "15",
          "label": "141–145 g/km",
          "rateBps": "2150",
          "minCents": "43000"
        },
        {
          "min": "146",
          "max": "150",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "16",
          "label": "146–150 g/km",
          "rateBps": "2500",
          "minCents": "50000"
        },
        {
          "min": "151",
          "max": "155",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "17",
          "label": "151–155 g/km",
          "rateBps": "2750",
          "minCents": "55000"
        },
        {
          "min": "156",
          "max": "170",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "18",
          "label": "156–170 g/km",
          "rateBps": "3000",
          "minCents": "60000"
        },
        {
          "min": "171",
          "max": "190",
          "minInclusive": true,
          "maxInclusive": true,
          "band": "19",
          "label": "171–190 g/km",
          "rateBps": "3500",
          "minCents": "70000"
        },
        {
          "min": "191",
          "max": null,
          "minInclusive": true,
          "maxInclusive": true,
          "band": "20",
          "label": "> 190 g/km",
          "rateBps": "4100",
          "minCents": "82000"
        }
      ],
      "noxTiers": [
        {
          "upTo": "40",
          "rateNum": "500"
        },
        {
          "upTo": "80",
          "rateNum": "1500"
        },
        {
          "upTo": null,
          "rateNum": "2500"
        }
      ],
      "noxCaps": {
        "petrol": {
          "capCents": "60000"
        },
        "diesel": {
          "capCents": "485000"
        },
        "bev": {
          "capCents": "0"
        }
      },
      "bevMaxReliefCents": "500000",
      "bevFullReliefOmspCents": "4000000",
      "bevTaperEndOmspCents": "5000000",
      "bevTaperSpanCents": "1000000",
      "customsDutyBps": "1000",
      "importVatBps": "2300"
    }
  },
  "nodes": [
    {
      "id": "isGb",
      "op": "logic.eq",
      "args": [
        "$in.origin",
        {
          "literal": "gb"
        }
      ]
    },
    {
      "id": "isBev",
      "op": "logic.eq",
      "args": [
        "$in.fuel",
        {
          "literal": "bev"
        }
      ]
    },
    {
      "id": "isGbp",
      "op": "logic.eq",
      "args": [
        "$in.currency",
        {
          "literal": "GBP"
        }
      ]
    },
    {
      "id": "checkedOmsp",
      "op": "round.clamp",
      "args": [
        "$in.omsp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100000000"
      },
      "errorField": "omsp"
    },
    {
      "id": "checkedPrice",
      "op": "round.clamp",
      "args": [
        "$in.price"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100000000"
      },
      "errorField": "price"
    },
    {
      "id": "checkedShipping",
      "op": "round.clamp",
      "args": [
        "$in.shipping"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "100000000"
      },
      "errorField": "shipping"
    },
    {
      "id": "checkedFxMilli",
      "op": "round.clamp",
      "args": [
        "$in.eurPerGbp"
      ],
      "hardMin": {
        "int": "500"
      },
      "hardMax": {
        "int": "3000"
      },
      "errorField": "eurPerGbp"
    },
    {
      "id": "checkedCo2",
      "op": "round.clamp",
      "args": [
        "$in.co2"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "1000"
      },
      "errorField": "co2"
    },
    {
      "id": "checkedNox",
      "op": "round.clamp",
      "args": [
        "$in.nox"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "2000"
      },
      "errorField": "nox"
    },
    {
      "id": "effectiveCo2",
      "op": "logic.if",
      "args": [
        "$n.isBev",
        {
          "int": "0"
        },
        "$n.checkedCo2"
      ]
    },
    {
      "id": "effectiveNox",
      "op": "logic.if",
      "args": [
        "$n.isBev",
        {
          "int": "0"
        },
        "$n.checkedNox"
      ]
    },
    {
      "id": "priceGbpConverted",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPrice",
        "$n.checkedFxMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "priceEurCents",
      "op": "logic.if",
      "args": [
        "$n.isGbp",
        "$n.priceGbpConverted",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "customsValueEurCents",
      "op": "math.add",
      "args": [
        "$n.priceEurCents",
        "$n.checkedShipping"
      ]
    },
    {
      "id": "co2BandNum",
      "op": "lookup.range",
      "args": [
        "$p.co2Bands",
        "$n.effectiveCo2"
      ],
      "field": "band"
    },
    {
      "id": "co2BandLabel",
      "op": "lookup.range",
      "args": [
        "$p.co2Bands",
        "$n.effectiveCo2"
      ],
      "field": "label"
    },
    {
      "id": "co2RateBps",
      "op": "lookup.range",
      "args": [
        "$p.co2Bands",
        "$n.effectiveCo2"
      ],
      "field": "rateBps"
    },
    {
      "id": "co2MinCents",
      "op": "lookup.range",
      "args": [
        "$p.co2Bands",
        "$n.effectiveCo2"
      ],
      "field": "minCents"
    },
    {
      "id": "rawCo2VrtCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedOmsp",
        "$n.co2RateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPositiveOmsp",
      "op": "logic.gt",
      "args": [
        "$n.checkedOmsp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "belowMinFloor",
      "op": "logic.lt",
      "args": [
        "$n.rawCo2VrtCents",
        "$n.co2MinCents"
      ]
    },
    {
      "id": "minFloorApplied",
      "op": "logic.and",
      "args": [
        "$n.hasPositiveOmsp",
        "$n.belowMinFloor"
      ]
    },
    {
      "id": "co2VrtFloored",
      "op": "math.max",
      "args": [
        "$n.rawCo2VrtCents",
        "$n.co2MinCents"
      ]
    },
    {
      "id": "co2VrtBeforeReliefCents",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveOmsp",
        "$n.co2VrtFloored",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "omspAtMostFullBev",
      "op": "logic.lte",
      "args": [
        "$n.checkedOmsp",
        "$p.bevFullReliefOmspCents"
      ]
    },
    {
      "id": "omspBelowTaperEnd",
      "op": "logic.lt",
      "args": [
        "$n.checkedOmsp",
        "$p.bevTaperEndOmspCents"
      ]
    },
    {
      "id": "bevRemainingSpan",
      "op": "math.sub",
      "args": [
        "$p.bevTaperEndOmspCents",
        "$n.checkedOmsp"
      ]
    },
    {
      "id": "bevRemainingNonNeg",
      "op": "math.max",
      "args": [
        "$n.bevRemainingSpan",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bevTaperedRelief",
      "op": "math.mulDivRound",
      "args": [
        "$p.bevMaxReliefCents",
        "$n.bevRemainingNonNeg",
        "$p.bevTaperSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bevCapBelowEnd",
      "op": "logic.if",
      "args": [
        "$n.omspBelowTaperEnd",
        "$n.bevTaperedRelief",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bevCapIfPositive",
      "op": "logic.if",
      "args": [
        "$n.omspAtMostFullBev",
        {
          "int": "500000"
        },
        "$n.bevCapBelowEnd"
      ]
    },
    {
      "id": "bevMaxReliefAllowed",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveOmsp",
        "$n.bevCapIfPositive",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bevEligibleAndEnabled",
      "op": "logic.and",
      "args": [
        "$n.isBev",
        "$in.applyBevRelief"
      ]
    },
    {
      "id": "bevReliefRaw",
      "op": "math.min",
      "args": [
        "$n.co2VrtBeforeReliefCents",
        "$n.bevMaxReliefAllowed"
      ]
    },
    {
      "id": "bevReliefCents",
      "op": "logic.if",
      "args": [
        "$n.bevEligibleAndEnabled",
        "$n.bevReliefRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "co2VrtPayableCents",
      "op": "math.sub",
      "args": [
        "$n.co2VrtBeforeReliefCents",
        "$n.bevReliefCents"
      ]
    },
    {
      "id": "noxCapCents",
      "op": "lookup.exact",
      "args": [
        "$p.noxCaps",
        "$in.fuel"
      ],
      "field": "capCents"
    },
    {
      "id": "noxTieredProgressive",
      "op": "tier.progressive",
      "args": [
        "$n.effectiveNox",
        "$p.noxTiers"
      ],
      "rateDenominator": 1,
      "thresholdScale": 1,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "noxTieredUncapped",
      "op": "logic.if",
      "args": [
        "$n.noxMissingActive",
        "$n.noxCapCents",
        "$n.noxTieredProgressive"
      ]
    },
    {
      "id": "noxTier1Count",
      "op": "math.min",
      "args": [
        "$n.effectiveNox",
        {
          "int": "40"
        }
      ]
    },
    {
      "id": "noxTier1RawCents",
      "op": "math.mul",
      "args": [
        "$n.noxTier1Count",
        {
          "int": "500"
        }
      ]
    },
    {
      "id": "noxTier1Cents",
      "op": "logic.if",
      "args": [
        "$n.noxMissingActive",
        {
          "int": "0"
        },
        "$n.noxTier1RawCents"
      ]
    },
    {
      "id": "noxUpTo80",
      "op": "math.min",
      "args": [
        "$n.effectiveNox",
        {
          "int": "80"
        }
      ]
    },
    {
      "id": "noxAbove40Raw",
      "op": "math.sub",
      "args": [
        "$n.noxUpTo80",
        {
          "int": "40"
        }
      ]
    },
    {
      "id": "noxTier2Count",
      "op": "math.max",
      "args": [
        "$n.noxAbove40Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "noxTier2RawCents",
      "op": "math.mul",
      "args": [
        "$n.noxTier2Count",
        {
          "int": "1500"
        }
      ]
    },
    {
      "id": "noxTier2Cents",
      "op": "logic.if",
      "args": [
        "$n.noxMissingActive",
        {
          "int": "0"
        },
        "$n.noxTier2RawCents"
      ]
    },
    {
      "id": "noxAbove80Raw",
      "op": "math.sub",
      "args": [
        "$n.effectiveNox",
        {
          "int": "80"
        }
      ]
    },
    {
      "id": "noxTier3Count",
      "op": "math.max",
      "args": [
        "$n.noxAbove80Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "noxTier3RawCents",
      "op": "math.mul",
      "args": [
        "$n.noxTier3Count",
        {
          "int": "2500"
        }
      ]
    },
    {
      "id": "noxTier3Cents",
      "op": "logic.if",
      "args": [
        "$n.noxMissingActive",
        {
          "int": "0"
        },
        "$n.noxTier3RawCents"
      ]
    },
    {
      "id": "noxMissingActive",
      "op": "logic.and",
      "args": [
        "$n.notBev",
        "$in.noxMissing"
      ]
    },
    {
      "id": "notBev",
      "op": "logic.not",
      "args": [
        "$n.isBev"
      ]
    },
    {
      "id": "noxCappedByValue",
      "op": "math.min",
      "args": [
        "$n.noxTieredUncapped",
        "$n.noxCapCents"
      ]
    },
    {
      "id": "noxExceededCap",
      "op": "logic.gt",
      "args": [
        "$n.noxTieredUncapped",
        "$n.noxCapCents"
      ]
    },
    {
      "id": "noxLevyCents",
      "op": "logic.if",
      "args": [
        "$n.isBev",
        {
          "int": "0"
        },
        "$n.noxNonBevLevy"
      ]
    },
    {
      "id": "noxNonBevLevy",
      "op": "logic.if",
      "args": [
        "$in.noxMissing",
        "$n.noxCapCents",
        "$n.noxCappedByValue"
      ]
    },
    {
      "id": "noxCapped",
      "op": "logic.if",
      "args": [
        "$n.isBev",
        {
          "literal": false
        },
        "$n.noxNonBevCapped"
      ]
    },
    {
      "id": "noxNonBevCapped",
      "op": "logic.or",
      "args": [
        "$in.noxMissing",
        "$n.noxExceededCap"
      ]
    },
    {
      "id": "totalVrtCents",
      "op": "math.add",
      "args": [
        "$n.co2VrtPayableCents",
        "$n.noxLevyCents"
      ]
    },
    {
      "id": "gbCustomsDutyBps",
      "op": "logic.if",
      "args": [
        "$in.preferentialOrigin",
        {
          "int": "0"
        },
        "$p.customsDutyBps"
      ]
    },
    {
      "id": "gbCustomsDutyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.customsValueEurCents",
        "$n.gbCustomsDutyBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gbVatBaseCents",
      "op": "math.add",
      "args": [
        "$n.customsValueEurCents",
        "$n.gbCustomsDutyCents"
      ]
    },
    {
      "id": "gbImportVatCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.gbVatBaseCents",
        "$p.importVatBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gbTotalTaxesPre",
      "op": "math.add",
      "args": [
        "$n.totalVrtCents",
        "$n.gbCustomsDutyCents"
      ]
    },
    {
      "id": "gbTotalTaxesCents",
      "op": "math.add",
      "args": [
        "$n.gbTotalTaxesPre",
        "$n.gbImportVatCents"
      ]
    },
    {
      "id": "niVatBaseCents",
      "op": "logic.if",
      "args": [
        "$in.isNewVehicle",
        "$n.priceEurCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "niImportVatCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.niVatBaseCents",
        "$p.importVatBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "niTotalTaxesCents",
      "op": "math.add",
      "args": [
        "$n.totalVrtCents",
        "$n.niImportVatCents"
      ]
    },
    {
      "id": "customsDutyBps",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$n.gbCustomsDutyBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "customsDutyCents",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$n.gbCustomsDutyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "vatBaseCents",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$n.gbVatBaseCents",
        "$n.niVatBaseCents"
      ]
    },
    {
      "id": "importVatBps",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$p.importVatBps",
        "$n.niImportVatBps"
      ]
    },
    {
      "id": "niImportVatBps",
      "op": "logic.if",
      "args": [
        "$in.isNewVehicle",
        "$p.importVatBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "importVatCents",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$n.gbImportVatCents",
        "$n.niImportVatCents"
      ]
    },
    {
      "id": "totalTaxesCents",
      "op": "logic.if",
      "args": [
        "$n.isGb",
        "$n.gbTotalTaxesCents",
        "$n.niTotalTaxesCents"
      ]
    },
    {
      "id": "totalLandedCents",
      "op": "math.add",
      "args": [
        "$n.customsValueEurCents",
        "$n.totalTaxesCents"
      ]
    },
    {
      "id": "niSavingsVsGbCents",
      "op": "math.sub",
      "args": [
        "$n.gbTotalTaxesCents",
        "$n.niTotalTaxesCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "omspCents",
      "ref": "$n.checkedOmsp",
      "type": "money"
    },
    {
      "id": "priceInputCents",
      "ref": "$n.checkedPrice",
      "type": "money"
    },
    {
      "id": "priceEurCents",
      "ref": "$n.priceEurCents",
      "type": "money"
    },
    {
      "id": "shippingEurCents",
      "ref": "$n.checkedShipping",
      "type": "money"
    },
    {
      "id": "eurPerGbpMilli",
      "ref": "$n.checkedFxMilli",
      "type": "integer"
    },
    {
      "id": "customsValueEurCents",
      "ref": "$n.customsValueEurCents",
      "type": "money"
    },
    {
      "id": "effectiveCo2",
      "ref": "$n.effectiveCo2",
      "type": "integer",
      "unit": "g/km"
    },
    {
      "id": "co2BandNum",
      "ref": "$n.co2BandNum",
      "type": "text"
    },
    {
      "id": "co2BandLabel",
      "ref": "$n.co2BandLabel",
      "type": "text"
    },
    {
      "id": "co2RateBps",
      "ref": "$n.co2RateBps",
      "type": "text"
    },
    {
      "id": "co2MinCents",
      "ref": "$n.co2MinCents",
      "type": "text"
    },
    {
      "id": "rawCo2VrtCents",
      "ref": "$n.rawCo2VrtCents",
      "type": "money"
    },
    {
      "id": "minFloorApplied",
      "ref": "$n.minFloorApplied",
      "type": "boolean"
    },
    {
      "id": "co2VrtBeforeReliefCents",
      "ref": "$n.co2VrtBeforeReliefCents",
      "type": "money"
    },
    {
      "id": "bevMaxReliefAllowed",
      "ref": "$n.bevMaxReliefAllowed",
      "type": "money"
    },
    {
      "id": "bevReliefCents",
      "ref": "$n.bevReliefCents",
      "type": "money"
    },
    {
      "id": "co2VrtPayableCents",
      "ref": "$n.co2VrtPayableCents",
      "type": "money"
    },
    {
      "id": "effectiveNox",
      "ref": "$n.effectiveNox",
      "type": "integer",
      "unit": "mg/km"
    },
    {
      "id": "noxTier1Cents",
      "ref": "$n.noxTier1Cents",
      "type": "money"
    },
    {
      "id": "noxTier2Cents",
      "ref": "$n.noxTier2Cents",
      "type": "money"
    },
    {
      "id": "noxTier3Cents",
      "ref": "$n.noxTier3Cents",
      "type": "money"
    },
    {
      "id": "noxTieredUncapped",
      "ref": "$n.noxTieredUncapped",
      "type": "money"
    },
    {
      "id": "noxCapCents",
      "ref": "$n.noxCapCents",
      "type": "text"
    },
    {
      "id": "noxCapped",
      "ref": "$n.noxCapped",
      "type": "boolean"
    },
    {
      "id": "noxMissingActive",
      "ref": "$n.noxMissingActive",
      "type": "boolean"
    },
    {
      "id": "noxLevyCents",
      "ref": "$n.noxLevyCents",
      "type": "money"
    },
    {
      "id": "totalVrtCents",
      "ref": "$n.totalVrtCents",
      "type": "money"
    },
    {
      "id": "customsDutyBps",
      "ref": "$n.customsDutyBps",
      "type": "integer"
    },
    {
      "id": "customsDutyCents",
      "ref": "$n.customsDutyCents",
      "type": "money"
    },
    {
      "id": "vatBaseCents",
      "ref": "$n.vatBaseCents",
      "type": "money"
    },
    {
      "id": "importVatBps",
      "ref": "$n.importVatBps",
      "type": "integer"
    },
    {
      "id": "importVatCents",
      "ref": "$n.importVatCents",
      "type": "money"
    },
    {
      "id": "totalTaxesCents",
      "ref": "$n.totalTaxesCents",
      "type": "money"
    },
    {
      "id": "totalLandedCents",
      "ref": "$n.totalLandedCents",
      "type": "money"
    },
    {
      "id": "gbTotalTaxesCents",
      "ref": "$n.gbTotalTaxesCents",
      "type": "money"
    },
    {
      "id": "niTotalTaxesCents",
      "ref": "$n.niTotalTaxesCents",
      "type": "money"
    },
    {
      "id": "niSavingsVsGbCents",
      "ref": "$n.niSavingsVsGbCents",
      "type": "money"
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
          "totalTaxesCents",
          "totalLandedCents",
          "totalVrtCents",
          "importVatCents"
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
      "input",
      "result"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "origin",
      "fuel",
      "currency",
      "omsp",
      "price",
      "shipping",
      "eurPerGbp",
      "co2",
      "nox",
      "arrivalDate",
      "isNewVehicle",
      "preferentialOrigin",
      "noxMissing",
      "applyBevRelief"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IE-LAW-SPEC-CASE1-BEV-35K",
      "IE-LAW-SPEC-CASE2-BEV-45K-TAPER",
      "IE-LAW-SPEC-CASE3-BEV-60K-NO-RELIEF",
      "IE-LAW-SPEC-CASE4-PETROL-20K-CO2-50-NOX-40",
      "IE-LAW-SPEC-CASE5-DIESEL-30K-CO2-200-NOX-100",
      "IE-GB-DIESEL-DEFAULT-PRESET",
      "IE-NI-NEW-VEHICLE-VAT-EX-SHIP",
      "IE-CO2-MIN-FLOOR-LOW-OMSP",
      "IE-NOX-PETROL-600-CAP",
      "IE-NOX-DIESEL-MISSING-4850-CAP"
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
