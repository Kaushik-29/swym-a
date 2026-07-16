import type { Merchant, TelemetryData, SupportTicket, TimelineEvent } from '../types';
import { calculateHealth } from '../services/healthScoreEngine';
import { generateRecommendations } from '../services/recommendationEngine';
import { generateAIInsight } from '../services/aiInsightGenerator';

interface RawMerchant {
  id: string;
  name: string;
  domain: string;
  plan: 'Starter' | 'Pro' | 'Shopify Plus' | 'Enterprise';
  mrr: number;
  createdAt: string;
  telemetry: TelemetryData;
  supportHistory: SupportTicket[];
  timelineEvents: TimelineEvent[];
}

const rawMerchants: RawMerchant[] = [
  // 1. HEALTHY ENTERPRISE
  {
    id: "swym-m01",
    name: "Iron Thread Apparel",
    domain: "ironthread.com",
    plan: "Enterprise",
    mrr: 2800,
    createdAt: "2024-02-15T00:00:00Z",
    telemetry: {
      mrrTrend: 0.14,
      orderVolume30d: 14500,
      orderVolumeTrend: 0.11,
      wishlistUsage: {
        monthlyActiveUsers: 5400,
        wishlistAdds30d: 18200,
        featureAdoptionRate: 85,
        enabledFeatures: ["wishlist_page", "email_reminders", "guest_wishlist", "custom_css"]
      },
      backInStockUsage: {
        enabled: true,
        smsAlertsSent: 3400,
        emailAlertsSent: 9200,
        revenueRecovered30d: 48500
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.1,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T18:30:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 8,
      lastLoginDate: "2026-07-16T10:15:00Z",
      activityScore30d: 95
    },
    supportHistory: [
      { id: "tk-1001", subject: "Inquiry on bulk CSV import", status: "resolved", priority: "low", createdAt: "2026-06-10T14:00:00Z", csatScore: 5 },
      { id: "tk-1002", subject: "Custom theme styling help", status: "resolved", priority: "medium", createdAt: "2026-07-02T09:30:00Z", csatScore: 5 }
    ],
    timelineEvents: [
      { id: "ev-101", timestamp: "2024-02-15T10:00:00Z", type: "onboarding", title: "App Installed", description: "Iron Thread onboarded onto the Swym Enterprise tier.", severity: "success" },
      { id: "ev-102", timestamp: "2024-02-16T14:30:00Z", type: "feature_toggle", title: "Wishlist Enabled", description: "Wishlist page and guest wishlist active on main theme.", severity: "success" },
      { id: "ev-103", timestamp: "2024-05-12T09:00:00Z", type: "feature_toggle", title: "Back in Stock Enabled", description: "Back in stock SMS & Email notifications activated.", severity: "success" },
      { id: "ev-104", timestamp: "2026-07-02T16:00:00Z", type: "support", title: "Theme Customization Resolved", description: "CX resolved wishlist layout alignment on their new checkout theme.", severity: "success" }
    ]
  },
  // 2. CRITICAL TECHNICAL RISK (Shopify Plus)
  {
    id: "swym-m02",
    name: "Nova Chic Fashion",
    domain: "novachic.com",
    plan: "Shopify Plus",
    mrr: 1600,
    createdAt: "2024-08-01T00:00:00Z",
    telemetry: {
      mrrTrend: 0.02,
      orderVolume30d: 9800,
      orderVolumeTrend: -0.01,
      wishlistUsage: {
        monthlyActiveUsers: 3100,
        wishlistAdds30d: 9400,
        featureAdoptionRate: 75,
        enabledFeatures: ["wishlist_page", "email_reminders", "guest_wishlist"]
      },
      backInStockUsage: {
        enabled: true,
        smsAlertsSent: 120,
        emailAlertsSent: 430,
        revenueRecovered30d: 2100
      },
      webhookFailures30d: 14,
      apiErrorRate: 8.4,
      catalogSyncStatus: "failed",
      lastCatalogSync: "2026-07-15T04:12:00Z",
      authErrors30d: 2,
      inventorySyncDelayMin: 240,
      lastLoginDate: "2026-07-14T11:40:00Z",
      activityScore30d: 82
    },
    supportHistory: [
      { id: "tk-2001", subject: "Catalog updates not reflecting", status: "open", priority: "high", createdAt: "2026-07-15T09:00:00Z" },
      { id: "tk-2002", subject: "Webhook verification failed errors", status: "open", priority: "medium", createdAt: "2026-07-16T08:15:00Z" }
    ],
    timelineEvents: [
      { id: "ev-201", timestamp: "2024-08-01T10:00:00Z", type: "onboarding", title: "App Installed", description: "Nova Chic installed Swym. Theme integrated.", severity: "info" },
      { id: "ev-202", timestamp: "2026-07-14T22:00:00Z", type: "technical_issue", title: "Auth Failures Triggered", description: "API gateway logged 2 invalid OAuth credentials responses from Shopify.", severity: "critical" },
      { id: "ev-203", timestamp: "2026-07-15T04:12:00Z", type: "technical_issue", title: "Catalog Sync Failed", description: "Catalog index pipeline timed out after 3 retries.", severity: "critical" },
      { id: "ev-204", timestamp: "2026-07-15T09:00:00Z", type: "support", title: "Sync Ticket Opened", description: "Merchant support ticket opened complaining that new items are not showing on Wishlist.", severity: "warning" },
      { id: "ev-205", timestamp: "2026-07-15T18:00:00Z", type: "technical_issue", title: "Webhook Outages", description: "14 webhook deliveries failed with 503 Service Unavailable errors.", severity: "critical" }
    ]
  },
  // 3. BUSINESS RISK (Enterprise)
  {
    id: "swym-m03",
    name: "Saddleback Gear",
    domain: "saddlebackgear.com",
    plan: "Enterprise",
    mrr: 2100,
    createdAt: "2023-11-12T00:00:00Z",
    telemetry: {
      mrrTrend: -0.28,
      orderVolume30d: 3200,
      orderVolumeTrend: -0.32,
      wishlistUsage: {
        monthlyActiveUsers: 840,
        wishlistAdds30d: 2100,
        featureAdoptionRate: 90,
        enabledFeatures: ["wishlist_page", "email_reminders", "guest_wishlist", "custom_css"]
      },
      backInStockUsage: {
        enabled: true,
        smsAlertsSent: 410,
        emailAlertsSent: 1100,
        revenueRecovered30d: 8400
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.2,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T19:00:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 5,
      lastLoginDate: "2026-07-15T15:20:00Z",
      activityScore30d: 88
    },
    supportHistory: [
      { id: "tk-3001", subject: "Billing adjustment request", status: "resolved", priority: "medium", createdAt: "2026-06-25T11:00:00Z", csatScore: 4 }
    ],
    timelineEvents: [
      { id: "ev-301", timestamp: "2026-06-01T00:00:00Z", type: "business_change", title: "Revenue Downturn Begins", description: "Saddleback experienced a 15% reduction in overall Shopify traffic.", severity: "warning" },
      { id: "ev-302", timestamp: "2026-06-25T11:00:00Z", type: "support", title: "Billing Inquiry", description: "Merchant requested a tier evaluation due to decreased order volume.", severity: "info" },
      { id: "ev-303", timestamp: "2026-07-10T00:00:00Z", type: "business_change", title: "MRR Drops 28%", description: "MRR adjusted downwards due to volume tier recalculation.", severity: "critical" }
    ]
  },
  // 4. PRODUCT ADOPTION RISK (Pro)
  {
    id: "swym-m04",
    name: "Beardbrand Co",
    domain: "beardbrand.com",
    plan: "Pro",
    mrr: 350,
    createdAt: "2025-05-20T00:00:00Z",
    telemetry: {
      mrrTrend: 0.05,
      orderVolume30d: 4100,
      orderVolumeTrend: 0.08,
      wishlistUsage: {
        monthlyActiveUsers: 220,
        wishlistAdds30d: 310,
        featureAdoptionRate: 25,
        enabledFeatures: ["wishlist_page"]
      },
      backInStockUsage: {
        enabled: false,
        smsAlertsSent: 0,
        emailAlertsSent: 0,
        revenueRecovered30d: 0
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.0,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T17:40:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 12,
      lastLoginDate: "2026-07-01T14:10:00Z",
      activityScore30d: 30
    },
    supportHistory: [],
    timelineEvents: [
      { id: "ev-401", timestamp: "2025-05-20T10:00:00Z", type: "onboarding", title: "Onboarding Completed", description: "Beardbrand installed Swym Pro but deactivated the default popup launcher.", severity: "warning" },
      { id: "ev-402", timestamp: "2025-06-01T12:00:00Z", type: "feature_toggle", title: "Wishlist Enabled", description: "Basic wishlist button configured on theme.", severity: "success" }
    ]
  },
  // 5. CUSTOMER RELATIONSHIP RISK (Shopify Plus)
  {
    id: "swym-m05",
    name: "Bite Toothpaste Bits",
    domain: "bitetoothpastebits.com",
    plan: "Shopify Plus",
    mrr: 1250,
    createdAt: "2025-01-10T00:00:00Z",
    telemetry: {
      mrrTrend: -0.02,
      orderVolume30d: 7400,
      orderVolumeTrend: -0.04,
      wishlistUsage: {
        monthlyActiveUsers: 2800,
        wishlistAdds30d: 6900,
        featureAdoptionRate: 50,
        enabledFeatures: ["wishlist_page", "email_reminders"]
      },
      backInStockUsage: {
        enabled: true,
        smsAlertsSent: 800,
        emailAlertsSent: 2100,
        revenueRecovered30d: 9100
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.4,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T18:00:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 14,
      lastLoginDate: "2026-06-15T09:30:00Z",
      activityScore30d: 22
    },
    supportHistory: [
      { id: "tk-5001", subject: "Critical checkout page integration glitch", status: "open", priority: "urgent", createdAt: "2026-07-14T15:00:00Z" },
      { id: "tk-5002", subject: "Average resolution times are too high", status: "resolved", priority: "medium", createdAt: "2026-06-20T10:00:00Z", csatScore: 2 }
    ],
    timelineEvents: [
      { id: "ev-501", timestamp: "2026-06-20T16:00:00Z", type: "support", title: "Bad CSAT Left", description: "Merchant rated support interaction 2/5 stars citing slow response.", severity: "critical" },
      { id: "ev-502", timestamp: "2026-07-14T15:00:00Z", type: "support", title: "Urgent Ticket Opened", description: "Opened ticket stating Swym checkout scripts are blocking shop discount codes.", severity: "critical" }
    ]
  },
  // 6. HEALTHY PRO
  {
    id: "swym-m06",
    name: "Peak Design Gear",
    domain: "peakdesign.com",
    plan: "Pro",
    mrr: 450,
    createdAt: "2025-03-05T00:00:00Z",
    telemetry: {
      mrrTrend: 0.08,
      orderVolume30d: 5800,
      orderVolumeTrend: 0.06,
      wishlistUsage: {
        monthlyActiveUsers: 1400,
        wishlistAdds30d: 4900,
        featureAdoptionRate: 75,
        enabledFeatures: ["wishlist_page", "email_reminders", "custom_css"]
      },
      backInStockUsage: {
        enabled: true,
        smsAlertsSent: 410,
        emailAlertsSent: 1200,
        revenueRecovered30d: 5300
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.1,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T19:10:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 4,
      lastLoginDate: "2026-07-16T14:00:00Z",
      activityScore30d: 91
    },
    supportHistory: [
      { id: "tk-6001", subject: "Sync questions", status: "resolved", priority: "low", createdAt: "2026-05-15T09:00:00Z", csatScore: 5 }
    ],
    timelineEvents: [
      { id: "ev-601", timestamp: "2026-07-16T14:00:00Z", type: "support", title: "Active Session", description: "Merchant adjusted settings in Wishlist CSS editor.", severity: "success" }
    ]
  },
  // 7. NEW MERCHANT (Starter)
  {
    id: "swym-m07",
    name: "The Coffee Scrub",
    domain: "coffeescrub.co",
    plan: "Starter",
    mrr: 99,
    createdAt: "2026-07-01T00:00:00Z",
    telemetry: {
      mrrTrend: 0.0,
      orderVolume30d: 320,
      orderVolumeTrend: 0.0,
      wishlistUsage: {
        monthlyActiveUsers: 85,
        wishlistAdds30d: 110,
        featureAdoptionRate: 50,
        enabledFeatures: ["wishlist_page", "guest_wishlist"]
      },
      backInStockUsage: {
        enabled: false,
        smsAlertsSent: 0,
        emailAlertsSent: 0,
        revenueRecovered30d: 0
      },
      webhookFailures30d: 0,
      apiErrorRate: 0.3,
      catalogSyncStatus: "synced",
      lastCatalogSync: "2026-07-16T12:00:00Z",
      authErrors30d: 0,
      inventorySyncDelayMin: 15,
      lastLoginDate: "2026-07-15T16:00:00Z",
      activityScore30d: 78
    },
    supportHistory: [],
    timelineEvents: [
      { id: "ev-701", timestamp: "2026-07-01T08:00:00Z", type: "onboarding", title: "Account Created", description: "Installed Starter pack and verified Shopify auth.", severity: "info" },
      { id: "ev-702", timestamp: "2026-07-02T10:00:00Z", type: "feature_toggle", title: "Wishlist button online", description: "Activated custom guest wishlist configurations.", severity: "success" }
    ]
  },
  // 8. CRITICAL ENTERPRISE CHURN RISK (Nectar Sleep Clone)
  {
    id: "swym-m08",
    name: "CloudRest Mattress",
    domain: "cloudrestmattress.com",
    plan: "Enterprise",
    mrr: 3200,
    createdAt: "2023-05-10T00:00:00Z",
    telemetry: {
      mrrTrend: -0.42,
      orderVolume30d: 1200,
      orderVolumeTrend: -0.48,
      wishlistUsage: {
        monthlyActiveUsers: 140,
        wishlistAdds30d: 250,
        featureAdoptionRate: 25,
        enabledFeatures: ["wishlist_page"]
      },
      backInStockUsage: {
        enabled: false,
        smsAlertsSent: 0,
        emailAlertsSent: 0,
        revenueRecovered30d: 0
      },
      webhookFailures30d: 22,
      apiErrorRate: 15.6,
      catalogSyncStatus: "failed",
      lastCatalogSync: "2026-07-10T03:00:00Z",
      authErrors30d: 4,
      inventorySyncDelayMin: 1440,
      lastLoginDate: "2026-06-12T13:40:00Z",
      activityScore30d: 5
    },
    supportHistory: [
      { id: "tk-8001", subject: "Emergency: App disabled on staging and production", status: "open", priority: "urgent", createdAt: "2026-07-15T06:00:00Z" }
    ],
    timelineEvents: [
      { id: "ev-801", timestamp: "2026-06-12T13:40:00Z", type: "business_change", title: "Major redesign launched", description: "Merchant deployed custom headless build; broke Swym hooks.", severity: "critical" },
      { id: "ev-802", timestamp: "2026-06-15T00:00:00Z", type: "technical_issue", title: "Auth token revoked", description: "AccessToken rejected continuously by headless proxy layer.", severity: "critical" },
      { id: "ev-803", timestamp: "2026-07-10T03:00:00Z", type: "technical_issue", title: "Sync pipeline crash", description: "Catalog sync failed completely; schema structural mismatch.", severity: "critical" },
      { id: "ev-804", timestamp: "2026-07-15T06:00:00Z", type: "support", title: "Urgent Complaint Opened", description: "Developer opened ticket saying Swym is completely broken and requesting contract cancellation.", severity: "critical" }
    ]
  }
];

// Seed other 32 merchants with varying, realistic stories to reach 40.
const storeNames = [
  { name: "Gymshark Clone Store", domain: "sharkathlete.com", plan: "Shopify Plus", mrr: 1400 },
  { name: "Allbirds Replica", domain: "woolwalk.co", plan: "Shopify Plus", mrr: 1350 },
  { name: "Kith Lookalike", domain: "kithstyle.com", plan: "Enterprise", mrr: 2400 },
  { name: "Hydrant Drops", domain: "drinkhydrant.co", plan: "Pro", mrr: 450 },
  { name: "Quad Lock Mounts", domain: "quadride.com", plan: "Pro", mrr: 400 },
  { name: "Manscaped Trimmers", domain: "groompro.com", plan: "Shopify Plus", mrr: 1200 },
  { name: "Peak Design Bags", domain: "peakpacks.com", plan: "Pro", mrr: 450 },
  { name: "MeUndies Retail", domain: "cozyundies.com", plan: "Shopify Plus", mrr: 1550 },
  { name: "Chubbies Shorts", domain: "retrochubbies.com", plan: "Pro", mrr: 350 },
  { name: "Outdoor Voices", domain: "activevoices.com", plan: "Enterprise", mrr: 2600 },
  { name: "Harry's Razors", domain: "cleanrazor.com", plan: "Shopify Plus", mrr: 1250 },
  { name: "Away Luggage", domain: "awaypacker.com", plan: "Enterprise", mrr: 2900 },
  { name: "Casper Sleeper", domain: "cloudmattress.com", plan: "Shopify Plus", mrr: 1450 },
  { name: "Brooklinen Sheets", domain: "softsheets.com", plan: "Enterprise", mrr: 2150 },
  { name: "Our Place Cookware", domain: "alwayspan.com", plan: "Shopify Plus", mrr: 1300 },
  { name: "Boy Smells Candles", domain: "smellscandles.com", plan: "Pro", mrr: 380 },
  { name: "Athletic Greens Clone", domain: "dailygreens.co", plan: "Enterprise", mrr: 3000 },
  { name: "Oura Ring Shop", domain: "smartband.com", plan: "Enterprise", mrr: 2700 },
  { name: "Cariuma Sneakers", domain: "greenkicks.co", plan: "Pro", mrr: 480 },
  { name: "Glossier Beauty", domain: "makeupglow.com", plan: "Enterprise", mrr: 2950 },
  { name: "Great Jones Pots", domain: "grandcook.com", plan: "Pro", mrr: 320 },
  { name: "Ruggable Washable", domain: "easyrugs.com", plan: "Enterprise", mrr: 3100 },
  { name: "Haus Aperitif", domain: "drinkhaus.com", plan: "Pro", mrr: 390 },
  { name: "Stumptown Beans", domain: "brewbeans.com", plan: "Pro", mrr: 440 },
  { name: "Blueland Clean", domain: "eco-soap.co", plan: "Starter", mrr: 99 },
  { name: "Ritual Vitamins", domain: "dailyvitamins.co", plan: "Shopify Plus", mrr: 1220 },
  { name: "Magic Spoon Cereal", domain: "sweetcereal.co", plan: "Enterprise", mrr: 2850 },
  { name: "Ghia Non-Alcoholic", domain: "ghiasocial.com", plan: "Starter", mrr: 99 },
  { name: "Liquid Death Store", domain: "murderthirst.com", plan: "Enterprise", mrr: 3300 },
  { name: "Caraway Pans", domain: "carawaycook.com", plan: "Shopify Plus", mrr: 1500 },
  { name: "Native Deodorant", domain: "nativedeo.com", plan: "Enterprise", mrr: 2750 },
  { name: "Fly by Jing Sauce", domain: "jingspice.com", plan: "Starter", mrr: 99 }
];

// Helper to generate realistic data based on plan and target status
function buildGeneratedMerchant(index: number, base: typeof storeNames[0]): RawMerchant {
  const id = `swym-m${(index + 9).toString().padStart(2, '0')}`;
  const statusRoll = index % 5; 
  // 0: Healthy, 1: Tech Risk, 2: Business Risk, 3: Adoption Risk, 4: Customer Support Risk

  let mrrTrend = 0.05 + (index % 10) / 100;
  let orderVolume30d = Math.round(base.mrr * 4.5 + (index * 20));
  let orderVolumeTrend = 0.03 + (index % 10) / 100;
  
  let webhookFailures30d = 0;
  let apiErrorRate = 0.1 + (index % 5) / 10;
  let catalogSyncStatus: 'synced' | 'delayed' | 'failed' = 'synced';
  let authErrors30d = 0;
  let inventorySyncDelayMin = 5 + (index % 10);
  
  let enabledFeatures = ["wishlist_page", "email_reminders"];
  let featureAdoptionRate = 50;
  let backInStockEnabled = true;
  let smsAlertsSent = Math.round(orderVolume30d * 0.15);
  let emailAlertsSent = Math.round(orderVolume30d * 0.4);
  let revenueRecovered30d = Math.round(orderVolume30d * 1.8);
  
  let supportTickets: SupportTicket[] = [];
  let timelineEvents: TimelineEvent[] = [
    { id: `${id}-ev-1`, timestamp: "2025-01-20T10:00:00Z", type: "onboarding", title: "App Installed", description: `Shopify store integrated successfully on ${base.plan} tier.`, severity: "info" }
  ];

  let lastLoginDate = new Date('2026-07-16T18:00:00Z');
  lastLoginDate.setHours(lastLoginDate.getHours() - (index * 2));
  
  if (statusRoll === 0) {
    // Perfectly Healthy
    enabledFeatures.push("guest_wishlist", "custom_css");
    featureAdoptionRate = 90;
  } else if (statusRoll === 1) {
    // Technical Risk
    webhookFailures30d = 4 + (index % 4);
    apiErrorRate = 4.8 + (index % 3);
    catalogSyncStatus = index % 2 === 0 ? 'delayed' : 'failed';
    inventorySyncDelayMin = 75 + (index * 5);
    timelineEvents.push({
      id: `${id}-ev-tech`,
      timestamp: "2026-07-14T09:30:00Z",
      type: "technical_issue",
      title: "API Sync Throttled",
      description: `Shopify rate limit exceeded. Catalog sync set to ${catalogSyncStatus}.`,
      severity: "critical"
    });
  } else if (statusRoll === 2) {
    // Business Risk
    mrrTrend = -0.12 - (index % 10) / 100; // -12% to -21%
    orderVolumeTrend = -0.15 - (index % 10) / 100;
    timelineEvents.push({
      id: `${id}-ev-biz`,
      timestamp: "2026-07-11T12:00:00Z",
      type: "business_change",
      title: "Order Drop Detected",
      description: "Checkout conversion rates dropped, leading to lower active Swym sessions.",
      severity: "warning"
    });
  } else if (statusRoll === 3) {
    // Adoption Risk
    enabledFeatures = ["wishlist_page"];
    featureAdoptionRate = 20;
    backInStockEnabled = false;
    smsAlertsSent = 0;
    emailAlertsSent = 0;
    revenueRecovered30d = 0;
    timelineEvents.push({
      id: `${id}-ev-adopt`,
      timestamp: "2026-07-05T14:00:00Z",
      type: "feature_toggle",
      title: "Feature Adoption Audit",
      description: "App scan indicates Back in Stock scripts are present but inactive in settings.",
      severity: "warning"
    });
  } else {
    // Support Risk
    lastLoginDate.setDate(lastLoginDate.getDate() - 14 - (index % 10)); // 14 to 23 days inactive
    supportTickets.push({
      id: `tk-gen-${index}`,
      subject: "CSS selector alignment breaking on grid",
      status: "open",
      priority: index % 2 === 0 ? "high" : "medium",
      createdAt: "2026-07-14T10:00:00Z"
    });
    timelineEvents.push({
      id: `${id}-ev-sup`,
      timestamp: "2026-07-14T10:00:00Z",
      type: "support",
      title: "High Priority Ticket",
      description: "Support ticket opened regarding custom integration breakdown after theme update.",
      severity: "warning"
    });
  }

  const telemetry: TelemetryData = {
    mrrTrend,
    orderVolume30d,
    orderVolumeTrend,
    wishlistUsage: {
      monthlyActiveUsers: Math.round(orderVolume30d * 0.35),
      wishlistAdds30d: Math.round(orderVolume30d * 1.2),
      featureAdoptionRate,
      enabledFeatures
    },
    backInStockUsage: {
      enabled: backInStockEnabled,
      smsAlertsSent,
      emailAlertsSent,
      revenueRecovered30d
    },
    webhookFailures30d,
    apiErrorRate,
    catalogSyncStatus,
    lastCatalogSync: new Date(Date.now() - 3600000 * 4).toISOString(),
    authErrors30d,
    inventorySyncDelayMin,
    lastLoginDate: lastLoginDate.toISOString(),
    activityScore30d: statusRoll === 4 ? 20 : 85 - (index % 10)
  };

  return {
    id,
    name: base.name,
    domain: base.domain,
    plan: base.plan as any,
    mrr: base.mrr,
    createdAt: new Date(Date.now() - 3600000 * 24 * 30 * 8).toISOString(), // 8 months old
    telemetry,
    supportHistory: supportTickets,
    timelineEvents
  };
}

const allRawMerchants = [
  ...rawMerchants,
  ...storeNames.map((base, idx) => buildGeneratedMerchant(idx, base))
];

// Helper function to build a full Merchant object including runtime computed values
export function buildMerchant(raw: RawMerchant): Merchant {
  const health = calculateHealth(raw.telemetry, raw.supportHistory, raw.plan);
  const recommendations = generateRecommendations(raw.telemetry, raw.supportHistory, health, raw.id);
  const aiInsight = generateAIInsight(raw.name, raw.plan, health, raw.telemetry);

  return {
    ...raw,
    health,
    recommendations,
    aiInsight
  };
}

export function getMockMerchants(): Merchant[] {
  return allRawMerchants.map(buildMerchant);
}
