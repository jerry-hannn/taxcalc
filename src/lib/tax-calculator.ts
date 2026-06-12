import { TaxCalculatorInputs, CalculationResult, TaxBracket, RSUSchedule } from "../types";
import { TAX_DATA } from "../data/tax-data";

/**
 * Calculates progressive tax based on brackets.
 */
function calculateProgressiveTax(income: number, brackets: TaxBracket[]): number {
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const currentBracket = brackets[i];
    const nextBracket = brackets[i + 1];
    const upperLimit = nextBracket ? nextBracket.threshold : Infinity;

    if (income > currentBracket.threshold) {
      const taxableInThisBracket = Math.min(income, upperLimit) - currentBracket.threshold;
      tax += taxableInThisBracket * currentBracket.rate;
    } else {
      break;
    }
  }
  return tax;
}

/**
 * Pro-rates annual salary based on start date and tax year.
 */
function calculateProRatedSalary(baseSalary: number, startDate: string, taxYear: number): number {
  const [sYear, sMonth, sDay] = startDate.split('-').map(Number);
  const start = Date.UTC(sYear, sMonth - 1, sDay);
  const yearStart = Date.UTC(taxYear, 0, 1);
  const yearEnd = Date.UTC(taxYear + 1, 0, 1);

  if (start >= yearEnd) return 0;
  if (start <= yearStart) return baseSalary;

  const totalMsInYear = yearEnd - yearStart;
  const msWorked = yearEnd - start;

  return (baseSalary * msWorked) / totalMsInYear;
}

/**
 * Resolves an RSU schedule into total shares vesting in a specific year.
 */
function resolveRSUVestsForYear(schedule: RSUSchedule, taxYear: number): number {
  const [sYear, sMonth, sDay] = schedule.startDate.split('-').map(Number);
  const startDate = new Date(sYear, sMonth - 1, sDay);

  const totalShares = schedule.grantAmount / (schedule.grantPrice || 1);
  const customPercentages = schedule.customPercentages || [25, 25, 25, 25];

  let totalSharesInYear = 0;
  const totalMonths = schedule.vestingDurationYears * 12;

  for (let m = 1; m <= totalMonths; m++) {
    const vestDate = new Date(startDate);
    vestDate.setMonth(vestDate.getMonth() + m);

    if (m < schedule.cliffMonths) continue;

    const isCorrectYear = vestDate.getFullYear() === taxYear;
    if (!isCorrectYear) continue;

    // Determine which vesting year we are in (1-indexed)
    const vestingYear = Math.ceil(m / 12);
    const yearPercentage = customPercentages[vestingYear - 1] ?? (100 / schedule.vestingDurationYears);
    const sharesInThisYear = totalShares * (yearPercentage / 100);

    if (m === schedule.cliffMonths) {
      // At cliff, we get all shares accrued so far. 
      // This is tricky with custom percentages. 
      // Simplified: sum up the percentages for all months up to the cliff.
      let cliffShares = 0;
      for (let i = 1; i <= schedule.cliffMonths; i++) {
        const vYear = Math.ceil(i / 12);
        const vYearPerc = customPercentages[vYear - 1] ?? (100 / schedule.vestingDurationYears);
        cliffShares += (totalShares * (vYearPerc / 100)) / 12;
      }
      totalSharesInYear += cliffShares;
    } else {
      // After cliff, check if it's a vest occasion based on schedule
      const sharesPerMonthInThisYear = sharesInThisYear / 12;
      
      if (schedule.vestingSchedule === 'monthly') {
        totalSharesInYear += sharesPerMonthInThisYear;
      } else if (schedule.vestingSchedule === 'quarterly' && m % 3 === 0) {
        // Find how many months this quarterly vest covers (up to 3)
        // If m=15 and cliff=12, monthsSinceCliff=3. It's a vest.
        // It covers months 13, 14, 15.
        // We should probably just add 3 months worth of shares.
        totalSharesInYear += sharesPerMonthInThisYear * 3;
      } else if (schedule.vestingSchedule === 'yearly' && m % 12 === 0) {
        totalSharesInYear += sharesInThisYear;
      }
    }
  }

  return totalSharesInYear;
}

