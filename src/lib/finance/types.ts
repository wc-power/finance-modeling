export type Technology = "solar" | "wind" | "bess";

export interface ProjectInputs {
  technology: Technology;
  nameplateMW: number;
  projectLifeYears: number;
  constructionMonths: number;
}

export type ProductionConfidenceLevel = "P50" | "P75" | "P90" | "P95" | "P99";

export interface EnergyInputs {
  capacityFactorPercent: number; // 0-100
  annualDegradationPercent: number; // e.g., 0.5
  bessDurationHours: number; // BESS only, default 4
  bessCyclesPerDay: number; // BESS only, default 1
  bessRoundTripEfficiency: number; // BESS only, 0-1, default 0.85
  productionConfidenceLevel: ProductionConfidenceLevel;
  interannualVariabilityPercent: number; // e.g., 5 for solar
}

export interface RevenueInputs {
  ppaPricePerMWh: number;
  ppaEscalatorPercent: number;
  ppaTenorYears: number;
  merchantPricePerMWh: number;
  merchantFractionPercent: number; // 0-100
  merchantEscalatorPercent: number; // e.g., 2
  merchantHaircutPercent: number; // e.g., 10
  recPricePerMWh: number;
  recEscalatorPercent: number;
  capacityPricePerKWMonth: number;
  capacityEscalatorPercent: number; // e.g., 2
  effectiveCapacityPercent: number; // 0-100
  bessArbitrageRevenuePerKWYear: number;
  bessAncillaryRevenuePerKWYear: number;
  // BESS Tolling Agreement
  bessTollingEnabled: boolean;
  bessTollingFeePerKWMonth: number;        // $/kW-mo fixed capacity payment
  bessTollingEscalatorPercent: number;      // annual escalation, e.g., 2
  bessTollingTenorYears: number;            // contract duration, e.g., 12
  bessTollingVariableOMPerMWh: number;      // variable O&M pass-through $/MWh
  bessTollingAvailabilityPercent: number;   // guaranteed availability, e.g., 95
  bessTollingPenaltyPerKWMonth: number;     // penalty for underperformance $/kW-mo shortfall
  // Price curves (alternative to flat escalation)
  usePriceCurves: boolean;
  merchantPriceCurve: number[];        // $/MWh per year, length = projectLifeYears
  recPriceCurve: number[];             // $/MWh per year
  capacityPriceCurve: number[];        // $/kW-mo per year
}

export type ConstructionLoanDrawCurve = "linear" | "s-curve" | "front-loaded";

export interface CapExInputs {
  // Solar
  modules: number; // $/W
  inverters: number;
  racking: number;
  // Wind
  turbines: number;
  towers: number;
  // BESS
  batteryModules: number;
  powerConversionSystem: number;
  // Common
  balanceOfSystem: number;
  interconnection: number;
  development: number;
  contingencyPercent: number; // e.g., 5
  constructionFinancingRate: number; // e.g., 6
  // Construction Loan (detailed model)
  constructionLoanEnabled: boolean;
  constructionLoanBaseRatePercent: number;       // SOFR, default 4.5
  constructionLoanSpreadBps: number;              // default 200
  constructionLoanCommitmentFeePercent: number;   // default 0.50
  constructionLoanDrawCurve: ConstructionLoanDrawCurve;
}

export interface OpExInputs {
  omPerKWYear: number;
  insurancePerKWYear: number;
  landLeasePerKWYear: number;
  assetManagementPerKWYear: number;
  propertyTaxPerKWYear: number;
  escalatorPercent: number; // e.g., 2.5
  omEscalatorPercent?: number;
  insuranceEscalatorPercent?: number;
  landLeaseEscalatorPercent?: number;
  assetManagementEscalatorPercent?: number;
  propertyTaxEscalatorPercent?: number;
  // Property tax methodology
  propertyTaxMethod: "flat" | "assessed-value";
  assessmentRatePercent: number;          // % of CapEx used as initial assessment
  assessmentDeclinePercent: number;       // annual decline in assessed value
  millRate: number;                       // property tax rate in mills (per $1,000)
  pilotEnabled: boolean;                  // Payment in Lieu of Taxes
  pilotAnnualPayment: number;             // fixed annual PILOT payment ($)
  pilotDurationYears: number;
  abatementPercent: number;               // % tax reduction
  abatementDurationYears: number;
  // BESS augmentation
  bessAugmentationEnabled: boolean;
  bessAugmentationIntervalYears: number;    // default 5
  bessAugmentationCostPerKWh: number;       // $/kWh per augmentation
  bessAugmentationEscalatorPercent: number;
  // BESS major refurbishment
  bessMajorRefurbishmentYear: number;       // e.g., 17
  bessMajorRefurbishmentCostPerKW: number;  // $/kW
  // Solar inverter replacement
  inverterReplacementEnabled: boolean;
  inverterReplacementYear: number;          // e.g., 12
  inverterReplacementCostPerKW: number;     // $/kW
}

export type TaxCreditType = "itc" | "ptc";

