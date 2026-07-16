import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { Merchant } from '../types';
import { getMockMerchants, buildMerchant } from '../data/merchants';

export interface FilterState {
  search: string;
  statuses: string[];
  plans: string[];
  sortBy: 'healthAsc' | 'healthDesc' | 'mrrDesc' | 'nameAsc';
}

interface MerchantContextType {
  merchants: Merchant[];
  filteredMerchants: Merchant[];
  selectedMerchant: Merchant | null;
  selectedMerchantId: string | null;
  setSelectedMerchantId: (id: string | null) => void;
  filters: FilterState;
  setSearch: (search: string) => void;
  toggleStatusFilter: (status: string) => void;
  togglePlanFilter: (plan: string) => void;
  setSortBy: (sortBy: FilterState['sortBy']) => void;
  resetFilters: () => void;
  executePlaybookAction: (merchantId: string, actionId: string) => Promise<void>;
  terminalLogs: Record<string, string[]>;
  terminalExecuting: Record<string, boolean>;
  addTerminalLog: (merchantId: string, log: string) => void;
  clearTerminalLogs: (merchantId: string) => void;
  activePanelTab: 'overview' | 'terminal' | 'tickets';
  setActivePanelTab: (tab: 'overview' | 'terminal' | 'tickets') => void;
}

const MerchantContext = createContext<MerchantContextType | undefined>(undefined);

