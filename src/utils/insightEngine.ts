import { DashboardData, InsightItem, RecommendationItem } from '../types';

export interface ChurnDriver {
  columnName: string;
  displayName: string;
  segmentName: string;
  segmentSize: number;
  segmentChurnRate: number;
  overallChurnRate: number;
  excessChurn: number;
  monthlyRevenueLost: number;
}

/**
 * Computes ranked churn drivers based on "excess churned accounts" relative to baseline.
 */
export const calculateChurnDrivers = (data: DashboardData): ChurnDriver[] => {
  const drivers: ChurnDriver[] = [];
  const overallChurnRate = data.summary.churnRate;

  if (overallChurnRate === 0 || data.summary.totalCustomers === 0) return [];

  data.categoricalAnalysis.forEach((cat) => {
    cat.segments.forEach((seg) => {
      // Exclude tiny sample sizes (under 5 customers or < 1.5% of dataset) to prevent noise
      const minSize = Math.max(5, Math.ceil(data.summary.totalCustomers * 0.015));
      if (seg.total >= minSize) {
        const expectedChurn = seg.total * (overallChurnRate / 100);
        const excessChurn = seg.churnCount - expectedChurn;
        const monthlyRevenueLost = seg.churnCount * seg.avgMonthlyCharges;

        // Only include if it underperforms relative to baseline (excess churn > 0)
        if (excessChurn > 0.1) {
          drivers.push({
            columnName: cat.columnName,
            displayName: cat.displayName,
            segmentName: seg.name,
            segmentSize: seg.total,
            segmentChurnRate: seg.churnRate,
            overallChurnRate,
            excessChurn,
            monthlyRevenueLost,
          });
        }
      }
    });
  });

  // Sort descending by excess churn impact
  return drivers.sort((a, b) => b.excessChurn - a.excessChurn);
};

/**
 * Dynamically computes plain-language insights from parsed data.
 */
export const generateInsights = (data: DashboardData): InsightItem[] => {
  const insights: InsightItem[] = [];
  const { summary, tenureVsChurn } = data;

  if (summary.totalCustomers === 0) return insights;

  // 1. Overall Churn Insight
  insights.push({
    id: 'overall_churn',
    title: 'Baseline Churn Rate',
    text: `Your overall customer churn rate is ${summary.churnRate.toFixed(1)}%. Out of ${summary.totalCustomers.toLocaleString()} total customers analyzed, ${summary.churnedCustomers.toLocaleString()} have churned, leaving ${summary.activeCustomers.toLocaleString()} active accounts.`,
    type: summary.churnRate > 25 ? 'warning' : summary.churnRate > 15 ? 'info' : 'success',
    metric: `${summary.churnRate.toFixed(1)}% Churn`
  });

  // 2. Revenue Lost
  if (summary.totalMonthlyRevenueLost > 0) {
    insights.push({
      id: 'revenue_lost',
      title: 'Monthly Revenue Lost',
      text: `Lost accounts represent a Monthly Recurring Revenue (MRR) loss of $${summary.totalMonthlyRevenueLost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. This leak directly impacts cash flow and compounding growth.`,
      type: 'warning',
      metric: `$${summary.totalMonthlyRevenueLost.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo Lost`
    });
  }

  // 3. Early tenure cohort risk
  const earlyTenure = tenureVsChurn[0]; // 0-6 months
  if (earlyTenure && earlyTenure.churnRate > summary.churnRate) {
    insights.push({
      id: 'early_tenure_risk',
      title: 'Early Life Cycle Risk',
      text: `First 6 months are high-risk: customers churn at an elevated rate of ${earlyTenure.churnRate.toFixed(1)}% during this window. This points to potential onboarding friction or a failure to reach value-activation early.`,
      type: 'warning',
      metric: `${earlyTenure.churnRate.toFixed(0)}% Early Churn`
    });
  }

  // 4. Highlight the top churn driver
  const drivers = calculateChurnDrivers(data);
  if (drivers.length > 0) {
    const top = drivers[0];
    insights.push({
      id: 'top_segment_driver',
      title: `Critical Segment Leak: ${top.segmentName}`,
      text: `The "${top.segmentName}" segment in "${top.displayName}" is your largest churn driver. It is responsible for ${Math.round(top.excessChurn)} excess churned accounts, running a churn rate of ${top.segmentChurnRate.toFixed(1)}% (vs ${summary.churnRate.toFixed(1)}% baseline).`,
      type: 'warning',
      metric: `${top.segmentChurnRate.toFixed(0)}% Churn Rate`
    });
  }

  return insights;
};

/**
 * Generates specific, founder-targeted recommendations based on the top churn drivers.
 */
