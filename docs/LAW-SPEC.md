# LAW-SPEC: Ireland 2026 Vehicle Registration Tax (VRT — CO2, NOx & EV Relief) (`ie-vrt-import`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-vrt-import`
- **Jurisdiction**: Ireland (IE — Office of the Revenue Commissioners)
- **Statute / Scheme**: Finance Act 1992 Sec. 132 & Budget 2026 — Category A VRT CO2 Bands (7%–41%), NOx Charge (€5/€15/€25 per mg/km), & BEV €5,000 VRT Relief (OMSP <= €40,000, Tapering to €0 at €50,000)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Office of the Revenue Commissioners (Ireland) | Calculating VRT — Category A CO2 Bands (7%–41%) & NOx Emissions Charge (€5 / €15 / €25 Tiers) | https://www.revenue.ie/en/vrt/calculating-vrt/calculating-vrt.aspx |
| S2 | Office of the Revenue Commissioners (Ireland) | Electric Vehicle (EV) VRT Relief (€5,000 Maximum up to €40,000 OMSP, Tapering to €0 at €50,000) | https://www.revenue.ie/en/vrt/reliefs-and-exemptions/electric-and-hybrid-vehicles.aspx |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `omspEur` | number | `> 0` | `30000` | Revenue Open Market Selling Price (OMSP) in EUR. |
| `co2GPerKm` | number | `>= 0` | `120` | WLTP CO2 emissions in g/km (`0` for BEV; `0–50` = 7%, `>190` = 41%). |
| `noxMgPerKm` | number | `>= 0` | `40` | NOx emissions in mg/km (`0` for pure BEV). |
| `isBev` | boolean | `true` \| `false` | `false` | Series-production battery electric vehicle (`0 g/km` CO2, exempt from NOx levy, eligible for EV relief). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **CO2 Component (S1)**: `7%` for `0–50 g/km` (min `€140`), progressive bands up to `41%` for `>190 g/km` (min `€820`).
2. **NOx Levy (Non-BEV, S1)**: `0–40 mg/km`: **`€5/mg`**; `41–80 mg/km`: **`€15/mg`**; `>80 mg/km`: **`€25/mg`** (capped at `€4,850` diesel / `€600` petrol when evidence missing).
3. **BEV €5,000 Relief (S2)**: Full `€5,000` if `omspEur <= 40000`; linear taper `5000 * (50000 - omspEur) / 10000` for `40000 < omspEur < 50000`; `€0` if `omspEur >= 50000`.

### 3.3 Exact Calculation Algorithm
```text
co2Vrt = max(minVrtForBand(co2GPerKm), round2(omspEur * vrtRateForCo2(co2GPerKm)))
noxCharge = isBev ? 0 : (min(noxMgPerKm, 40) * 5 + max(0, min(noxMgPerKm, 80) - 40) * 15 + max(0, noxMgPerKm - 80) * 25)
evRelief = !isBev ? 0 : (omspEur <= 40000 ? 5000 : (omspEur >= 50000 ? 0 : round2(5000 * (50000 - omspEur) / 10000)))
totalVrtEur = round2(max(0, co2Vrt - evRelief) + noxCharge)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (BEV OMSP €35,000 -> 7% = €2,450 minus €5,000 relief -> €0 VRT)**: `omspEur=35000, co2GPerKm=0, noxMgPerKm=0, isBev=true, totalVrtEur=0` (S2).
2. **Case 2 (BEV OMSP €45,000 -> 7% = €3,150 minus €2,500 tapered relief -> €650.00)**: `omspEur=45000, co2GPerKm=0, noxMgPerKm=0, isBev=true, evRelief=2500, totalVrtEur=650` (S2).
3. **Case 3 (BEV OMSP €60,000 >= €50k -> 7% = €4,200, €0 relief -> €4,200.00)**: `omspEur=60000, co2GPerKm=0, noxMgPerKm=0, isBev=true, evRelief=0, totalVrtEur=4200` (S2).
4. **Case 4 (Petrol OMSP €20,000, 50 g/km @ 7% = €1,400, NOx 40 mg/km = €200 -> €1,600.00)**: `omspEur=20000, co2GPerKm=50, noxMgPerKm=40, isBev=false, co2Vrt=1400, noxCharge=200, totalVrtEur=1600` (S1).
5. **Case 5 (Diesel OMSP €30,000, 200 g/km @ 41% = €12,300, NOx 100 mg/km = 200+600+500 = €1,300 -> €13,600.00)**: `omspEur=30000, co2GPerKm=200, noxMgPerKm=100, isBev=false, co2Vrt=12300, noxCharge=1300, totalVrtEur=13600` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland 2026 VRT CO2 bands (7%-41%), NOx levy (€5/€15/€25 tiers), and BEV €5,000 OMSP-tapered relief across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js matches 2026 Cat A CO2 bands, NOx tiers, and BEV €5,000 relief: €0/€650/€4,200/€1,600/€13,600); upgraded to R0-VERIFIED. | S1, S2 |
