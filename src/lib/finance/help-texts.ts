// ---------------------------------------------------------------------------
// Centralized help text, tooltips, formulas, data sources, and reference years
// for all input parameters, KPI metrics, section headers, and visualizations.
// ---------------------------------------------------------------------------

export interface HelpText {
  tooltip: string;
  formula?: string;
  source?: string;
  sourceYear?: string;
  typicalRange?: string;
  notes?: string;
}

// ---------------------------------------------------------------------------
// 1. INPUT HELP -- Contextual help for every model input field
// ---------------------------------------------------------------------------

export const INPUT_HELP = {
  // ---- Project ----
  project: {
    nameplateMW: {
      tooltip:
        "Total AC nameplate capacity of the project in megawatts. " +
        "Defines the scale used for all per-unit cost and revenue calculations.",
      source: "Project-specific",
      typicalRange:
        "Utility-scale: 50-500 MW (solar), 100-500 MW (wind), 50-300 MW (BESS)",
    } as HelpText,

    projectLifeYears: {
      tooltip:
        "Expected operational lifetime from commercial operation date (COD) " +
        "to decommissioning. Drives the number of years in the cash flow model.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "Solar: 30-35 yrs, Wind: 25-30 yrs, BESS: 15-20 yrs",
    } as HelpText,

    constructionMonths: {
      tooltip:
        "Construction period from Notice to Proceed (NTP) to COD. " +
        "Determines construction-period interest cost.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "Solar: 6-18 mo, Wind: 12-24 mo, BESS: 6-12 mo",
    } as HelpText,
  },

  // ---- Energy / Production ----
  energy: {
    capacityFactorPercent: {
      tooltip:
        "P50 net capacity factor \u2014 probability-weighted average energy output " +
        "as a percentage of theoretical maximum. Accounts for resource availability, " +
        "losses, and curtailment.",
      formula: "Annual MWh = Nameplate MW \u00d7 1,000 \u00d7 CF \u00d7 8,760 hrs",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange:
        "Solar: 21.4% (Class 10) to 34.0% (Class 1); Wind: 25-48%",
      notes: "NREL ATB Class 5 moderate resource assumed as default.",
    } as HelpText,

    annualDegradationPercent: {
      tooltip:
        "Year-over-year decline in energy output. For BESS, represents " +
        "capacity fade rather than energy degradation.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange:
        "Solar: 0.5%/yr (moderate), Wind: 0.5-1.0%/yr, BESS: 2-3%/yr capacity fade",
    } as HelpText,

    bessDurationHours: {
      tooltip:
        "Discharge duration at rated power output. 4-hour is the dominant " +
        "utility-scale configuration for resource adequacy.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "2-8 hours; 4-hour is market standard",
    } as HelpText,

    bessCyclesPerDay: {
      tooltip:
        "Average number of full charge-discharge cycles per day. " +
        "Higher cycling increases revenue but accelerates degradation.",
      typicalRange: "1-2 for 4-hour systems",
      notes:
        "Revenue-maximizing dispatch may achieve 1.5-2 cycles/day in volatile markets.",
    } as HelpText,

    bessRoundTripEfficiency: {
      tooltip:
        "Ratio of energy discharged to energy charged, expressed as a decimal. " +
        "Accounts for conversion, thermal, and parasitic losses.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "LFP: 85-90%, NMC: 87-92%",
    } as HelpText,

    productionConfidenceLevel: {
      tooltip:
        "Statistical confidence level for production estimates. P50 is the median " +
        "(50% probability of exceedance). Higher P-levels (P75, P90, P95, P99) " +
        "represent increasingly conservative estimates with greater certainty " +
        "that actual production will meet or exceed the forecast. Lenders " +
        "typically require P90 or P99 for debt sizing.",
      formula:
        "Effective CF = P50 CF x (1 - Z x Variability%), where Z is the " +
        "standard normal z-score: P50=0, P75=0.674, P90=1.282, P95=1.645, P99=2.326",
      source: "Standard statistical methodology; IEC 61400-12 (wind), " +
        "Vaisala/DNV energy assessment best practices",
      typicalRange: "P50 for equity returns; P90/P99 for debt sizing",
      notes:
        "Assumes annual energy production follows a normal distribution " +
        "around the P50 estimate, with spread defined by interannual variability.",
    } as HelpText,

    interannualVariabilityPercent: {
      tooltip:
        "Standard deviation of year-to-year production variability as a percentage " +
        "of the mean (P50). Captures resource uncertainty and measurement error. " +
        "Combined with the z-score for each P-level to compute the production " +
        "adjustment from P50.",
      formula:
        "Production at P-level = P50 Production x (1 - Z x Variability%/100)",
      source: "DNV/Vaisala energy assessment reports; NREL resource variability studies",
      typicalRange: "Solar: 4-7%, Wind: 6-12%, BESS: 2-5%",
      notes:
        "Lower variability for solar reflects more predictable insolation patterns. " +
        "Wind variability is higher due to interannual wind speed fluctuations.",
    } as HelpText,
  },

  // ---- Revenue ----
  revenue: {
    ppaPricePerMWh: {
      tooltip:
        "Power Purchase Agreement contract price per megawatt-hour. " +
        "Fixed at COD, then escalated annually per the PPA escalator.",
      formula:
        "PPA Revenue = Production \u00d7 (1 \u2212 Merchant%) \u00d7 PPA Price \u00d7 (1 + Escalator)^year",
      source: "LBNL Utility-Scale Solar and Wind Data Update",
      sourceYear: "2024",
      typicalRange: "Solar: $25-55/MWh, Wind: $25-50/MWh",
    } as HelpText,

    ppaEscalatorPercent: {
      tooltip:
        "Annual PPA price escalation rate applied to the base contract price. " +
        "Higher escalators hedge against inflation but may reduce competitiveness.",
      source: "Industry standard",
      typicalRange: "0-2.5%/yr",
    } as HelpText,

    ppaTenorYears: {
      tooltip:
        "PPA contract duration from COD. Longer tenors reduce merchant risk " +
        "but may limit upside exposure to rising power prices.",
      source: "LBNL Utility-Scale Solar and Wind Data Update",
      sourceYear: "2024",
      typicalRange: "10-25 years",
    } as HelpText,

    merchantPricePerMWh: {
      tooltip:
        "Wholesale market price assumption for uncontracted energy. " +
        "Applied to the merchant fraction of production after PPA expiration " +
        "or for uncontracted volumes.",
      source: "EIA Wholesale Market Data",
      sourceYear: "2024",
      typicalRange:
        "Varies by ISO: ERCOT $20-60/MWh, PJM $25-55/MWh, CAISO $25-65/MWh",
    } as HelpText,

    merchantFractionPercent: {
      tooltip:
        "Percentage of energy sold at market prices rather than under the PPA. " +
        "0% = fully contracted. Higher merchant exposure increases both risk and potential return.",
      typicalRange: "0-100%",
      notes:
        "Lenders typically require 50%+ contracted revenue for project finance.",
    } as HelpText,

    merchantEscalatorPercent: {
      tooltip:
        "Annual escalation applied to the merchant energy price forecast. " +
        "Reflects expected long-term growth in wholesale power prices driven by " +
        "load growth, fuel costs, and carbon policy.",
      source: "EIA Annual Energy Outlook",
      typicalRange: "0-3%/yr",
    } as HelpText,

    merchantHaircutPercent: {
      tooltip:
        "Risk discount applied to merchant revenue forecasts. Lenders and investors " +
        "apply haircuts of 10-30% to uncontracted revenue to account for price " +
        "uncertainty and basis risk.",
      source: "Industry underwriting standards",
      typicalRange: "10-30%",
      notes:
        "Higher haircuts are applied in more volatile or less liquid markets.",
    } as HelpText,

    recPricePerMWh: {
      tooltip:
        "Renewable Energy Certificate price per MWh of generation. " +
        "RECs may be bundled with the PPA or sold separately.",
      source: "S&P Global Platts",
      sourceYear: "2024",
      typicalRange:
        "Voluntary RECs: $1-5/MWh, Compliance (state RPS): $5-50/MWh",
    } as HelpText,

    capacityPricePerKWMonth: {
      tooltip:
        "Capacity market or resource adequacy payment per kW of effective capacity per month. " +
        "Revenue depends on ELCC-adjusted nameplate.",
      formula:
        "Capacity Revenue = Nameplate kW \u00d7 ELCC% \u00d7 $/kW-mo \u00d7 12",
      source: "PJM BRA results; CAISO RA bilateral data",
      sourceYear: "2024",
      typicalRange: "PJM: $28-50/MW-day, CAISO: $4-12/kW-mo",
    } as HelpText,

    capacityEscalatorPercent: {
      tooltip:
        "Annual escalation applied to capacity payments. Reflects expected growth " +
        "in capacity market clearing prices or resource adequacy contract rates " +
        "driven by tightening reserve margins and increasing peak demand.",
      source: "PJM BRA historical results; CAISO RA bilateral trends",
      typicalRange: "0-3%/yr",
    } as HelpText,

    effectiveCapacityPercent: {
      tooltip:
        "Effective Load Carrying Capability (ELCC) \u2014 the fraction of nameplate " +
        "capacity counted toward resource adequacy obligations.",
      source: "NREL and regional ISO ELCC studies",
      sourceYear: "2024",
      typicalRange: "Solar ELCC: 40-70%, Wind: 10-30%, BESS 4-hr: 85-95%",
    } as HelpText,

    bessArbitrageRevenuePerKWYear: {
      tooltip:
        "Revenue from energy price arbitrage: charging during low-price hours " +
        "and discharging during high-price hours. Driven by locational marginal " +
        "price (LMP) differentials.",
      source: "Industry estimates based on ISO LMP differentials",
      typicalRange: "$30-80/kW-yr depending on market volatility",
    } as HelpText,

    bessAncillaryRevenuePerKWYear: {
      tooltip:
        "Revenue from ancillary grid services including frequency regulation, " +
        "spinning reserves, and voltage support.",
      source: "ISO ancillary service market data",
      sourceYear: "2024",
      typicalRange: "$10-30/kW-yr",
    } as HelpText,

    bessTollingFee: {
      tooltip:
        "Fixed monthly capacity payment under tolling agreement. " +
        "Typical: $4-10/kW-mo for 4-hr BESS.",
    } as HelpText,

    bessTollingEscalator: {
      tooltip:
        "Annual escalation of tolling fee. Typical: 1-3%/yr.",
    } as HelpText,

    bessTollingTenor: {
      tooltip:
        "Duration of the tolling contract. Typical: 10-15 years.",
    } as HelpText,

    bessTollingVariableOM: {
      tooltip:
        "Per-MWh charge for actual dispatch, covering cell degradation. " +
        "Typical: $2-5/MWh.",
    } as HelpText,

    bessTollingAvailability: {
      tooltip:
        "Minimum guaranteed battery availability. Typical: 93-97%.",
    } as HelpText,

    bessTollingPenalty: {
      tooltip:
        "Penalty for availability shortfall below guarantee. " +
        "Typical: $0.50-2.00/kW-mo per percentage point.",
    } as HelpText,

    usePriceCurves: {
      tooltip:
        "Enable time-varying price curves instead of flat annual escalation. " +
        "When enabled, merchant, REC, and capacity prices are specified " +
        "year-by-year rather than escalated from a base price.",
      notes:
        "Useful for incorporating forward price curves from market analysts " +
        "or consultant price decks. When disabled, the standard base-price " +
        "plus escalation logic is used.",
    } as HelpText,

    merchantPriceCurve: {
      tooltip:
        "Year-by-year merchant energy price forecast in $/MWh. " +
        "Replaces the base merchant price and escalator when price curves are enabled. " +
        "The merchant haircut is still applied on top of the curve values.",
      notes:
        "If the curve is shorter than the project life, the last value is repeated. " +
        "Use 'Fill from Escalation' to auto-populate from the base price and escalator.",
    } as HelpText,

    recPriceCurve: {
      tooltip:
        "Year-by-year REC price forecast in $/MWh. " +
        "Replaces the base REC price and escalator when price curves are enabled.",
      notes:
        "If the curve is shorter than the project life, the last value is repeated.",
    } as HelpText,

    capacityPriceCurve: {
      tooltip:
        "Year-by-year capacity price forecast in $/kW-month. " +
        "Replaces the base capacity price and escalator when price curves are enabled.",
      notes:
        "If the curve is shorter than the project life, the last value is repeated.",
    } as HelpText,
  },

  // ---- CapEx ----
  capex: {
    modules: {
      tooltip:
        "Crystalline silicon PV module cost in $/W. Bifacial mono-PERC and TOPCon " +
        "are the prevailing utility-scale technologies.",
      source: "NREL Annual Technology Baseline; Wood Mackenzie Module Price Tracker",
      sourceYear: "2024",
      typicalRange: "$0.20-0.35/W",
    } as HelpText,

    inverters: {
      tooltip:
        "String or central inverter cost in $/W. Includes power electronics " +
        "for DC-to-AC conversion.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.04-0.08/W",
    } as HelpText,

    racking: {
      tooltip:
        "Mounting structure cost in $/W. Single-axis tracker systems are standard " +
        "for utility-scale solar, increasing yield 15-25% vs fixed-tilt.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.10-0.18/W",
    } as HelpText,

    turbines: {
      tooltip:
        "Wind turbine generator cost (nacelle, blades, tower) in $/W. " +
        "Turbine costs represent 55-65% of total wind project CapEx.",
      source: "NREL Annual Technology Baseline; LBNL Wind Technologies Market Report",
      sourceYear: "2024",
      typicalRange: "$700-1,000/kW ($0.70-1.00/W)",
    } as HelpText,

    towers: {
      tooltip:
        "Tower and foundation costs in $/W. Hub heights for modern utility-scale " +
        "turbines range from 100 m to 140 m.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.10-0.20/W",
    } as HelpText,

    batteryModules: {
      tooltip:
        "Lithium-ion battery cell and pack costs in $/W (of power capacity). " +
        "LFP chemistry dominates utility-scale stationary storage. " +
        "Represents 35-45% of total BESS CapEx.",
      source: "NREL Annual Technology Baseline; BNEF Battery Price Survey",
      sourceYear: "2024",
      typicalRange: "LFP: $100-150/kWh at pack level",
    } as HelpText,

    powerConversionSystem: {
      tooltip:
        "Power conversion system (bidirectional inverter/converter) cost in $/W. " +
        "Converts between DC storage and AC grid.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.08-0.15/W",
    } as HelpText,

    balanceOfSystem: {
      tooltip:
        "Electrical infrastructure including wiring, transformers, switchgear, " +
        "roads, fencing, and site preparation.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.08-0.15/W",
    } as HelpText,

    interconnection: {
      tooltip:
        "Grid interconnection costs including gen-tie line, point-of-interconnection " +
        "substation, and network upgrades assigned by the transmission provider. " +
        "Highly variable by location and queue position.",
      source: "LBNL Interconnection Cost Analysis",
      sourceYear: "2024",
      typicalRange: "$50-200+/kW",
    } as HelpText,

    development: {
      tooltip:
        "Soft costs for permitting, engineering, legal, land acquisition, " +
        "environmental studies, and project management through financial close.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange: "$0.05-0.15/W",
    } as HelpText,

    contingencyPercent: {
      tooltip:
        "Contingency reserve as a percentage of hard costs. Provides a buffer " +
        "for unforeseen construction cost overruns.",
      source: "Industry standard",
      typicalRange: "5-10%; higher for greenfield or complex sites",
    } as HelpText,

    constructionFinancingRate: {
      tooltip:
        "Interest rate on the construction loan, drawn during the build period " +
        "and repaid at financial close or conversion to term debt.",
      source: "Market data",
      sourceYear: "2024",
      typicalRange: "SOFR + 175-300 bps; 5.5-8% all-in",
    } as HelpText,

    constructionLoanEnabled: {
      tooltip:
        "Enable the detailed construction loan model with monthly draw scheduling, " +
        "interest accrual on outstanding balances, and commitment fees on undrawn amounts. " +
        "When disabled, a simplified average-balance method is used.",
      notes:
        "The detailed model more accurately captures IDC by modeling the actual " +
        "draw profile rather than assuming a flat 50% average outstanding balance.",
    } as HelpText,

    constructionLoanBaseRatePercent: {
      tooltip:
        "Base reference rate for the construction loan, typically SOFR (Secured Overnight " +
        "Financing Rate). The all-in construction loan rate equals the base rate plus the spread.",
      source: "Federal Reserve Bank of New York (SOFR)",
      sourceYear: "2024",
      typicalRange: "4.0-5.5% (SOFR)",
    } as HelpText,

    constructionLoanSpreadBps: {
      tooltip:
        "Credit spread over the base rate in basis points (1 bp = 0.01%). " +
        "Reflects the lender's credit risk premium for the construction period.",
      source: "Lender term sheets",
      typicalRange: "150-300 bps depending on sponsor credit and project risk",
    } as HelpText,

    constructionLoanCommitmentFeePercent: {
      tooltip:
        "Annual fee charged on the undrawn (committed but not yet funded) portion " +
        "of the construction loan facility. Compensates the lender for reserving capital.",
      source: "Standard construction loan terms",
      typicalRange: "0.25-0.75% per annum on undrawn amounts",
    } as HelpText,

    constructionLoanDrawCurve: {
      tooltip:
        "Shape of the monthly draw schedule during construction. " +
        "Linear: equal draws each month. " +
        "S-Curve: lower draws at start and end, concentrated in middle months (most realistic). " +
        "Front-Loaded: 60% of costs in the first half, 40% in the second half.",
      notes:
        "S-curve is the industry standard assumption as it reflects typical construction " +
        "progress with mobilization ramp-up, peak activity mid-build, and commissioning wind-down.",
    } as HelpText,
  },

  // ---- OpEx ----
  opex: {
    omPerKWYear: {
      tooltip:
        "Annual operations and maintenance cost per kW of nameplate capacity. " +
        "Covers scheduled maintenance, corrective repairs, monitoring, and vegetation management.",
      source: "NREL Annual Technology Baseline",
      sourceYear: "2024",
      typicalRange:
        "Solar: $14-24/kW-yr, Wind: $27-42/kW-yr, BESS: ~2.5% of CapEx/yr",
    } as HelpText,

    insurancePerKWYear: {
      tooltip:
        "Annual property and liability insurance premium per kW. " +
        "Covers all-risk property damage, business interruption, and general liability.",
      source: "Industry estimates",
      typicalRange: "Solar: $4-8/kW-yr, Wind: $5-10/kW-yr",
    } as HelpText,

    landLeasePerKWYear: {
      tooltip:
        "Annual land lease or easement payments per kW. " +
        "Typically structured with a fixed base plus escalation.",
      source: "NREL and industry estimates",
      typicalRange: "Solar: $5-15/kW-yr, Wind: $3-10/kW-yr",
    } as HelpText,

    assetManagementPerKWYear: {
      tooltip:
        "Third-party asset management fee per kW. Covers financial reporting, " +
        "compliance monitoring, performance optimization, and investor relations.",
      source: "Industry standard",
      typicalRange: "$2-6/kW-yr",
    } as HelpText,

    propertyTaxPerKWYear: {
      tooltip:
        "Annual property or ad valorem tax per kW. " +
        "Several states offer abatements or exemptions for renewable energy projects.",
      source: "Varies by jurisdiction",
      typicalRange: "$3-8/kW-yr",
    } as HelpText,

    escalatorPercent: {
      tooltip:
        "Default annual escalation rate applied to all operating expenses " +
        "unless a per-category escalator is specified. " +
        "Reflects long-term inflationary pressure on labor, materials, and services.",
      source: "Bureau of Labor Statistics CPI",
      typicalRange: "2-3%/yr",
    } as HelpText,

    omEscalatorPercent: {
      tooltip:
        "Annual escalation rate for O&M costs specifically. " +
        "When set, overrides the global OpEx escalator for the O&M category.",
      source: "Bureau of Labor Statistics CPI",
      typicalRange: "2-3%/yr",
    } as HelpText,

    insuranceEscalatorPercent: {
      tooltip:
        "Annual escalation rate for insurance premiums. " +
        "Insurance costs often escalate faster than general inflation due to " +
        "rising replacement costs and evolving climate risk assessments.",
      source: "Industry estimates",
      typicalRange: "2.5-4%/yr",
    } as HelpText,

    landLeaseEscalatorPercent: {
      tooltip:
        "Annual escalation rate for land lease payments. " +
        "Typically negotiated in the lease agreement, often tied to CPI or a fixed rate.",
      source: "Industry lease agreements",
      typicalRange: "1.5-3%/yr",
    } as HelpText,

    assetManagementEscalatorPercent: {
      tooltip:
        "Annual escalation rate for asset management fees. " +
        "Reflects inflationary pressure on professional services and reporting costs.",
      source: "Industry standard",
      typicalRange: "1.5-3%/yr",
    } as HelpText,

    propertyTaxEscalatorPercent: {
      tooltip:
        "Annual escalation rate for property tax assessments. " +
        "Often grows slower than general inflation due to declining assessed values " +
        "as assets depreciate and potential abatement programs.",
      source: "Varies by jurisdiction",
      typicalRange: "1-2.5%/yr",
    } as HelpText,

    propertyTaxMethod: {
      tooltip:
        "Property tax calculation methodology. 'Flat' uses a fixed $/kW-yr rate " +
        "escalated annually. 'Assessed Value' computes tax from a declining assessed " +
        "value of the project, which more accurately reflects how most jurisdictions " +
        "actually levy property taxes on energy assets.",
      source: "Varies by jurisdiction",
    } as HelpText,

    assessmentRatePercent: {
      tooltip:
        "Percentage of total CapEx used as the initial assessed value for property " +
        "tax purposes. Assessors typically value renewable projects at 70-100% of " +
        "installed cost in the first year.",
      source: "Varies by jurisdiction",
      typicalRange: "70-100%",
    } as HelpText,

    assessmentDeclinePercent: {
      tooltip:
        "Annual decline in assessed value reflecting physical depreciation and " +
        "technological obsolescence. Assessed value in each subsequent year is " +
        "reduced by this percentage.",
      source: "Varies by jurisdiction",
      typicalRange: "2-5%/yr",
    } as HelpText,

    millRate: {
      tooltip:
        "Property tax rate expressed in mills (per $1,000 of assessed value). " +
        "A mill rate of 20 means $20 of tax per $1,000 of assessed value, " +
        "or equivalently a 2.0% effective tax rate.",
      source: "County/municipal tax rolls",
      typicalRange: "10-40 mills depending on jurisdiction",
    } as HelpText,

    pilotEnabled: {
      tooltip:
        "Enable Payment in Lieu of Taxes (PILOT). A PILOT is a negotiated " +
        "agreement with the local taxing authority to pay a fixed annual amount " +
        "instead of ad valorem property taxes, providing cost certainty.",
      source: "Municipal/county PILOT agreements",
      notes:
        "PILOTs are common in states like New York, Ohio, and Indiana for " +
        "utility-scale renewables.",
    } as HelpText,

    pilotAnnualPayment: {
      tooltip:
        "Fixed annual payment under the PILOT agreement. This amount replaces " +
        "the assessed-value property tax calculation for the PILOT duration.",
      source: "Negotiated PILOT agreements",
      typicalRange: "$200,000-$1,000,000/yr depending on project size and jurisdiction",
    } as HelpText,

    pilotDurationYears: {
      tooltip:
        "Duration of the PILOT agreement in years. After the PILOT expires, " +
        "the project reverts to standard assessed-value property taxation.",
      typicalRange: "10-20 years",
    } as HelpText,

    abatementPercent: {
      tooltip:
        "Percentage reduction in property tax liability during the abatement " +
        "period. Many states and localities offer partial or full property tax " +
        "abatements to incentivize renewable energy investment.",
      source: "State/local tax incentive programs",
      typicalRange: "25-100%",
    } as HelpText,

    abatementDurationYears: {
      tooltip:
        "Duration of the property tax abatement in years from COD. After the " +
        "abatement expires, the full property tax amount applies.",
      typicalRange: "5-15 years",
    } as HelpText,

    bessAugmentationEnabled: {
      tooltip:
        "Enable periodic battery augmentation to restore degraded capacity. " +
        "Augmentation adds new battery modules at regular intervals to maintain " +
        "contracted capacity levels over the project life.",
      source: "Industry practice; NREL BESS cost projections",
      notes:
        "Common for projects with capacity guarantees or tolling agreements.",
    } as HelpText,

    bessAugmentationIntervalYears: {
      tooltip:
        "Interval in years between battery augmentation events. " +
        "Augmentation occurs at each interval (e.g., years 5, 10, 15 for a 5-year interval).",
      typicalRange: "4-6 years",
    } as HelpText,

    bessAugmentationCostPerKWh: {
      tooltip:
        "Cost per kWh of energy capacity for each augmentation event. " +
        "Reflects the cost of replacement battery modules installed to offset degradation.",
      source: "BNEF Battery Price Survey; NREL Annual Technology Baseline",
      typicalRange: "$20-50/kWh, declining over time with technology improvements",
    } as HelpText,

    bessAugmentationEscalatorPercent: {
      tooltip:
        "Annual escalation rate applied to augmentation costs. " +
        "May be negative if battery cost declines are expected to outpace inflation.",
      typicalRange: "0-3%/yr",
    } as HelpText,

    bessMajorRefurbishmentYear: {
      tooltip:
        "Year in which a major refurbishment or mid-life overhaul occurs. " +
        "Typically includes replacement of power conversion systems, HVAC, and " +
        "other balance-of-plant equipment approaching end of useful life.",
      typicalRange: "Year 15-20",
    } as HelpText,

    bessMajorRefurbishmentCostPerKW: {
      tooltip:
        "One-time major refurbishment cost per kW of nameplate power capacity. " +
        "Covers replacement of inverters, thermal management, switchgear, and controls.",
      source: "Industry estimates",
      typicalRange: "$100-200/kW",
    } as HelpText,

    inverterReplacementEnabled: {
      tooltip:
        "Enable a one-time inverter replacement event for solar projects. " +
        "Central and string inverters typically have a 10-15 year useful life, " +
        "requiring replacement during a 25-30 year project life.",
      source: "NREL Annual Technology Baseline",
      notes: "Inverter warranties typically cover 10-15 years.",
    } as HelpText,

    inverterReplacementYear: {
      tooltip:
        "Year in which the solar inverter replacement occurs. " +
        "Should align with expected inverter end-of-life, typically year 10-15.",
      typicalRange: "Year 10-15",
    } as HelpText,

    inverterReplacementCostPerKW: {
      tooltip:
        "One-time inverter replacement cost per kW of nameplate capacity. " +
        "Includes procurement, installation, and commissioning of new inverters.",
      source: "NREL Annual Technology Baseline",
      typicalRange: "$40-80/kW",
    } as HelpText,
  },

  // ---- Tax ----
  tax: {
    creditType: {
      tooltip:
        "Election between Investment Tax Credit (ITC) and Production Tax Credit (PTC). " +
        "Solar can elect either; wind typically elects PTC; BESS is eligible for ITC only.",
      source: "Inflation Reduction Act (IRA) 2022, IRC Sections 48/48E and 45/45Y",
      notes:
        "Election is irrevocable and made on the tax return for the placed-in-service year.",
    } as HelpText,

    itcRatePercent: {
      tooltip:
        "Investment Tax Credit base rate as a percentage of eligible tax basis. " +
        "Full rate requires prevailing wage and registered apprenticeship compliance.",
      source: "IRA Section 48/48E",
      typicalRange: "Base: 6%, Full (with PWA): 30%",
    } as HelpText,

    itcDomesticContentAdder: {
      tooltip:
        "Domestic content bonus adder. Requires 100% U.S.-origin steel and iron, " +
        "plus 40%+ domestic manufactured components (increasing to 55% by 2027).",
      source: "IRA Section 48(a)(12)",
      typicalRange: "+10% ITC",
    } as HelpText,

    itcEnergyCommunityAdder: {
      tooltip:
        "Energy community bonus adder. Available for projects sited on brownfield sites, " +
        "in coal closure communities, or in census tracts with high fossil fuel employment.",
      source: "IRA Section 48(a)(14)",
      typicalRange: "+10% ITC",
    } as HelpText,

    itcLowIncomeAdder: {
      tooltip:
        "Low-income community bonus adder. Available for projects under 5 MW in " +
        "low-income census tracts. An additional +20% is available if at least 50% of " +
        "financial benefit flows to low-income households.",
      source: "IRA Section 48(e)",
      typicalRange: "+10% or +20% ITC",
    } as HelpText,

    ptcRatePerMWh: {
      tooltip:
        "Production Tax Credit per MWh of qualified electricity production. " +
        "Indexed annually for inflation by the IRS.",
      source: "IRS Notice (annual inflation adjustment); IRC Section 45/45Y",
      sourceYear: "2024",
      typicalRange: "2024 full rate: ~$27.50/MWh ($0.0275/kWh)",
    } as HelpText,

    ptcDurationYears: {
      tooltip:
        "PTC credit period from the placed-in-service date. " +
        "Credits are claimed annually on the project owner's federal tax return.",
      source: "IRC Section 45/45Y",
      typicalRange: "Fixed at 10 years",
    } as HelpText,

    macrsScheduleYears: {
      tooltip:
        "Modified Accelerated Cost Recovery System depreciation schedule. " +
        "5-year MACRS is standard for solar, wind, and BESS (with ITC). " +
        "7-year applies to BESS without ITC.",
      formula:
        "5-yr schedule: 20%, 32%, 19.2%, 11.52%, 11.52%, 5.76%",
      source: "IRC Section 168",
      notes:
        "Half-year convention applies. ITC-eligible property reduces depreciable basis by 50% of ITC.",
    } as HelpText,

    bonusDepreciationPercent: {
      tooltip:
        "First-year bonus depreciation as a percentage of depreciable basis. " +
        "Phase-down schedule: 2024: 60%, 2025: 40%, 2026: 20%, 2027+: 0%.",
      source: "Tax Cuts and Jobs Act 2017, as amended",
      typicalRange: "60% (2024), phasing down to 0% by 2027",
    } as HelpText,

    costSegregationEnabled: {
      tooltip:
        "Enable cost segregation to split the depreciable basis into multiple " +
        "MACRS recovery period tranches (5-year, 15-year, 20-year). A cost " +
        "segregation study reclassifies project components to shorter recovery " +
        "periods, accelerating depreciation and increasing present value of tax benefits.",
      source: "IRC Section 168; IRS Audit Techniques Guide for Cost Segregation",
      notes:
        "Cost segregation studies are performed by qualified engineers and CPAs. " +
        "The IRS has issued detailed guidance on proper classification of assets.",
    } as HelpText,

    personalPropertyPercent: {
      tooltip:
        "Percentage of depreciable basis classified as personal property (5-year MACRS). " +
        "Includes modules, inverters, racking, turbines, battery modules, and other " +
        "equipment that is not permanently affixed to a structure.",
      source: "IRC Section 168; IRS Cost Segregation ATG",
      typicalRange: "Solar: 60-80%, Wind: 55-75%, BESS: 70-85%",
    } as HelpText,

    landImprovementsPercent: {
      tooltip:
        "Percentage of depreciable basis classified as land improvements (15-year MACRS). " +
        "Includes access roads, fencing, grading, drainage, and landscaping.",
      source: "IRC Section 168; IRS Cost Segregation ATG",
      typicalRange: "10-25%",
    } as HelpText,

    structuresPercent: {
      tooltip:
        "Percentage of depreciable basis classified as structures (20-year MACRS). " +
        "Includes buildings, substations, control rooms, and other permanent structures.",
      source: "IRC Section 168; IRS Cost Segregation ATG",
      typicalRange: "5-15%",
    } as HelpText,

    federalTaxRatePercent: {
      tooltip:
        "Federal corporate income tax rate. Has been fixed at 21% since the " +
        "Tax Cuts and Jobs Act of 2017.",
      source: "IRC Section 11",
      typicalRange: "21%",
    } as HelpText,

    stateTaxRatePercent: {
      tooltip:
        "State corporate income tax rate. Varies by jurisdiction. " +
        "State taxes are deductible for federal income tax purposes.",
      source: "Tax Foundation State Business Tax Climate Index",
      sourceYear: "2024",
      typicalRange:
        "0% (TX, WY, NV, SD, WA) to 11.5% (NJ). Weighted average ~6%",
    } as HelpText,
  },

  // ---- Financing ----
  financing: {
    maxLeveragePercent: {
      tooltip:
        "Maximum debt as a percentage of total CapEx. Actual debt may be lower " +
        "if constrained by DSCR sizing.",
      source: "Industry underwriting standards",
      typicalRange:
        "50-70% for fully contracted projects; lower for merchant exposure",
    } as HelpText,

    targetDSCR: {
      tooltip:
        "Minimum Debt Service Coverage Ratio used for debt sizing. " +
        "Debt principal is sculpted or sized such that projected DSCR never falls " +
        "below this threshold.",
      formula: "DSCR = EBITDA / (Interest + Principal)",
      source: "Lender term sheets",
      typicalRange: "Solar: 1.30-1.40x, Wind: 1.35-1.45x, BESS: 1.40-1.50x",
    } as HelpText,

    interestRatePercent: {
      tooltip:
        "All-in cost of senior project debt including base rate (SOFR) and credit spread. " +
        "May be fixed via interest rate swap.",
      source: "Market data",
      sourceYear: "2024",
      typicalRange:
        "SOFR + 150-275 bps; 5.5-8.0% all-in depending on credit quality",
    } as HelpText,

    debtTenorYears: {
      tooltip:
        "Senior debt maturity from financial close. May be structured as " +
        "fully amortizing term loan or mini-perm with refinancing.",
      source: "Lender standards",
      typicalRange: "Mini-perm: 5-7 yrs, Fully amortizing: 15-18 yrs",
    } as HelpText,

    cashSweepPercent: {
      tooltip:
        "Percentage of excess cash flow used to prepay outstanding debt principal. " +
        "Activated when DSCR exceeds a threshold defined in the credit agreement.",
      source: "Credit agreement terms",
      typicalRange: "50-75%",
    } as HelpText,

    reserveMonths: {
      tooltip:
        "Debt Service Reserve Account (DSRA) size expressed as months of upcoming " +
        "debt service. Funded at financial close from CapEx proceeds.",
      source: "Standard credit agreement terms",
      typicalRange: "6 months of debt service",
    } as HelpText,
  },

  // ---- Tax Equity ----
  taxEquity: {
    enabled: {
      tooltip:
        "Enable the partnership flip tax equity structure. Tax equity is the " +
        "dominant financing mechanism for U.S. renewable energy projects, " +
        "monetizing ITC/PTC and MACRS depreciation through a partnership allocation.",
      source: "Norton Rose Fulbright U.S. Tax Equity Guide",
      sourceYear: "2024",
      notes: "Approximately 90% of U.S. renewable projects use tax equity financing.",
    } as HelpText,

    contributionPercent: {
      tooltip:
        "Tax equity investor contribution as a percentage of total project CapEx. " +
        "Sized to achieve the investor's target after-tax yield.",
      source: "Industry pricing",
      typicalRange: "35-50% of project cost, depending on ITC/PTC value",
    } as HelpText,

    targetReturnPercent: {
      tooltip:
        "Tax equity investor target after-tax internal rate of return. " +
        "Incorporates tax benefits (ITC/PTC, MACRS) and cash distributions.",
      source: "Market data",
      sourceYear: "2024",
      typicalRange: "6.0-8.5%; higher in elevated rate environments",
    } as HelpText,

    preFlipTaxAllocPercent: {
      tooltip:
        "Pre-flip allocation percentage of all tax items (ITC, depreciation, " +
        "taxable income/loss) to the tax equity investor.",
      source: "Partnership agreement terms",
      typicalRange: "99% (standard)",
    } as HelpText,

    preFlipCashAllocPercent: {
      tooltip:
        "Pre-flip allocation percentage of distributable cash to the tax equity investor. " +
        "Kept low to maximize sponsor cash distributions during the flip period.",
      source: "Partnership agreement terms",
      typicalRange: "5-10%",
    } as HelpText,

    postFlipTaxAllocPercent: {
      tooltip:
        "Post-flip allocation percentage of tax items to the tax equity investor. " +
        "After the flip, the tax equity investor retains a residual interest.",
      source: "Partnership agreement terms",
      typicalRange: "5% (standard)",
    } as HelpText,

    postFlipCashAllocPercent: {
      tooltip:
        "Post-flip allocation percentage of distributable cash to the tax equity investor. " +
        "Sponsor receives the majority of cash after the flip.",
      source: "Partnership agreement terms",
      typicalRange: "5% (standard)",
    } as HelpText,

    flipYear: {
      tooltip:
        "Year in which the partnership flip occurs and the tax equity investor " +
        "achieves its target return. After the flip, allocation ratios shift " +
        "to favor the sponsor.",
      typicalRange: "ITC projects: Year 5-8, PTC projects: Year 8-10",
      notes: "Calculated iteratively; the model input serves as an initial estimate.",
    } as HelpText,

    phases: {
      tooltip:
        "Partnership phase structure. 'Simple' uses a 2-phase pre-flip/post-flip model. " +
        "'Detailed' adds Construction (Year 0) and Sweep (transition) phases for " +
        "a full 4-phase partnership flip structure.",
      source: "Norton Rose Fulbright U.S. Tax Equity Guide",
      sourceYear: "2024",
      notes:
        "Detailed mode is recommended for ITC projects where construction-period " +
        "allocations and sweep mechanics materially affect investor returns.",
    } as HelpText,

    constructionTaxAllocPercent: {
      tooltip:
        "Construction-phase allocation of tax items (ITC, depreciation) to the " +
        "tax equity investor. The ITC is allocated during this phase.",
      source: "Partnership agreement terms",
      typicalRange: "99% (standard)",
    } as HelpText,

    constructionCashAllocPercent: {
      tooltip:
        "Construction-phase allocation of distributable cash to the tax equity investor. " +
        "Typically higher than pre-flip since the project is not yet generating full revenue.",
      source: "Partnership agreement terms",
      typicalRange: "10-30%",
    } as HelpText,

    sweepTaxAllocPercent: {
      tooltip:
        "Sweep-phase allocation of tax items to the tax equity investor. " +
        "Applies between the flip target year and the actual flip, when " +
        "returns are transitioning between pre-flip and post-flip levels.",
      source: "Partnership agreement terms",
      typicalRange: "50-95%",
    } as HelpText,

    sweepCashAllocPercent: {
      tooltip:
        "Sweep-phase allocation of distributable cash to the tax equity investor. " +
        "Cash sweep accelerates tax equity investor buydown during the transition period.",
      source: "Partnership agreement terms",
      typicalRange: "50-90%",
    } as HelpText,

    sweepDurationYears: {
      tooltip:
        "Number of years for the sweep phase between the flip target and " +
        "the actual partnership flip. Longer sweeps reduce residual risk for the investor.",
      typicalRange: "1-3 years",
    } as HelpText,
  },

  // ---- General ----
  general: {
    discountRatePercent: {
      tooltip:
        "Discount rate used for NPV and LCOE calculations. " +
        "Represents the weighted average cost of capital or the investor's " +
        "opportunity cost of capital.",
      source: "NREL Annual Technology Baseline WACC assumptions",
      sourceYear: "2024",
      typicalRange: "7-10% nominal",
    } as HelpText,

    inflationRatePercent: {
      tooltip:
        "Long-term inflation assumption applied to escalating costs and revenues. " +
        "Also used for PTC inflation adjustments.",
      source: "Federal Reserve target; Bureau of Labor Statistics CPI data",
      typicalRange: "2.0-3.0%; NREL ATB uses 2.5%",
    } as HelpText,
  },
} as const;