export function calculateTaxes(inputs: TaxCalculatorInputs): CalculationResult {
  const config = TAX_DATA[inputs.year];
  if (!config) {
    throw new Error(`Tax data for year ${inputs.year} not found.`);
  }

  // 1. Calculate Gross Income components
  const proRatedSalary = calculateProRatedSalary(inputs.income.baseSalary, inputs.income.startDate, inputs.year);
  
  const bonusIncome = inputs.income.bonuses
    .filter(b => new Date(b.date).getFullYear() === inputs.year)
    .reduce((sum, b) => sum + b.amount, 0);

  const rsuIncome = inputs.income.rsus.reduce((sum, r) => {
    const sharesThisYear = resolveRSUVestsForYear(r, inputs.year);
    const priceToUse = r.livePrice || 0;
    return sum + (sharesThisYear * priceToUse);
  }, 0);

  const grossIncome = proRatedSalary + bonusIncome + rsuIncome;

  // 2. Deductions
  const preTaxDeductions = 
    inputs.deductions.fourOhOneK + 
    inputs.deductions.hsa + 
    inputs.deductions.fsa + 
    inputs.deductions.healthInsurance;

  // 3. FICA Liability
  const ficaTaxableIncome = grossIncome - (inputs.deductions.hsa + inputs.deductions.fsa + inputs.deductions.healthInsurance);
  const socialSecurityTax = Math.min(ficaTaxableIncome, config.fica.socialSecurityLimit) * config.fica.socialSecurityRate;
  const standardMedicareTax = ficaTaxableIncome * config.fica.medicareRate;
  let additionalMedicareTax = 0;
  if (ficaTaxableIncome > config.fica.additionalMedicareThreshold) {
    additionalMedicareTax = (ficaTaxableIncome - config.fica.additionalMedicareThreshold) * config.fica.additionalMedicareRate;
  }
  const medicareTax = standardMedicareTax + additionalMedicareTax;

  // 4. Federal Liability
  const standardDeduction = config.standardDeduction[inputs.filingStatus];
  const taxableIncomeFederal = Math.max(0, grossIncome - preTaxDeductions - standardDeduction);
  const federalBrackets = config.federalBrackets[inputs.filingStatus] || config.federalBrackets['single'] || [];
  const federalIncomeTax = calculateProgressiveTax(taxableIncomeFederal, federalBrackets);

  // 5. State Liability
  const stateConfig = config.stateBrackets[inputs.state] || { single: [{ rate: 0, threshold: 0 }] };
  const stateBrackets = stateConfig[inputs.filingStatus] || stateConfig['single'] || [];
  const taxableIncomeState = Math.max(0, grossIncome - preTaxDeductions - standardDeduction);
  const stateIncomeTax = calculateProgressiveTax(taxableIncomeState, stateBrackets);

  // 6. Withholding Auto-Estimation
  // Federal Base Withholding: Calculate as if base salary (minus deductions) is the only income
  const baseTaxableFederal = Math.max(0, proRatedSalary - preTaxDeductions - standardDeduction);
  const baseFederalWithholding = calculateProgressiveTax(baseTaxableFederal, federalBrackets);
  
  // Supplemental Federal Withholding: 22% for Bonuses and RSUs
  const supplementalFederalWithholding = (bonusIncome + rsuIncome) * 0.22;
  const totalFederalWithholding = baseFederalWithholding + supplementalFederalWithholding;

  // State Withholding (Simplified Estimate)
  // Base state withholding
  const baseTaxableState = Math.max(0, proRatedSalary - preTaxDeductions - standardDeduction);
  const baseStateWithholding = calculateProgressiveTax(baseTaxableState, stateBrackets);
  // Supplemental state rate (using a common tech state estimate like CA ~10.23% or just the top bracket)
  const stateSupplementalRate = inputs.state === 'CA' ? 0.1023 : (stateBrackets[stateBrackets.length - 1]?.rate || 0);
  const supplementalStateWithholding = (bonusIncome + rsuIncome) * stateSupplementalRate;
  const totalStateWithholding = baseStateWithholding + supplementalStateWithholding;

  // Total Estimated Withholding
  const totalWithholdings = totalFederalWithholding + totalStateWithholding + socialSecurityTax + medicareTax;

  // 7. Final Results
  const totalTaxLiability = federalIncomeTax + stateIncomeTax + socialSecurityTax + medicareTax;
  const owedOrRefunded = totalWithholdings - totalTaxLiability;
  const netPay = grossIncome - totalTaxLiability - preTaxDeductions;

  return {
    grossIncome,
    taxableIncome: taxableIncomeFederal,
    taxBreakdown: {
      federalIncomeTax,
      stateIncomeTax,
      socialSecurityTax,
      medicareTax,
      totalTaxLiability,
      estimatedWithholdings: totalWithholdings,
    },
    netPay,
    owedOrRefunded,
    effectiveTaxRate: grossIncome > 0 ? totalTaxLiability / grossIncome : 0,
    marginalTaxRate: 0,
  };
}
