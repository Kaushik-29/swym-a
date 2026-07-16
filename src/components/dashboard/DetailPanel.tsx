import { useMerchants } from '../../context/MerchantContext';
import { Button } from '../ui/Button';
import { InteractiveTerminal } from '../terminal/InteractiveTerminal';
import { useTypingEffect } from '../../hooks/useTypingEffect';
import {
  X,
  ExternalLink,
  DollarSign,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Play,
  Terminal,
  LifeBuoy,
  CheckCircle2,
  Calendar,
  Sparkles
} from 'lucide-react';

export function DetailPanel() {
  const {
    selectedMerchant,
    setSelectedMerchantId,
    executePlaybookAction,
    terminalExecuting,
    activePanelTab,
    setActivePanelTab
  } = useMerchants();

  if (!selectedMerchant) return null;

  const m = selectedMerchant;
  const typedInsight = useTypingEffect(m.aiInsight, 8);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#10B981]';
    if (score >= 60) return 'text-[#F59E0B]';
    if (score >= 40) return 'text-[#3B82F6]'; // Blue for At Risk
    return 'text-[#EF4444]'; // Red for Critical
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-[#10B981]';
    if (score >= 60) return 'bg-[#F59E0B]';
    if (score >= 40) return 'bg-[#3B82F6]';
    return 'bg-[#EF4444]';
  };

  // SVG Radial Gauge parameters
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (m.health.overallScore / 100) * circumference;

  const handleActionClick = async (actionId: string) => {
    await executePlaybookAction(m.id, actionId);
  };

  return (
    <div className="flex flex-col bg-white border border-[#E5E7EB] rounded-content shadow-md-custom overflow-hidden h-full">
      
      {/* Header Profile Section */}
      <div className="p-6 border-b border-[#F1F5F9] relative bg-slate-50/50">
        <button
          onClick={() => setSelectedMerchantId(null)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start space-x-3">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-[#0F172A] truncate pr-8">{m.name}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <a
                href={`https://${m.domain}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[#6D28FF] hover:underline flex items-center"
              >
                <span>{m.domain}</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
              <span className="text-[#94A3B8]">•</span>
              <span className="text-xs text-slate-500 font-medium">Joined {new Date(m.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Top summary row */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white border border-[#E5E7EB] p-2.5 rounded-input text-center shadow-sm-custom">
            <span className="block text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Plan Tier</span>
            <span className="font-mono text-xs font-bold text-slate-700 mt-1 block">{m.plan}</span>
          </div>
          <div className="bg-white border border-[#E5E7EB] p-2.5 rounded-input text-center shadow-sm-custom">
            <span className="block text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Monthly MRR</span>
            <span className="font-mono text-xs font-bold text-slate-700 mt-1 flex items-center justify-center">
              <DollarSign className="w-3.5 h-3.5 text-slate-500" />
              {m.mrr.toLocaleString()}
            </span>
          </div>
          <div className="bg-white border border-[#E5E7EB] p-2.5 rounded-input text-center shadow-sm-custom">
            <span className="block text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">MRR Trend</span>
            <span className={`font-mono text-xs font-bold mt-1 flex items-center justify-center ${
              m.telemetry.mrrTrend >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'
            }`}>
              {m.telemetry.mrrTrend >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
              )}
              {m.telemetry.mrrTrend >= 0 ? '+' : ''}
              {Math.round(m.telemetry.mrrTrend * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Menu Navigation */}
      <div className="flex bg-[#F5F7FB] border-b border-[#E5E7EB] px-2 py-1.5 select-none">
        <button
          onClick={() => setActivePanelTab('overview')}
          className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            activePanelTab === 'overview'
              ? 'bg-white text-[#6D28FF] shadow-sm-custom'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Overview</span>
        </button>
        <button
          onClick={() => setActivePanelTab('terminal')}
          className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            activePanelTab === 'terminal'
              ? 'bg-white text-[#6D28FF] shadow-sm-custom'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Terminal CLI</span>
        </button>
        <button
          onClick={() => setActivePanelTab('tickets')}
          className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            activePanelTab === 'tickets'
              ? 'bg-white text-[#6D28FF] shadow-sm-custom'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>Tickets & Logs</span>
        </button>
      </div>

      {/* Panel Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* TABS OVERVIEW */}
        {activePanelTab === 'overview' && (
          <>
            {/* Health Score Gauge Section */}
            <div className="flex items-center space-x-6 bg-slate-50 border border-slate-200/60 p-4 rounded-metric shadow-sm-custom">
              {/* Radial Circle Gauge */}
              <div className="relative flex items-center justify-center">
                <svg className="w-20 h-20 transform -rotate-90">
                  {/* Track circle */}
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    className="stroke-[#E2E8F0]"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    className={`transition-all duration-500 ease-out ${
                      m.health.status === 'Healthy' ? 'stroke-[#10B981]' :
                      m.health.status === 'Needs Attention' ? 'stroke-[#F59E0B]' :
                      m.health.status === 'At Risk' ? 'stroke-[#3B82F6]' : 'stroke-[#EF4444]'
                    }`}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className={`text-xl font-bold font-mono tracking-tighter ${getScoreColor(m.health.overallScore)}`}>
                    {m.health.overallScore}%
                  </span>
                </div>
              </div>

              {/* Four Dimension bars */}
              <div className="flex-1 space-y-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-0.5">
                    <span className="text-[#475569]">Business Performance (30%)</span>
                    <span className={getScoreColor(m.health.dimensions.business)}>{m.health.dimensions.business}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getScoreBg(m.health.dimensions.business)}`}
                      style={{ width: `${m.health.dimensions.business}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-0.5">
                    <span className="text-[#475569]">Technical Sync (30%)</span>
                    <span className={getScoreColor(m.health.dimensions.technical)}>{m.health.dimensions.technical}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getScoreBg(m.health.dimensions.technical)}`}
                      style={{ width: `${m.health.dimensions.technical}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-0.5">
                    <span className="text-[#475569]">Product Adoption (25%)</span>
                    <span className={getScoreColor(m.health.dimensions.productAdoption)}>{m.health.dimensions.productAdoption}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getScoreBg(m.health.dimensions.productAdoption)}`}
                      style={{ width: `${m.health.dimensions.productAdoption}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-0.5">
                    <span className="text-[#475569]">Customer & Support (15%)</span>
                    <span className={getScoreColor(m.health.dimensions.customer)}>{m.health.dimensions.customer}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getScoreBg(m.health.dimensions.customer)}`}
                      style={{ width: `${m.health.dimensions.customer}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* AI Assistant Insight Box */}
            <div className="bg-[#0B1020]/2 border border-[#1F2937]/10 p-5 rounded-content relative overflow-hidden bg-gradient-to-br from-violet-50/50 to-indigo-50/30">
              <div className="flex items-center space-x-2 text-[#6D28FF] font-semibold text-xs uppercase tracking-wider mb-2.5 select-none">
                <Sparkles className="w-4 h-4 text-[#6D28FF]" />
                <span>AI success co-pilot diagnostic</span>
              </div>
              <div className="text-sm text-[#334155] leading-relaxed font-sans min-h-[100px] whitespace-pre-wrap">
                {typedInsight || <span className="text-slate-400 italic">Analysing telemetry inputs...</span>}
              </div>
            </div>

            {/* Playbook Recommended Actions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8] uppercase tracking-wider select-none">
                <span>Recommended success playbook actions</span>
                <span>Prioritized</span>
              </div>

              <div className="space-y-3">
                {m.recommendations.map((action) => {
                  const isCompleted = action.status === 'completed';
                  const isExecuting = terminalExecuting[m.id] && action.status === 'pending';

                  return (
                    <div
                      key={action.id}
                      className={`border p-4 rounded-input shadow-sm-custom transition-all duration-200 ${
                        isCompleted 
                          ? 'bg-[#E6F4EA]/30 border-[#10B981]/20'
                          : 'bg-white border-[#E5E7EB] hover:scale-[1.01]'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 pr-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D28FF] bg-[#6D28FF]/5 px-1.5 py-0.5 rounded">
                              {action.type}
                            </span>
                            <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                              action.impact === 'High' ? 'bg-red-50 text-red-600' :
                              action.impact === 'Medium' ? 'bg-amber-50 text-amber-600' :
                              'bg-slate-50 text-slate-600'
                            }`}>
                              {action.impact} Impact
                            </span>
                          </div>
                          <h4 className={`text-sm font-semibold text-[#0F172A] mt-1.5 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                            {action.title}
                          </h4>
                          <p className={`text-xs text-[#475569] mt-1 ${isCompleted ? 'text-slate-400' : ''}`}>
                            {action.description}
                          </p>
                        </div>

                        {/* Execute Action Button */}
                        <div className="flex-shrink-0">
                          {isCompleted ? (
                            <div className="flex items-center space-x-1 text-[#137333] bg-[#E6F4EA] px-2.5 py-1.5 rounded-md text-xs font-semibold border border-[#10B981]/15 select-none">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Done</span>
                            </div>
                          ) : (
                            <Button
                              variant="secondary"
                              className="px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5"
                              onClick={() => handleActionClick(action.actionId)}
                              isLoading={isExecuting}
                              disabled={terminalExecuting[m.id]}
                            >
                              <Play className="w-3 h-3 text-[#6D28FF]" fill="#6D28FF" />
                              <span>Run Play</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Risk factors list */}
            {m.health.keyRiskFactors.length > 0 && (
              <div className="space-y-2 border-t border-[#F1F5F9] pt-4">
                <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider select-none">Active risk signals</span>
                <div className="space-y-2 mt-2">
                  {m.health.keyRiskFactors.map((risk, index) => (
                    <div key={index} className="flex items-start space-x-2 text-xs text-amber-700 bg-amber-50 border border-amber-200/50 p-2.5 rounded-md">
                      <AlertTriangle className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                      <span>{risk}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* TABS TERMINAL */}
        {activePanelTab === 'terminal' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8] uppercase tracking-wider select-none">
              <span>Diagnostic telemetry shell</span>
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                <span>Live agent connected</span>
              </span>
            </div>
            <InteractiveTerminal merchantId={m.id} />
            <div className="bg-slate-50 border border-[#E5E7EB] p-4 rounded-input text-xs text-[#475569] leading-relaxed">
              <span className="font-semibold block text-[#0F172A] mb-1 select-none">CLI Instructions</span>
              Run playbook actions in the Overview tab to dispatch diagnostic API packages. You will see real-time updates and success verifications printed in the terminal console.
            </div>
          </div>
        )}

        {/* TABS TICKETS & HISTORY */}
        {activePanelTab === 'tickets' && (
          <div className="space-y-6">
            
            {/* SUPPORT TICKETS SECTION */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider block select-none">Support Tickets History</span>
              {m.supportHistory.length === 0 ? (
                <div className="border border-dashed border-slate-200 p-6 rounded-input text-center text-slate-400 italic text-xs bg-slate-50/50">
                  No Zendesk tickets recorded for this account.
                </div>
              ) : (
                <div className="space-y-3">
                  {m.supportHistory.map((t) => (
                    <div key={t.id} className="border border-[#E5E7EB] p-4 rounded-input bg-white shadow-sm-custom">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#6D28FF]">#{t.id}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                            t.priority === 'urgent' ? 'bg-red-50 text-red-600 border border-red-100' :
                            t.priority === 'high' ? 'bg-amber-50 text-amber-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {t.priority}
                          </span>
                          <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                            t.status === 'open' ? 'bg-amber-100 text-amber-700' :
                            t.status === 'escalated' ? 'bg-purple-100 text-purple-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-[#0F172A] mt-2">{t.subject}</h4>
                      <div className="flex items-center justify-between mt-2.5 text-xs text-[#94A3B8]">
                        <span>Opened {new Date(t.createdAt).toLocaleDateString()}</span>
                        {t.csatScore && (
                          <span className="text-[#10B981] font-semibold">
                            CSAT: {t.csatScore}/5 ★
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* TIMELINE EVENTS SECTION */}
            <div className="space-y-3 pt-4 border-t border-[#F1F5F9]">
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider block select-none">Integration Timeline Events</span>
              <div className="relative border-l border-slate-200 pl-4 ml-2.5 space-y-5 py-2">
                {m.timelineEvents.map((ev) => (
                  <div key={ev.id} className="relative">
                    {/* Circle Node */}
                    <span className={`absolute -left-[24px] top-1.5 w-3 h-3 rounded-full border-2 border-white ring-4 ring-slate-50 ${
                      ev.severity === 'critical' ? 'bg-[#EF4444]' :
                      ev.severity === 'warning' ? 'bg-[#F59E0B]' :
                      ev.severity === 'success' ? 'bg-[#10B981]' : 'bg-[#3B82F6]'
                    }`} />
                    
                    <div className="text-xs text-slate-400 font-mono flex items-center space-x-1.5 select-none">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(ev.timestamp).toLocaleString()}</span>
                    </div>
                    
                    <h4 className="text-sm font-semibold text-slate-800 mt-1">{ev.title}</h4>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{ev.description}</p>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        )}

      </div>
    </div>
  );
}