// ---------------------------------------------------------------------------
// 2. KPI HELP -- Dashboard KPI card descriptions
// ---------------------------------------------------------------------------

export const KPI_HELP: Record<string, HelpText> = {
  leveredIrr: {
    tooltip:
      "Return on sponsor equity after debt service and tax equity distributions. " +
      "The primary return metric for equity investors evaluating a project.",
    formula:
      "IRR of [\u2212Sponsor Equity, Sponsor Cash Year 1, Year 2, \u2026 Year N]",
    typicalRange: "8-15%",
    notes:
      "Higher leverage amplifies returns but increases risk. " +
      "Sensitive to CapEx, capacity factor, and PPA price.",
  },

  unleveredIrr: {
    tooltip:
      "Return on total project cost before financing effects. " +
      "Measures inherent project quality independent of capital structure.",
    formula:
      "IRR of [\u2212Total CapEx, EBITDA Year 1, Year 2, \u2026 Year N]",
    typicalRange: "6-10%",
    notes: "Also called Project IRR. Independent of leverage and tax equity structure.",
  },

  npv: {
    tooltip:
      "Net present value of all project cash flows discounted at the specified " +
      "discount rate, minus the initial investment.",
    formula:
      "NPV = \u03a3(Cash Flow_t / (1 + r)^t) \u2212 Initial Investment",
    source: "Calculated at user-defined discount rate",
  },

  lcoe: {
    tooltip:
      "Levelized Cost of Energy \u2014 the constant per-MWh price that, if received " +
      "over the project life, would yield a net present value of zero. " +
      "Enables comparison across technologies and vintages.",
    formula: "LCOE = \u03a3(Discounted Costs) / \u03a3(Discounted Energy)",
    source: "NREL Annual Technology Baseline methodology",
    sourceYear: "2024",
    typicalRange:
      "Solar: $24-96/MWh, Wind: $24-75/MWh (unsubsidized, 2024 dollars)",
  },

  dscrMin: {
    tooltip:
      "Minimum Debt Service Coverage Ratio across all debt service periods. " +
      "The binding constraint for debt sizing and lender credit approval.",
    formula: "DSCR = EBITDA / (Interest + Principal)",
    typicalRange:
      "Lender requirement: >1.20-1.50x depending on technology and contract structure",
  },

  dscrAvg: {
    tooltip:
      "Average DSCR over the debt tenor. Provides a measure of overall debt " +
      "service headroom beyond the minimum coverage period.",
    typicalRange: "1.30-1.50x",
  },

  paybackYears: {
    tooltip:
      "Years until cumulative sponsor cash distributions equal the initial equity " +
      "investment. Does not account for the time value of money.",
    typicalRange: "Solar: 6-10 yrs, Wind: 7-12 yrs, BESS: 5-8 yrs",
  },

  totalCapex: {
    tooltip:
      "All-in project cost including hard costs, soft costs, contingency reserve, " +
      "and construction-period financing costs.",
  },

  totalEquityRequired: {
    tooltip:
      "Sponsor's cash equity contribution required at financial close, after " +
      "accounting for senior debt proceeds and tax equity contributions.",
    formula:
      "Sponsor Equity = Total CapEx \u2212 Debt Proceeds \u2212 Tax Equity Contribution",
  },

  wacc: {
    tooltip:
      "Weighted Average Cost of Capital \u2014 the blended cost of all capital " +
      "sources weighted by their proportion in the capital stack.",
    formula:
      "WACC = w_d \u00d7 k_d \u00d7 (1 \u2212 t) + w_te \u00d7 k_te + w_e \u00d7 k_e",
    notes:
      "Uses after-tax cost of debt. Combined tax rate = Federal + State \u00d7 (1 \u2212 Federal). " +
      "Cost of equity proxied by the user-defined discount rate.",
  },
};

