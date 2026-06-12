import { TaxYearConfig } from "../types";

export const TAX_DATA: Record<number, TaxYearConfig> = {
  2024: {
    year: 2024,
    federalBrackets: {
      single: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 11600 },
        { rate: 0.22, threshold: 47150 },
        { rate: 0.24, threshold: 100525 },
        { rate: 0.32, threshold: 191950 },
        { rate: 0.35, threshold: 243725 },
        { rate: 0.37, threshold: 609350 },
      ],
      married_jointly: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 23200 },
        { rate: 0.22, threshold: 94300 },
        { rate: 0.24, threshold: 201050 },
        { rate: 0.32, threshold: 383900 },
        { rate: 0.35, threshold: 487450 },
        { rate: 0.37, threshold: 731200 },
      ],
      married_separately: [],
      head_of_household: [],
    },
    standardDeduction: {
      single: 14600,
      married_jointly: 29200,
      married_separately: 14600,
      head_of_household: 21900,
    },
    fica: {
      socialSecurityRate: 0.062,
      socialSecurityLimit: 168600,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000,
    },
    stateBrackets: {
      CA: {
        single: [
          { rate: 0.01, threshold: 0 },
          { rate: 0.02, threshold: 10412 },
          { rate: 0.04, threshold: 24684 },
          { rate: 0.06, threshold: 38959 },
          { rate: 0.08, threshold: 54081 },
          { rate: 0.093, threshold: 68350 },
          { rate: 0.103, threshold: 349137 },
          { rate: 0.113, threshold: 418961 },
          { rate: 0.123, threshold: 698271 },
        ],
        married_jointly: [],
      },
      WA: {
        single: [{ rate: 0, threshold: 0 }],
        married_jointly: [{ rate: 0, threshold: 0 }],
      },
    },
  },
  2025: {
    year: 2025,
    federalBrackets: {
      single: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 11925 },
        { rate: 0.22, threshold: 48475 },
        { rate: 0.24, threshold: 103350 },
        { rate: 0.32, threshold: 197300 },
        { rate: 0.35, threshold: 250525 },
        { rate: 0.37, threshold: 626350 },
      ],
      married_jointly: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 23850 },
        { rate: 0.22, threshold: 96950 },
        { rate: 0.24, threshold: 206700 },
        { rate: 0.32, threshold: 394600 },
        { rate: 0.35, threshold: 501050 },
        { rate: 0.37, threshold: 751600 },
      ],
      married_separately: [],
      head_of_household: [],
    },
    standardDeduction: {
      single: 15000,
      married_jointly: 30000,
      married_separately: 15000,
      head_of_household: 22500,
    },
    fica: {
      socialSecurityRate: 0.062,
      socialSecurityLimit: 176100,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000,
    },
    stateBrackets: {
      CA: {
        single: [
          { rate: 0.01, threshold: 0 },
          { rate: 0.02, threshold: 10412 },
          { rate: 0.04, threshold: 24684 },
          { rate: 0.06, threshold: 38959 },
          { rate: 0.08, threshold: 54081 },
          { rate: 0.093, threshold: 68350 },
          { rate: 0.103, threshold: 349137 },
          { rate: 0.113, threshold: 418961 },
          { rate: 0.123, threshold: 698271 },
        ],
        married_jointly: [],
      },
      WA: {
        single: [{ rate: 0, threshold: 0 }],
        married_jointly: [{ rate: 0, threshold: 0 }],
      },
    },
  },
  2026: {
    year: 2026,
    federalBrackets: {
      single: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 12250 },
        { rate: 0.22, threshold: 49800 },
        { rate: 0.24, threshold: 106200 },
        { rate: 0.32, threshold: 202750 },
        { rate: 0.35, threshold: 257450 },
        { rate: 0.37, threshold: 643600 },
      ],
      married_jointly: [
        { rate: 0.1, threshold: 0 },
        { rate: 0.12, threshold: 24500 },
        { rate: 0.22, threshold: 99600 },
        { rate: 0.24, threshold: 212400 },
        { rate: 0.32, threshold: 405500 },
        { rate: 0.35, threshold: 514900 },
        { rate: 0.37, threshold: 772300 },
      ],
      married_separately: [],
      head_of_household: [],
    },
    standardDeduction: {
      single: 15400,
      married_jointly: 30800,
      married_separately: 15400,
      head_of_household: 23100,
    },
    fica: {
      socialSecurityRate: 0.062,
      socialSecurityLimit: 181200, // Estimated slight increase
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000,
    },
    stateBrackets: {
      CA: {
        single: [
          { rate: 0.01, threshold: 0 },
          { rate: 0.02, threshold: 10412 },
          { rate: 0.04, threshold: 24684 },
          { rate: 0.06, threshold: 38959 },
          { rate: 0.08, threshold: 54081 },
          { rate: 0.093, threshold: 68350 },
          { rate: 0.103, threshold: 349137 },
          { rate: 0.113, threshold: 418961 },
          { rate: 0.123, threshold: 698271 },
        ],
        married_jointly: [],
      },
      WA: {
        single: [{ rate: 0, threshold: 0 }],
        married_jointly: [{ rate: 0, threshold: 0 }],
      },
    },
  },
};
