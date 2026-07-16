import type { TelemetryData, SupportTicket, HealthBreakdown } from '../types';

const WEIGHTS = {
  business: 0.30,
  technical: 0.30,
  productAdoption: 0.25,
  customer: 0.15
};

export function calculateHealth(
  telemetry: TelemetryData,
  supportTickets: SupportTicket[],
  plan: string
): HealthBreakdown {
  const keyRiskFactors: string[] = [];

  // ==========================================
  // 1. BUSINESS HEALTH (Weight: 30%)
  // ==========================================
  let businessScore = 100;
  
  // MRR Trend deduction (e.g. -0.15 is 15% decline)
  if (telemetry.mrrTrend < 0) {
    const declinePct = Math.abs(telemetry.mrrTrend) * 100;
    const deduction = Math.min(declinePct * 1.5, 40);
    businessScore -= deduction;
    if (declinePct >= 10) {
      keyRiskFactors.push(`Revenue declined by ${Math.round(declinePct)}% over the last 30 days`);
    }
  }

  // Order Volume Trend deduction
  if (telemetry.orderVolumeTrend < 0) {
    const declinePct = Math.abs(telemetry.orderVolumeTrend) * 100;
    const deduction = Math.min(declinePct * 1.0, 30);
    businessScore -= deduction;
    if (declinePct >= 15) {
      keyRiskFactors.push(`Order volume decreased by ${Math.round(declinePct)}%`);
    }
  }

  // Edge case: Starter plans have naturally smaller revenue, but if orders are 0
  if (telemetry.orderVolume30d === 0) {
    businessScore -= 30;
    keyRiskFactors.push('Zero order volume recorded in last 30 days');
  }

  businessScore = Math.max(0, Math.min(100, Math.round(businessScore)));


  // ==========================================
  // 2. TECHNICAL HEALTH (Weight: 30%)
  // ==========================================
  let technicalScore = 100;

  // Webhook failures (-5 each, max -35)
  if (telemetry.webhookFailures30d > 0) {
    const deduction = Math.min(telemetry.webhookFailures30d * 5, 35);
    technicalScore -= deduction;
    if (telemetry.webhookFailures30d >= 5) {
      keyRiskFactors.push(`Repeated webhook failures (${telemetry.webhookFailures30d} times)`);
    }
  }

  // API error rate (-4 per 1% error rate, max -30)
  if (telemetry.apiErrorRate > 0) {
    const deduction = Math.min(telemetry.apiErrorRate * 4, 30);
    technicalScore -= deduction;
    if (telemetry.apiErrorRate >= 4) {
      keyRiskFactors.push(`High API error rate of ${telemetry.apiErrorRate.toFixed(1)}%`);
    }
  }

  // Catalog sync status
  if (telemetry.catalogSyncStatus === 'delayed') {
    technicalScore -= 20;
    keyRiskFactors.push('Catalog synchronization is currently delayed');
  } else if (telemetry.catalogSyncStatus === 'failed') {
    technicalScore -= 45;
    keyRiskFactors.push('Catalog synchronization failed on last attempt');
  }

  // Auth errors (-10 each, max -20)
  if (telemetry.authErrors30d > 0) {
    const deduction = Math.min(telemetry.authErrors30d * 10, 20);
    technicalScore -= deduction;
    keyRiskFactors.push(`Authentication authorization issues detected (${telemetry.authErrors30d} errors)`);
  }

  // Inventory sync delay
  if (telemetry.inventorySyncDelayMin > 60) {
    technicalScore -= 15;
    keyRiskFactors.push(`Inventory sync latency is high (${telemetry.inventorySyncDelayMin} min delay)`);
  }

  technicalScore = Math.max(0, Math.min(100, Math.round(technicalScore)));


  // ==========================================
  // 3. PRODUCT ADOPTION (Weight: 25%)
  // ==========================================
  // Features score based on active features
  const enabledWishlistFeaturesCount = telemetry.wishlistUsage.enabledFeatures.length;
  // Out of 4 core features: ['wishlist_page', 'email_reminders', 'guest_wishlist', 'custom_css']
  const wishlistFeatureScore = (enabledWishlistFeaturesCount / 4) * 100;
  
  // Engagement score: Wishlist adds relative to order volume
  // A healthy shop should have wishlist adds at least 20% of their order volume
  let wishlistEngagementScore = 100;
  if (telemetry.orderVolume30d > 0) {
    const ratio = telemetry.wishlistUsage.wishlistAdds30d / telemetry.orderVolume30d;
    if (ratio < 0.1) {
      wishlistEngagementScore = 40;
      keyRiskFactors.push('Low wishlist user engagement relative to order volume');
    } else if (ratio < 0.25) {
      wishlistEngagementScore = 70;
    }
  }

  // Back In Stock adoption
  let backInStockScore = 100;
  const isHighTier = plan === 'Shopify Plus' || plan === 'Enterprise';
  if (!telemetry.backInStockUsage.enabled) {
    backInStockScore = 0;
    if (isHighTier) {
      // Plus and Enterprise merchants should have Back in Stock enabled
      keyRiskFactors.push('Back in Stock alerts not configured on high-tier plan');
    }
  } else {
    // If enabled, check recovered revenue relative to MRR
    const recoveredRatio = telemetry.backInStockUsage.revenueRecovered30d / Math.max(1, telemetry.wishlistUsage.wishlistAdds30d);
    if (recoveredRatio === 0 && isHighTier) {
      backInStockScore = 60;
    }
  }

  // Combine product adoption scores
  let productAdoptionScore = (wishlistFeatureScore * 0.4) + (wishlistEngagementScore * 0.3) + (backInStockScore * 0.3);
  
  // Deduction for overall low feature adoption rate
  if (telemetry.wishlistUsage.featureAdoptionRate < 40) {
    if (telemetry.wishlistUsage.featureAdoptionRate < 20) {
      keyRiskFactors.push(`Critical low Swym feature adoption rate (${telemetry.wishlistUsage.featureAdoptionRate}%)`);
    } else {
      keyRiskFactors.push(`Sub-optimal Swym feature adoption rate (${telemetry.wishlistUsage.featureAdoptionRate}%)`);
    }
  }

  productAdoptionScore = Math.max(0, Math.min(100, Math.round(productAdoptionScore)));


  // ==========================================
  // 4. CUSTOMER HEALTH (Weight: 15%)
  // ==========================================
  let customerScore = 100;

  // Unresolved tickets deductions
  const openUrgentTickets = supportTickets.filter(t => t.status !== 'resolved' && t.priority === 'urgent').length;
  const openHighTickets = supportTickets.filter(t => t.status !== 'resolved' && t.priority === 'high').length;
  const openMediumTickets = supportTickets.filter(t => t.status !== 'resolved' && t.priority === 'medium').length;

  if (openUrgentTickets > 0) {
    customerScore -= (openUrgentTickets * 30);
    keyRiskFactors.push(`Merchant has ${openUrgentTickets} unresolved URGENT support tickets`);
  }
  if (openHighTickets > 0) {
    customerScore -= (openHighTickets * 15);
    keyRiskFactors.push(`Merchant has ${openHighTickets} unresolved HIGH support tickets`);
  }
  if (openMediumTickets > 1) {
    customerScore -= 10;
  }

  // CSAT Score deduction
  const resolvedTickets = supportTickets.filter(t => t.status === 'resolved' && t.csatScore !== undefined);
  if (resolvedTickets.length > 0) {
    const avgCsat = resolvedTickets.reduce((sum, t) => sum + (t.csatScore || 0), 0) / resolvedTickets.length;
    if (avgCsat < 3.5) {
      customerScore -= 20;
      keyRiskFactors.push(`Low customer satisfaction rating (CSAT: ${avgCsat.toFixed(1)}/5.0)`);
    }
  }

  // Inactivity / last login days calculation
  const lastLogin = new Date(telemetry.lastLoginDate);
  const now = new Date('2026-07-16T20:00:00Z'); // Mock anchor date matching local context
  const diffTime = Math.abs(now.getTime() - lastLogin.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 30) {
    customerScore -= 30;
    keyRiskFactors.push(`Merchant has been inactive for ${diffDays} days`);
  } else if (diffDays > 10) {
    customerScore -= 12;
    keyRiskFactors.push(`Merchant inactive for ${diffDays} days`);
  }

  customerScore = Math.max(0, Math.min(100, Math.round(customerScore)));

  // ==========================================
  // 5. OVERALL HEALTH SCORE CALCULATION
  // ==========================================
  const overallScore = Math.round(
    (businessScore * WEIGHTS.business) +
    (technicalScore * WEIGHTS.technical) +
    (productAdoptionScore * WEIGHTS.productAdoption) +
    (customerScore * WEIGHTS.customer)
  );

  // Status mapping
  let status: 'Healthy' | 'Needs Attention' | 'At Risk' | 'Critical' = 'Healthy';
  if (overallScore < 40) {
    status = 'Critical';
  } else if (overallScore < 60) {
    status = 'At Risk';
  } else if (overallScore < 80) {
    status = 'Needs Attention';
  }

  return {
    overallScore,
    status,
    dimensions: {
      business: businessScore,
      technical: technicalScore,
      productAdoption: productAdoptionScore,
      customer: customerScore
    },
    keyRiskFactors
  };
}