// ---------------------------------------------------------------------------
// 3. SECTION HELP -- Accordion section header descriptions
// ---------------------------------------------------------------------------

export const SECTION_HELP: Record<string, HelpText> = {
  project: {
    tooltip:
      "Core project parameters that define the scope, scale, and timeline " +
      "of the financial model.",
  },

  capex: {
    tooltip:
      "Capital expenditures for project construction. All costs entered in " +
      "$/W (per Watt) of nameplate DC capacity unless otherwise noted.",
    source: "NREL Annual Technology Baseline; EIA Electric Generator Cost Data",
    sourceYear: "2024",
  },

  opex: {
    tooltip:
      "Annual operating expenses in $/kW-yr (per kilowatt per year) of nameplate " +
      "capacity, escalated annually at the specified escalation rate.",
    source: "NREL Annual Technology Baseline",
    sourceYear: "2024",
  },

  revenue: {
    tooltip:
      "Revenue assumptions across multiple streams. Revenue modeling follows " +
      "LBNL and industry standard methodologies for contracted and merchant sales.",
    source: "LBNL Market Reports; ISO/RTO market data",
    sourceYear: "2024",
  },

  production: {
    tooltip:
      "Energy production parameters. Capacity factor represents the P50 " +
      "(median expected) annual energy output as a fraction of theoretical maximum.",
    source: "NREL Annual Technology Baseline",
    sourceYear: "2024",
  },

  financing: {
    tooltip:
      "Senior debt parameters. Debt is sized to the lesser of maximum leverage " +
      "and the amount that maintains minimum DSCR coverage across all periods.",
    source: "Industry lending standards",
    sourceYear: "2024",
  },

  tax: {
    tooltip:
      "Federal tax incentives under the Inflation Reduction Act (IRA, August 2022). " +
      "ITC and PTC rates shown reflect prevailing wage and registered apprenticeship " +
      "compliance (full rate). Adders are additive to the base rate.",
    source: "IRC Sections 45/45Y, 48/48E; IRS guidance",
    sourceYear: "2024",
  },

  taxEquity: {
    tooltip:
      "Partnership flip tax equity structure \u2014 the dominant financing mechanism " +
      "for U.S. renewable energy. Tax equity monetizes ITC/PTC and MACRS depreciation " +
      "through a partnership allocation that flips upon achieving the investor's target return.",
    source: "Norton Rose Fulbright U.S. Tax Equity Guide",
    sourceYear: "2024",
  },

  general: {
    tooltip:
      "Discount rate and inflation assumptions used in NPV, LCOE, revenue escalation, " +
      "and OpEx escalation calculations.",
    source: "NREL Annual Technology Baseline financial assumptions",
    sourceYear: "2024",
  },
};

