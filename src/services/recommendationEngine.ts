import type { TelemetryData, SupportTicket, HealthBreakdown, RecommendedAction } from '../types';

export function generateRecommendations(
  telemetry: TelemetryData,
  supportTickets: SupportTicket[],
  _health: HealthBreakdown,
  merchantId: string
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  // 1. Technical Health Recommendations
  if (telemetry.webhookFailures30d > 0) {
    actions.push({
      id: `${merchantId}-action-webhook`,
      actionId: 'reconnect_webhook',
      title: 'Reconnect Webhook Subscription',
      description: `Shopify webhook sync has failed ${telemetry.webhookFailures30d} times. Re-verify webhook verification key and toggle subscription.`,
      type: 'Technical',
      impact: 'High',
      status: 'pending'
    });
  }

  if (telemetry.catalogSyncStatus === 'delayed' || telemetry.catalogSyncStatus === 'failed') {
    actions.push({
      id: `${merchantId}-action-sync`,
      actionId: 'trigger_catalog_sync',
      title: 'Force Catalog Resynchronization',
      description: `Catalog sync is ${telemetry.catalogSyncStatus}. Re-index product collections and clear cache files.`,
      type: 'Technical',
      impact: 'High',
      status: 'pending'
    });
  }

  if (telemetry.apiErrorRate >= 4) {
    actions.push({
      id: `${merchantId}-action-escalate`,
      actionId: 'escalate_engineering',
      title: 'Escalate API Failures to Tier 3 Engineering',
      description: `API error rate is high (${telemetry.apiErrorRate.toFixed(1)}%). Investigate server logs for payload mismatches or rate limit issues.`,
      type: 'Escalation',
      impact: 'High',
      status: 'pending'
    });
  }

  // 2. Customer Health Support Recommendations
  const openUrgentTickets = supportTickets.filter(t => t.status !== 'resolved' && t.priority === 'urgent');
  const openHighTickets = supportTickets.filter(t => t.status !== 'resolved' && t.priority === 'high');

  if (openUrgentTickets.length > 0) {
    actions.push({
      id: `${merchantId}-action-ticket-urgent`,
      actionId: 'resolve_ticket',
      title: `Intervene on Open Urgent Ticket: ${openUrgentTickets[0].subject}`,
      description: `Zendesk ticket #${openUrgentTickets[0].id} has been pending for over 24 hours. Coordinate with support agent for immediate resolution.`,
      type: 'Customer Success',
      impact: 'High',
      status: 'pending'
    });
  } else if (openHighTickets.length > 0) {
    actions.push({
      id: `${merchantId}-action-ticket-high`,
      actionId: 'resolve_ticket',
      title: `Follow Up on Pending Ticket: ${openHighTickets[0].subject}`,
      description: `Support ticket #${openHighTickets[0].id} is marked High priority and remains unresolved.`,
      type: 'Customer Success',
      impact: 'Medium',
      status: 'pending'
    });
  }

  // 3. Product Adoption Recommendations
  if (telemetry.wishlistUsage.featureAdoptionRate < 40) {
    actions.push({
      id: `${merchantId}-action-onboarding`,
      actionId: 'schedule_onboarding',
      title: 'Schedule Wishlist Expansion Call',
      description: `Merchant has only enabled ${telemetry.wishlistUsage.enabledFeatures.length} wishlist features (adoption rate: ${telemetry.wishlistUsage.featureAdoptionRate}%). Propose a styling custom configuration session.`,
      type: 'Customer Success',
      impact: 'Medium',
      status: 'pending'
    });
  }

  if (!telemetry.backInStockUsage.enabled) {
    actions.push({
      id: `${merchantId}-action-back-in-stock`,
      actionId: 'propose_back_in_stock',
      title: 'Pitch Back in Stock Feature Enablement',
      description: 'Back in Stock automation is currently disabled. Pitch to merchant and share case studies demonstrating a 12% revenue recovery rate.',
      type: 'Upsell',
      impact: 'Medium',
      status: 'pending'
    });
  }

  // 4. Business Health Recommendations
  if (telemetry.mrrTrend <= -0.10) {
    actions.push({
      id: `${merchantId}-action-mrr`,
      actionId: 'mrr_review',
      title: 'Conduct Strategic Business Performance Review',
      description: `MRR trend has declined by ${Math.round(Math.abs(telemetry.mrrTrend) * 100)}%. Generate product ROI report to highlight Swym-driven sales.`,
      type: 'Business Review',
      impact: 'Medium',
      status: 'pending'
    });
  }

  // Fallback if the merchant is perfectly healthy and has no urgent deficits
  if (actions.length === 0) {
    actions.push({
      id: `${merchantId}-action-nps`,
      actionId: 'schedule_onboarding', // repurpose onboarding ID for proactive outreach
      title: 'Proactive NPS & Feature Review Outreach',
      description: 'Merchant is highly healthy. Reach out to secure a testimonial, ask for an app review, or discuss advanced enterprise customization options.',
      type: 'Customer Success',
      impact: 'Low',
      status: 'pending'
    });
  }

  // Sort actions: high impact/urgency first, then technical
  return actions.sort((a, b) => {
    const impactVal = { High: 3, Medium: 2, Low: 1 };
    return impactVal[b.impact] - impactVal[a.impact];
  });
}
