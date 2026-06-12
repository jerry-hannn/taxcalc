import { describe, it, expect } from 'vitest';
import { calculateTaxes } from './tax-calculator';
import { TaxCalculatorInputs } from '../types';

describe('tax-calculator V3', () => {
  it('calculates federal tax correctly for a basic $100k scenario in 2024', () => {
    const inputs: TaxCalculatorInputs = {
      year: 2024,
      filingStatus: 'single',
      state: 'WA',
      income: {
        baseSalary: 100000,
        startDate: '2024-01-01',
        bonuses: [],
        rsus: [],
      },
      deductions: {
        fourOhOneK: 0,
        hsa: 0,
        fsa: 0,
        healthInsurance: 0,
        esppContributionRate: 0,
      },
    };

    const result = calculateTaxes(inputs);
    expect(result.taxBreakdown.federalIncomeTax).toBeCloseTo(13841, 0);
    expect(result.grossIncome).toBe(100000);
  });

  it('correctly resolves 38/32/20/10 RSU vesting in Year 1 (with 2023 start)', () => {
    const inputs: TaxCalculatorInputs = {
      year: 2024,
      filingStatus: 'single',
      state: 'WA',
      income: {
        baseSalary: 0,
        startDate: '2023-01-01',
        bonuses: [],
        rsus: [{
          ticker: 'TEST',
          grantAmount: 100000,
          grantPrice: 100, // 1000 shares
          vestingSchedule: 'quarterly',
          startDate: '2023-01-01',
          vestingDurationYears: 4,
          cliffMonths: 12,
          customPercentages: [38, 32, 20, 10],
          livePrice: 150, // Value at vest
        }],
      },
      deductions: { fourOhOneK: 0, hsa: 0, fsa: 0, healthInsurance: 0, esppContributionRate: 0 },
    };

    const result = calculateTaxes(inputs);
    
    // In year 2024: 
    // Start 2023-01-01. 
    // m=12 is 2024-01-01 (Jan 1 2024). This is the cliff.
    // Cliff shares = percentages for m=1..12. 
    // m=1..12 are in Year 1. Year 1 perc = 38%.
    // So cliff = 38% of 1000 = 380 shares.
    // m=15, 18, 21 are also in 2024. 
    // These are in Year 2 (m > 12). Year 2 perc = 32%.
    // Each quarterly vest in Year 2 = (32% of 1000) / 4 = 80 shares.
    // Total in 2024 = 380 (cliff) + 80*3 = 380 + 240 = 620 shares.
    // Income = 620 * 150 = 93,000.
    expect(result.grossIncome).toBe(93000);
  });
});
