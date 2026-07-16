export interface SupportTicket {
  id: string;
  subject: string;
  status: 'open' | 'resolved' | 'escalated';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  resolvedAt?: string;
  csatScore?: number; // 1 to 5
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  type: 'onboarding' | 'feature_toggle' | 'technical_issue' | 'support' | 'business_change' | 'action_taken';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
}

export interface WishlistUsage {
  monthlyActiveUsers: number;
  wishlistAdds30d: number;
  featureAdoptionRate: number; // percentage (0-100)
  enabledFeatures: string[]; // e.g. ['wishlist_page', 'email_reminders', 'guest_wishlist', 'custom_css']
}

export interface BackInStockUsage {
  enabled: boolean;
  smsAlertsSent: number;
  emailAlertsSent: number;
  revenueRecovered30d: number;
}

export interface TelemetryData {
  // Business Health Signals
  mrrTrend: number; // e.g., -0.15 for 15% decline, +0.10 for 10% growth
  orderVolume30d: number;
  orderVolumeTrend: number; // e.g. -0.05
  // Product Adoption Signals
  wishlistUsage: WishlistUsage;
  backInStockUsage: BackInStockUsage;
  // Technical Health Signals
  webhookFailures30d: number;
  apiErrorRate: number; // percentage (0-100)
  catalogSyncStatus: 'synced' | 'delayed' | 'failed';
  lastCatalogSync: string; // ISO string
  authErrors30d: number;
  inventorySyncDelayMin: number;
  // Customer Health Signals
  lastLoginDate: string; // ISO string
  activityScore30d: number; // 0-100
}

export interface HealthBreakdown {
  overallScore: number;
  status: 'Healthy' | 'Needs Attention' | 'At Risk' | 'Critical';
  dimensions: {
    business: number;
    technical: number;
    productAdoption: number;
    customer: number;
  };
  keyRiskFactors: string[];
}

export interface RecommendedAction {
  id: string;
  actionId: 'reconnect_webhook' | 'trigger_catalog_sync' | 'escalate_engineering' | 'schedule_onboarding' | 'propose_back_in_stock' | 'resolve_ticket' | 'mrr_review';
  title: string;
  description: string;
  type: 'Technical' | 'Customer Success' | 'Upsell' | 'Escalation' | 'Business Review';
  impact: 'High' | 'Medium' | 'Low';
  status: 'pending' | 'executing' | 'completed';
}

export interface Merchant {
  id: string;
  name: string;
  domain: string;
  plan: 'Starter' | 'Pro' | 'Shopify Plus' | 'Enterprise';
  mrr: number;
  createdAt: string; // ISO string
  logoUrl?: string;
  telemetry: TelemetryData;
  supportHistory: SupportTicket[];
  timelineEvents: TimelineEvent[];
  health: HealthBreakdown;
  recommendations: RecommendedAction[];
  aiInsight: string;
}
