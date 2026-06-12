export type FilingStatus = 'single' | 'married_jointly' | 'married_separately' | 'head_of_household';
export type VestingSchedule = 'monthly' | 'quarterly' | 'yearly';

export interface TaxBracket {
  rate: number;
  threshold: number;
}

export interface FicaRates {
  socialSecurityRate: number;
  socialSecurityLimit: number;
  medicareRate: number;
  additionalMedicareRate: number;
  additionalMedicareThreshold: number;
}

export interface TaxYearConfig {
  year: number;
  federalBrackets: Partial<Record<FilingStatus, TaxBracket[]>>;
  standardDeduction: Record<FilingStatus, number>;
  fica: FicaRates;
  stateBrackets: Record<string, Partial<Record<FilingStatus, TaxBracket[]>>>;
}

export interface RSUSchedule {
  ticker: string;
  grantAmount: number; // Total dollar amount of grant (e.g. $100,000)
  grantPrice: number;  // Stock price at grant date
  vestingSchedule: VestingSchedule;
  startDate: string; // ISO date string for when vesting starts
  vestingDurationYears: number;
  cliffMonths: number;
  customPercentages?: number[]; // Percentage per year, e.g. [38, 32, 20, 10]
  livePrice?: number; // Fetched current stock price
}

export interface IncomeInputs {
  baseSalary: number;
  startDate: string; // ISO date string
  bonuses: { amount: number; date: string }[];
  rsus: RSUSchedule[];
}

export interface DeductionInputs {
  fourOhOneK: number;
  hsa: number;
  fsa: number;
  healthInsurance: number;
  esppContributionRate: number; // as a percentage
}

export interface TaxCalculatorInputs {
  year: number;
  filingStatus: FilingStatus;
  state: string;
  income: IncomeInputs;
  deductions: DeductionInputs;
}

export interface TaxBreakdown {
  federalIncomeTax: number;
  stateIncomeTax: number;
  socialSecurityTax: number;
  medicareTax: number;
  totalTaxLiability: number;
  estimatedWithholdings: number;
}

export interface CalculationResult {
  grossIncome: number;
  taxableIncome: number;
  taxBreakdown: TaxBreakdown;
  netPay: number;
  owedOrRefunded: number; // Positive for refund, negative for owed
  effectiveTaxRate: number;
  marginalTaxRate: number;
}