export interface TaxInputs {
  creditType: TaxCreditType;
  itcRatePercent: number; // e.g., 30
  itcDomesticContentAdder: number; // e.g., 10
  itcEnergyCommunityAdder: number;
  itcLowIncomeAdder: number;
  ptcRatePerMWh: number; // e.g., 27.5
  ptcDurationYears: number;
  ptcEscalatorPercent: number;
  macrsScheduleYears: 5 | 7;
  bonusDepreciationPercent: number; // e.g., 40
  costSegregationEnabled: boolean;
  personalPropertyPercent: number;   // 5yr MACRS (modules, inverters, etc.)
  landImprovementsPercent: number;   // 15yr MACRS (roads, fencing)
  structuresPercent: number;         // 20yr MACRS (buildings, substations)
  // remainder goes to primary macrsScheduleYears
  federalTaxRatePercent: number; // e.g., 21
  stateTaxRatePercent: number; // e.g., 6
}

export interface FinancingInputs {
  maxLeveragePercent: number; // e.g., 70
  targetDSCR: number; // e.g., 1.35
  interestRatePercent: number; // e.g., 6
  debtTenorYears: number; // e.g., 18
  amortizationType: "mortgage" | "sculpted";
  cashSweepPercent: number; // e.g., 75
  reserveMonths: number; // e.g., 6
}

export interface TaxEquityInputs {
  enabled: boolean;
  contributionPercent: number; // % of CapEx, e.g., 40
  targetReturnPercent: number; // after-tax, e.g., 7
  preFlipTaxAllocPercent: number; // e.g., 99
  preFlipCashAllocPercent: number; // e.g., 10
  postFlipTaxAllocPercent: number; // e.g., 5
  postFlipCashAllocPercent: number; // e.g., 5
  flipYear: number; // e.g., 6
  // 4-phase partnership structure
  phases: "simple" | "detailed";
  constructionTaxAllocPercent: number; // default 99
  constructionCashAllocPercent: number; // default 20
  sweepTaxAllocPercent: number; // default 50
  sweepCashAllocPercent: number; // default 50
  sweepDurationYears: number; // default 1
}

export interface GeneralInputs {
  discountRatePercent: number; // e.g., 8
  inflationRatePercent: number; // e.g., 2.5
}

export interface ModelInputs {
  project: ProjectInputs;
  energy: EnergyInputs;
  revenue: RevenueInputs;
  capex: CapExInputs;
  opex: OpExInputs;
  tax: TaxInputs;
  financing: FinancingInputs;
  taxEquity: TaxEquityInputs;
  general: GeneralInputs;
}

export interface AnnualCashFlow {
  year: number;
  revenue: number;
  opex: number;
  ebitda: number;
  debtInterest: number;
  debtPrincipal: number;
  debtService: number;
  reserveFunding: number;
  cashSweep: number;
  distributableCash: number;
  taxEquityCash: number;
  sponsorCash: number;
}

export interface CapExBreakdown {
  componentDetail: Record<string, number>;
  hardCosts: number;
  softCosts: number;
  contingency: number;
  constructionFinancing: number;
  totalCapex: number;
  perKW: number;
}

export interface DebtScheduleRow {
  year: number;
  beginningBalance: number;
  interest: number;
  principal: number;
  endingBalance: number;
  dscr: number;
}

export interface DepreciationRow {
  year: number;
  macrsRate: number;
  annualDepreciation: number;
  cumulativeDepreciation: number;
  bookValue: number;
  byTranche?: Record<string, number>;
}

export interface ReturnMetrics {
  leveredIrr: number;
  unleveredIrr: number;
  npv: number;
  lcoe: number;
  dscrMin: number;
  dscrAvg: number;
  paybackYears: number;
  discountedPaybackYears: number;
  cashOnCashReturn: number[];
  totalCapex: number;
  totalLifetimeRevenue: number;
  totalEquityRequired: number;
}

export interface WaterfallItem {
  label: string;
  value: number;
  type: "absolute" | "relative" | "total";
}

export interface WaterfallData {
  cashFlowWaterfall: WaterfallItem[];
  capitalStructureWaterfall: {
    sources: WaterfallItem[];
    uses: WaterfallItem[];
  };
  taxBenefitWaterfall: WaterfallItem[];
}

export interface ValidationCheck {
  id: string;
  category: "balance" | "constraint" | "warning";
  label: string;
  status: "pass" | "fail" | "warning";
  detail: string;
  value?: number;
  threshold?: number;
}

export interface ModelResults {
  annualProduction: number[];
  productionByPLevel?: Record<string, number>; // year-1 production at each P-level
  annualRevenue: {
    ppa: number[];
    merchant: number[];
    rec: number[];
    capacity: number[];
    bessArbitrage: number[];
    bessAncillary: number[];
    bessTolling: number[];
    total: number[];
  };
  capex: CapExBreakdown;
  annualOpex: {
    om: number[];
    insurance: number[];
    landLease: number[];
    assetManagement: number[];
    propertyTax: number[];
    augmentation: number[];
    total: number[];
  };
  annualCashFlows: AnnualCashFlow[];
  debtSchedule: DebtScheduleRow[];
  depreciationSchedule: DepreciationRow[];
  taxBenefits: {
    itcAmount: number;
    effectiveItcRate: number;
    ptcAnnual: number[];
    depreciableBasis: number;
    totalTaxShield: number[];
  };
  returns: ReturnMetrics;
  waterfall: WaterfallData;
  validation: ValidationCheck[];
}