// ---------------------------------------------------------------------------
// 4. CHART HELP -- Visualization descriptions and methodology
// ---------------------------------------------------------------------------

export const CHART_HELP: Record<string, HelpText> = {
  cashFlowWaterfall: {
    tooltip:
      "Average annual cash flow cascade for the first 10 operating years. " +
      "Each bar represents a component of the payment waterfall \u2014 the " +
      "contractual priority governing how project revenue is distributed " +
      "to stakeholders, from senior debt service down to sponsor equity.",
  },

  capitalStructureWaterfall: {
    tooltip:
      "Sources and uses of capital at financial close. Sources show where " +
      "the money comes from (tax equity, senior debt, sponsor equity). " +
      "Uses show where the money goes (construction, interconnection, " +
      "development, reserves, financing costs).",
  },

  taxBenefitWaterfall: {
    tooltip:
      "Total value of federal tax benefits available to the project, including " +
      "Investment Tax Credit or Production Tax Credits and accelerated MACRS " +
      "depreciation. Shows how tax benefits are allocated between tax equity " +
      "and sponsor.",
  },

  annualCashflow: {
    tooltip:
      "Annual stacked bar chart showing revenue (positive bars), operating " +
      "expenses and debt service (negative bars), with a line overlay for " +
      "net sponsor cash distributions over the full project life.",
  },

  debtBalance: {
    tooltip:
      "Outstanding senior debt balance declining over the debt tenor as " +
      "principal amortizes through scheduled payments and any cash sweep " +
      "prepayments.",
  },

  energyProduction: {
    tooltip:
      "Annual energy output declining over the project life due to degradation.",
    formula:
      "Year 1 = Nameplate \u00d7 CF \u00d7 8,760 hrs; " +
      "Year N = Year (N\u22121) \u00d7 (1 \u2212 degradation rate)",
  },

  revenueBreakdown: {
    tooltip:
      "Composition of annual revenue by source: PPA (contracted), merchant " +
      "(market-priced), RECs, capacity payments, and BESS-specific revenue " +
      "streams (arbitrage, ancillary services). Shows how revenue mix may " +
      "shift as PPA contracts expire.",
  },

  tornado: {
    tooltip:
      "Sensitivity analysis showing how \u00b115% variation in each input " +
      "parameter affects the project's Levered IRR. Wider bars indicate " +
      "greater sensitivity \u2014 these are the parameters that matter most " +
      "for the investment decision.",
  },

  scenarios: {
    tooltip:
      "Comparison of three scenarios: Base (current inputs), Upside (favorable " +
      "assumptions), and Downside (stressed assumptions). Quantifies the range " +
      "of possible outcomes to support investment committee decision-making.",
  },

  irrWalk: {
    tooltip:
      "Decomposes levered IRR into component contributions from leverage, " +
      "tax credits, depreciation, and tax equity. Shows how each factor " +
      "drives overall sponsor returns from the unlevered base.",
  },

  monteCarlo: {
    tooltip:
      "Runs hundreds of randomized scenarios to estimate the probability " +
      "distribution of returns. Each iteration samples key input parameters " +
      "from their uncertainty ranges and records the resulting financial " +
      "metrics, producing histograms and confidence intervals.",
  },
};
