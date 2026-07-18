import { CustomerRecord, ColumnMapping } from '../types';

export interface CohortRetentionRow {
  cohortName: string;      // e.g. "2023-01"
  cohortSize: number;      // Number of customers who joined in this cohort
  retentionRates: number[]; // Percentage of customers still active (0 to 100) at Month index
  activeCounts: number[];   // Number of active customers at Month index
  eligibleCounts: number[]; // Number of eligible customers at Month index (denominator)
}

/**
 * Computes months between two dates.
 */
export const getMonthsBetween = (d1: Date, d2: Date): number => {
  return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
};

/**
 * Generates the cohort retention grid from the cleaned customer records.
 */
export const generateCohortData = (
  data: CustomerRecord[],
  mapping: ColumnMapping,
  maxMonths: number = 12
): CohortRetentionRow[] => {
  if (data.length === 0) return [];

  // Determine standard anchor date (July 2026 or max date in dataset if provided)
  let anchorDate = new Date(2026, 6, 1); // July 1, 2026

  // If signup date column exists, try to find the max date in the dataset to use as anchor
  let hasRealDates = false;
  if (mapping.signupDate) {
    const dates = data
      .map(row => row[mapping.signupDate] ? new Date(row[mapping.signupDate]) : null)
      .filter((d): d is Date => d !== null && !isNaN(d.getTime()));

    if (dates.length > 0) {
      hasRealDates = true;
      // Set anchor as the first day of the month after the latest signup date
      const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
      anchorDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 1);
    }
  }

  // 1. Assign each customer a signup month and observation window
  interface CustomerCohortInfo {
    record: CustomerRecord;
    signupMonthStr: string; // YYYY-MM
    tenure: number;
    observationWindow: number; // Max possible months they could have been active in dataset
    isChurned: boolean;
  }

  const customerInfos: CustomerCohortInfo[] = data.map((row) => {
    const isChurned = !!row.__isChurned;
    const tenure = Number(row.__tenure || 0);

    let signupMonthStr = '';
    let observationWindow = tenure;

    if (hasRealDates && mapping.signupDate && row[mapping.signupDate]) {
      const signupDate = new Date(row[mapping.signupDate]);
      if (!isNaN(signupDate.getTime())) {
        const year = signupDate.getFullYear();
        const month = String(signupDate.getMonth() + 1).padStart(2, '0');
        signupMonthStr = `${year}-${month}`;
        
        // Window is the elapsed months from signup to the anchor date
        const diff = getMonthsBetween(signupDate, anchorDate);
        observationWindow = Math.max(tenure, diff);
      }
    }

    // Fallback: If signup date is missing/invalid, simulate based on tenure
    if (!signupMonthStr) {
      const simulatedSignupDate = new Date(
        anchorDate.getFullYear(),
        anchorDate.getMonth() - tenure,
        1
      );
      const year = simulatedSignupDate.getFullYear();
      const month = String(simulatedSignupDate.getMonth() + 1).padStart(2, '0');
      signupMonthStr = `${year}-${month}`;
      observationWindow = tenure;
    }

    return {
      record: row,
      signupMonthStr,
      tenure,
      observationWindow,
      isChurned,
    };
  });

  // 2. Group customers by signup month
  const cohortGroups: Record<string, CustomerCohortInfo[]> = {};
  customerInfos.forEach((info) => {
    const key = info.signupMonthStr;
    if (!cohortGroups[key]) {
      cohortGroups[key] = [];
    }
    cohortGroups[key].push(info);
  });

  // Get sorted list of cohort names chronologically
  const sortedCohortNames = Object.keys(cohortGroups).sort();

  // 3. For each cohort, calculate survival rates for Month 0, 1, 2, ... maxMonths
  const cohortRows: CohortRetentionRow[] = sortedCohortNames.map((cohortName) => {
    const cohortCustomers = cohortGroups[cohortName];
    const cohortSize = cohortCustomers.length;

    const retentionRates: number[] = [];
    const activeCounts: number[] = [];
    const eligibleCounts: number[] = [];

    for (let m = 0; m <= maxMonths; m++) {
      let eligible = 0;
      let active = 0;

      cohortCustomers.forEach((c) => {
        // A customer is eligible for Month m if their observation window is >= m
        if (c.observationWindow >= m) {
          eligible++;
          
          // A customer is active at Month m if:
          // - they did not churn (active today)
          // - OR they did churn, but survived past Month m (tenure > m)
          if (!c.isChurned) {
            // If they are active and their tenure is >= m, they are active
            if (c.tenure >= m) {
              active++;
            }
          } else {
            // If they churned, they were active for months index < tenure
            // Example: tenure = 3 means they completed 3 months (Month 0, 1, 2)
            // They churned in the 4th month (Month 3).
            if (c.tenure > m) {
              active++;
            }
          }
        }
      });

      eligibleCounts.push(eligible);
      activeCounts.push(active);

      const rate = eligible > 0 ? (active / eligible) * 100 : 0;
      retentionRates.push(Number(rate.toFixed(1)));
    }

    return {
      cohortName,
      cohortSize,
      retentionRates,
      activeCounts,
      eligibleCounts,
    };
  });

  return cohortRows;
};