export function MerchantProvider({ children }: { children: React.ReactNode }) {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    statuses: [],
    plans: [],
    sortBy: 'healthAsc' // Recommended default: show lowest health/needs attention first!
  });

  const [activePanelTab, setActivePanelTab] = useState<'overview' | 'terminal' | 'tickets'>('overview');

  // Terminal log simulation state
  const [terminalLogs, setTerminalLogs] = useState<Record<string, string[]>>({});
  const [terminalExecuting, setTerminalExecuting] = useState<Record<string, boolean>>({});

  // Initialize merchants on load
  useEffect(() => {
    const data = getMockMerchants();
    setMerchants(data);

    // Populate initial terminal logs with startup entries
    const initialLogs: Record<string, string[]> = {};
    data.forEach(m => {
      initialLogs[m.id] = [
        `[${new Date().toISOString().split('T')[0]} 08:00:12] swym-telemetry-agent v2.4.1 initialized.`,
        `[${new Date().toISOString().split('T')[0]} 08:00:13] Connection status: SECURE_SOCKET_OK.`,
        `[${new Date().toISOString().split('T')[0]} 08:00:15] Listening to webhook endpoint: /api/v2/shopify/webhooks.`,
        m.telemetry.webhookFailures30d > 0 
          ? `[WARNING] ${m.telemetry.webhookFailures30d} webhook deliveries failed in the last 30 days.` 
          : `[INFO] Webhook subscription active and healthy.`,
        m.telemetry.catalogSyncStatus !== 'synced'
          ? `[ERROR] Catalog sync status is currently '${m.telemetry.catalogSyncStatus}'. Last sync: ${m.telemetry.lastCatalogSync}`
          : `[INFO] Catalog sync status: SYNCED. Last sync: ${m.telemetry.lastCatalogSync}`,
        `[INFO] Current overall health score: ${m.health.overallScore}% (${m.health.status}).`
      ];
    });
    setTerminalLogs(initialLogs);
  }, []);

  const addTerminalLog = (merchantId: string, logLine: string) => {
    setTerminalLogs(prev => {
      const logs = prev[merchantId] ? [...prev[merchantId]] : [];
      return {
        ...prev,
        [merchantId]: [...logs, logLine]
      };
    });
  };

  const clearTerminalLogs = (merchantId: string) => {
    setTerminalLogs(prev => ({
      ...prev,
      [merchantId]: [`[SYSTEM] Log cleared at ${new Date().toLocaleTimeString()}`]
    }));
  };

  // Filter and sort logic
  const filteredMerchants = useMemo(() => {
    let result = [...merchants];

    // Search filter (name or domain)
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        m => m.name.toLowerCase().includes(query) || m.domain.toLowerCase().includes(query)
      );
    }

    // Health Status filter
    if (filters.statuses.length > 0) {
      result = result.filter(m => filters.statuses.includes(m.health.status));
    }

    // Subscription plan filter
    if (filters.plans.length > 0) {
      result = result.filter(m => filters.plans.includes(m.plan));
    }

    // Sorting
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'healthAsc':
          return a.health.overallScore - b.health.overallScore;
        case 'healthDesc':
          return b.health.overallScore - a.health.overallScore;
        case 'mrrDesc':
          return b.mrr - a.mrr;
        case 'nameAsc':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return result;
  }, [merchants, filters]);

  const selectedMerchant = useMemo(() => {
    if (!selectedMerchantId) return null;
    return merchants.find(m => m.id === selectedMerchantId) || null;
  }, [merchants, selectedMerchantId]);

  // Filter setters
  const setSearch = (search: string) => setFilters(prev => ({ ...prev, search }));
  
  const toggleStatusFilter = (status: string) => {
    setFilters(prev => {
      const statuses = prev.statuses.includes(status)
        ? prev.statuses.filter(s => s !== status)
        : [...prev.statuses, status];
      return { ...prev, statuses };
    });
  };

  const togglePlanFilter = (plan: string) => {
    setFilters(prev => {
      const plans = prev.plans.includes(plan)
        ? prev.plans.filter(p => p !== plan)
        : [...prev.plans, plan];
      return { ...prev, plans };
    });
  };

  const setSortBy = (sortBy: FilterState['sortBy']) => setFilters(prev => ({ ...prev, sortBy }));
  
  const resetFilters = () => {
    setFilters({
      search: '',
      statuses: [],
      plans: [],
      sortBy: 'healthAsc'
    });
  };

  // Perform Playbook Action Simulator
  const executePlaybookAction = async (merchantId: string, actionId: string) => {
    if (terminalExecuting[merchantId]) return;

    setTerminalExecuting(prev => ({ ...prev, [merchantId]: true }));
    setActivePanelTab('terminal'); // Auto switch to terminal to view execution

    const merchant = merchants.find(m => m.id === merchantId);
    if (!merchant) return;

    const timestamp = () => `[${new Date().toLocaleTimeString()}]`;
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    addTerminalLog(merchantId, `\n$ swym-cli action run --id=${actionId} --store=${merchant.domain}`);
    await delay(300);

    try {
      if (actionId === 'reconnect_webhook') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Validating active Shopify API sessions...`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Found API credentials for user: OAuth_Token_Live_**`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Revoking existing stuck webhook endpoints...`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Registering new endpoint: https://api.swym.it/v2/shopify/webhooks`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Sending webhook validation challenge payload...`);
        await delay(300);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Webhook handshake response: 200 OK. Challenge verified.`);
        addTerminalLog(merchantId, `${timestamp()} [INFO] Active webhook sync established. Listening for orders, carts, inventory.`);

        // Update local merchant model in state
        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            telemetry: {
              ...m.telemetry,
              webhookFailures30d: 0
            },
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Webhooks Reconnected',
                description: 'Shopify webhook subscription successfully re-registered via CX Admin Dashboard CLI.',
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            // Remove this recommendation as it is resolved
            recommendations: m.recommendations.map(r => r.actionId === 'reconnect_webhook' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'trigger_catalog_sync') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Catalog Sync triggered for store: ${merchant.domain}`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Connection to Shopify GraphQL Admin established.`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Reading collections index. Found 47 product categories.`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Re-indexing 3,421 product SKU nodes into Swym Search Cache...`);
        await delay(600);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Re-indexing completed. Cache updated.`);
        addTerminalLog(merchantId, `${timestamp()} [INFO] Catalog synchronization Status: SYNCED.`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            telemetry: {
              ...m.telemetry,
              catalogSyncStatus: 'synced' as const,
              lastCatalogSync: new Date().toISOString()
            },
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Catalog Sync Triggered',
                description: 'Full catalog re-indexing executed. Sync cache refreshed.',
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'trigger_catalog_sync' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'resolve_ticket') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Accessing Zendesk Integration API...`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Syncing tickets for account: ${merchant.name}`);
        const openTicket = merchant.supportHistory.find(t => t.status !== 'resolved');
        const ticketId = openTicket ? openTicket.id : 'unknown';
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Updating Zendesk ticket #${ticketId} to status: RESOLVED`);
        await delay(600);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Ticket status updated in Zendesk CRM database.`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            supportHistory: m.supportHistory.map(t => t.status !== 'resolved' ? { ...t, status: 'resolved' as const, resolvedAt: new Date().toISOString(), csatScore: 5 } : t),
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Support Ticket Resolved',
                description: `Zendesk ticket #${ticketId} marked resolved. CX team verified fix directly.`,
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'resolve_ticket' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'schedule_onboarding') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Fetching primary owner email for store...`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Dispatching outreach playbook template...`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Success expansion outreach email sent to store admin.`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            telemetry: {
              ...m.telemetry,
              wishlistUsage: {
                ...m.telemetry.wishlistUsage,
                // Simulate they enabled features following onboarding
                featureAdoptionRate: Math.max(75, m.telemetry.wishlistUsage.featureAdoptionRate + 25),
                enabledFeatures: [...new Set([...m.telemetry.wishlistUsage.enabledFeatures, 'custom_css', 'email_reminders'])]
              }
            },
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'CS Outreach Sent',
                description: 'Outreach playbook email sent to schedule a custom integration configuration review.',
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'schedule_onboarding' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'propose_back_in_stock') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Compiling Back in Stock ROI projection for ${merchant.name}...`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Found ${merchant.telemetry.orderVolume30d} orders. Estimating 12% sales lift.`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Proactive ROI report generated.`);
        addTerminalLog(merchantId, `${timestamp()} [INFO] Activating Back in Stock settings in telemetry simulation...`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            telemetry: {
              ...m.telemetry,
              backInStockUsage: {
                enabled: true,
                smsAlertsSent: 120,
                emailAlertsSent: 450,
                revenueRecovered30d: 3200
              }
            },
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Back in Stock Configured',
                description: 'Generated Back in Stock ROI deck and activated alerts on store theme settings.',
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'propose_back_in_stock' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'escalate_engineering') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Connecting to Jira Project: SWYM_CORE...`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Filing bug ticket in backlog. Component: Webhooks / Shopify Integration.`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Created Jira Ticket SWYM-8402. Assigned to Tier 3 integration team.`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Escalated to Engineering',
                description: 'Filed Jira Ticket SWYM-8402 for Tier 3 engineering webhook debugging investigation.',
                severity: 'warning' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'escalate_engineering' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));

      } else if (actionId === 'mrr_review') {
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Generating account value and ROI report PDF...`);
        await delay(500);
        addTerminalLog(merchantId, `${timestamp()} [EXEC] Calculating wishlist value addition...`);
        await delay(400);
        addTerminalLog(merchantId, `${timestamp()} [SUCCESS] Performance review report sent to store account managers.`);

        setMerchants(prev => prev.map(m => {
          if (m.id !== merchantId) return m;
          const updatedRaw = {
            ...m,
            telemetry: {
              ...m.telemetry,
              mrrTrend: Math.max(0.0, m.telemetry.mrrTrend + 0.10) // simulate business recovery or stabilization
            },
            timelineEvents: [
              {
                id: `ev-act-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'action_taken' as const,
                title: 'Strategic MRR Review Initiated',
                description: 'Sent commercial performance analysis PDF showing Swym Wishlist and Back in Stock ROI calculations.',
                severity: 'success' as const
              },
              ...m.timelineEvents
            ],
            recommendations: m.recommendations.map(r => r.actionId === 'mrr_review' ? { ...r, status: 'completed' as const } : r)
          };
          return buildMerchant(updatedRaw);
        }));
      }

      addTerminalLog(merchantId, `${timestamp()} [DONE] Playbook action execution sequence finished successfully.`);
    } catch (e) {
      addTerminalLog(merchantId, `${timestamp()} [ERROR] Playbook action failed: ${e instanceof Error ? e.message : 'Unknown network failure'}`);
    } finally {
      setTerminalExecuting(prev => ({ ...prev, [merchantId]: false }));
    }
  };

  return (
    <MerchantContext.Provider
      value={{
        merchants,
        filteredMerchants,
        selectedMerchant,
        selectedMerchantId,
        setSelectedMerchantId,
        filters,
        setSearch,
        toggleStatusFilter,
        togglePlanFilter,
        setSortBy,
        resetFilters,
        executePlaybookAction,
        terminalLogs,
        terminalExecuting,
        addTerminalLog,
        clearTerminalLogs,
        activePanelTab,
        setActivePanelTab
      }}
    >
      {children}
    </MerchantContext.Provider>
  );
}

export function useMerchants() {
  const context = useContext(MerchantContext);
  if (!context) {
    throw new Error('useMerchants must be used within a MerchantProvider');
  }
  return context;
}
