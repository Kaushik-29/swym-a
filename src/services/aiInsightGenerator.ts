import type { HealthBreakdown, TelemetryData } from '../types';

export function generateAIInsight(
  name: string,
  _plan: string,
  health: HealthBreakdown,
  telemetry: TelemetryData
): string {
  const { overallScore, status, dimensions } = health;

  if (status === 'Healthy') {
    let insight = `${name} is demonstrating strong performance across all operational categories with an overall health score of ${overallScore}%. `;
    
    if (telemetry.mrrTrend > 0) {
      insight += `Revenue has grown by ${Math.round(telemetry.mrrTrend * 100)}% over the last 30 days. `;
    }
    
    if (telemetry.wishlistUsage.featureAdoptionRate > 75) {
      insight += `They have adopted advanced features like custom CSS templates, maximizing product ROI. `;
    } else {
      insight += `Product adoption stands at ${Math.round(dimensions.productAdoption)}%. There is an upsell opportunity to activate Back in Stock reminders to capture dormant buyer intent. `;
    }
    
    insight += `No critical action is required. We recommend scheduling a periodic check-in or requesting an app store review.`;
    return insight;
  }

  // Identify dominant issue
  const dims = [
    { name: 'business', score: dimensions.business, label: 'business performance' },
    { name: 'technical', score: dimensions.technical, label: 'integration & webhooks' },
    { name: 'productAdoption', score: dimensions.productAdoption, label: 'feature adoption' },
    { name: 'customer', score: dimensions.customer, label: 'support interaction & activity' }
  ];

  dims.sort((a, b) => a.score - b.score);
  const lowestDim = dims[0];
  const secondLowest = dims[1];

  let diagnosis = `${name}'s health is classified as ${status.toUpperCase()} (${overallScore}%), driven primarily by vulnerabilities in ${lowestDim.label} (score: ${lowestDim.score}/100)`;
  
  if (secondLowest.score < 75) {
    diagnosis += ` and secondary pressure from ${secondLowest.label} (score: ${secondLowest.score}/100).`;
  } else {
    diagnosis += `.`;
  }

  let technicalNote = '';
  if (telemetry.webhookFailures30d > 0 || telemetry.catalogSyncStatus !== 'synced') {
    technicalNote = ` Critically, we see ${telemetry.webhookFailures30d} webhook drops and a catalog sync state of '${telemetry.catalogSyncStatus}'.`;
  }

  let businessNote = '';
  if (telemetry.mrrTrend < -0.05) {
    businessNote = ` Business indicators indicate commercial strain, with MRR declining by ${Math.round(Math.abs(telemetry.mrrTrend) * 100)}% month-over-month.`;
  }

  let adoptionNote = '';
  if (telemetry.wishlistUsage.featureAdoptionRate < 40) {
    adoptionNote = ` Swym integration utilization is sub-optimal at ${telemetry.wishlistUsage.featureAdoptionRate}% adoption, indicating they are not realizing the full value of the software.`;
  }

  let actionAdvise = '';
  if (lowestDim.name === 'technical') {
    actionAdvise = ` Immediate technical remediation is advised. We recommend a manual catalog synchronization run and a webhook verification check before reaching out to the merchant's technical point of contact.`;
  } else if (lowestDim.name === 'productAdoption') {
    actionAdvise = ` Customer Success should proactively schedule a feature-enablement and custom CSS styling session. Proposing the activation of Back in Stock alert campaigns could yield quick wins and recover declining orders.`;
  } else if (lowestDim.name === 'business') {
    actionAdvise = ` The core issue appears commercial. A merchant success manager should prepare a customized ROI report illustrating Swym's contribution to their sales funnel to defend contract renewal value.`;
  } else {
    actionAdvise = ` Operational friction is high. CX should prioritize resolving outstanding high-priority tickets and conduct a direct customer check-in call to stabilize the relationship.`;
  }

  return `${diagnosis}${technicalNote}${businessNote}${adoptionNote}${actionAdvise}`;
}