export const generateRecommendations = (data: DashboardData): RecommendationItem[] => {
  const recommendations: RecommendationItem[] = [];
  const drivers = calculateChurnDrivers(data);
  const { summary, tenureVsChurn } = data;

  if (summary.totalCustomers === 0) return [];

  // Build playbooks based on top drivers
  drivers.slice(0, 3).forEach((driver, idx) => {
    const pName = driver.displayName.toLowerCase();
    const sName = driver.segmentName.toLowerCase();

    if (pName.includes('contract') || sName.includes('month')) {
      recommendations.push({
        id: `rec_contract_${idx}`,
        title: `Migrate ${driver.segmentName} Accounts to Annual Subscriptions`,
        text: `Customers on "${driver.segmentName}" have a churn rate of ${driver.segmentChurnRate.toFixed(1)}% (baseline: ${driver.overallChurnRate.toFixed(1)}%), representing $${driver.monthlyRevenueLost.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo in lost revenue. Offer a targeted 15% discount campaign for annual commitment migrations to these accounts.`,
        impact: 'High',
        actionLabel: 'Deploy Upgrade Campaign'
      });
    } 
    else if (pName.includes('payment') || sName.includes('check') || sName.includes('manual')) {
      recommendations.push({
        id: `rec_payment_${idx}`,
        title: `Drive Auto-Pay Upgrades for ${driver.segmentName}`,
        text: `Manual billing with "${driver.segmentName}" leads to a churn rate of ${driver.segmentChurnRate.toFixed(1)}% due to passive invoice failure. Roll out an automated email flow offering a one-time $10 bill credit to customers who set up credit card or ACH auto-pay.`,
        impact: 'High',
        actionLabel: 'Configure Incentive Trigger'
      });
    } 
    else if (pName.includes('internet') || sName.includes('fiber') || sName.includes('dsl')) {
      recommendations.push({
        id: `rec_service_${idx}`,
        title: `Audit Service Quality & Satisfaction for ${driver.segmentName}`,
        text: `The Churn rate for "${driver.segmentName}" plans is abnormally high at ${driver.segmentChurnRate.toFixed(1)}% (overall baseline: ${driver.overallChurnRate.toFixed(1)}%). Trigger personal reachouts or post-support satisfaction surveys to isolate latency or hardware issues for this plan.`,
        impact: 'High',
        actionLabel: 'Launch Plan Satisfaction Survey'
      });
    }
    else {
      // General dynamic builder for other columns
      recommendations.push({
        id: `rec_dynamic_${idx}`,
        title: `Mitigate Elevated Churn in Segment: ${driver.segmentName}`,
        text: `Within "${driver.displayName}", the "${driver.segmentName}" segment is leaking accounts at a ${driver.segmentChurnRate.toFixed(1)}% rate (excess loss of ${Math.round(driver.excessChurn)} accounts). Audit this segment's customer journey, pricing tiers, or ticket volume.`,
        impact: driver.segmentChurnRate > driver.overallChurnRate * 1.5 ? 'High' : 'Medium',
        actionLabel: `Audit ${driver.segmentName} Flow`
      });
    }
  });

  // Early tenure cohort recommendations
  const earlyTenure = tenureVsChurn[0]; // 0-6 months
  if (earlyTenure && earlyTenure.churnRate > 20) {
    recommendations.push({
      id: 'rec_early_onboarding',
      title: 'Optimize Week 1 Activation Funnel',
      text: `With early lifecycle (0-6 months) churn at ${earlyTenure.churnRate.toFixed(1)}%, customer drop-off is concentrated right after signup. Introduce product walkthroughs, mandatory quick-start setup tasks, and auto-triggered onboarding email support.`,
      impact: 'High',
      actionLabel: 'Implement Product Tours'
    });
  }

  // General core SaaS recommendations to round out to a high-quality list
  recommendations.push(
    {
      id: 'rec_dunning_billing',
      title: 'Deploy Automated Credit Card Dunning Retries',
      text: 'Up to 30% of subscription churn is passive credit card declines. Implement smart retries (using Stripe/Paddle automatic retries) and pre-expiry email notifications 15 days before expiration.',
      impact: 'Medium',
      actionLabel: 'Enable Dunning Retries'
    },
    {
      id: 'rec_cancellation_flow',
      title: 'Create a Multi-Option Cancellation Flow',
      text: 'Rather than letting cancellations execute in a single click, intercept users with customized alternatives: tier downgrades, a 30-day billing pause, or direct support routing.',
      impact: 'High',
      actionLabel: 'Build Offboarding Page'
    },
    {
      id: 'rec_mrr_loyalty',
      title: 'Implement Tenure Loyalty Discounts',
      text: 'Establish automatic renewals rewards for accounts entering Month 12+ (e.g. locking in current pricing or gifting usage credits) to improve long-term LTV compound curves.',
      impact: 'Medium',
      actionLabel: 'Configure Loyalty Rules'
    },
    {
      id: 'rec_concierge_high_value',
      title: 'Establish Concierge Support SLAs for High-Spend Accounts',
      text: 'Filter support tickets to trigger urgent response SLAs (< 1 hour) for customers with Monthly Charges above the 85th percentile ($80+/mo) to secure high-revenue lines.',
      impact: 'High',
      actionLabel: 'Set SLA Queue Rules'
    },
    {
      id: 'rec_exit_surveys',
      title: 'Implement Mandated Exit Surveys',
      text: 'Force a simple 3-question survey upon cancellation request to categorize exact churn reasons (e.g., price, product quality, competitor). Tie these directly to analytical review channels.',
      impact: 'Medium',
      actionLabel: 'Review Cancel Reasons'
    }
  );

  // Guarantee at least 8-10 high-quality recommendations are returned
  while (recommendations.length < 8) {
    recommendations.push({
      id: `rec_extra_${recommendations.length}`,
      title: 'Quarterly Segment Pricing Audits',
      text: 'Compare MRR-to-churn rates per pricing tier to optimize pricing elasticities and identify which price points trigger highest user attrition.',
      impact: 'Low',
      actionLabel: 'Schedule Audit'
    });
  }

  return recommendations;
};
