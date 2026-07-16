import { useState } from 'react';
import { useMerchants } from '../context/MerchantContext';
import { MetricCards } from '../components/dashboard/MetricCards';
import { FilterSidebar } from '../components/dashboard/FilterSidebar';
import { MerchantTable } from '../components/dashboard/MerchantTable';
import { DetailPanel } from '../components/dashboard/DetailPanel';
import {
  HealthDistributionChart,
  PlanPerformanceChart,
  FeatureAdoptionChart,
  TechnicalIssuesChart
} from '../components/charts/DashboardCharts';
import { BarChart3, ChevronDown, ChevronUp, Sparkles, CheckCircle2 } from 'lucide-react';

export function DashboardPage() {
  const { selectedMerchantId, merchants } = useMerchants();
  const [chartsOpen, setChartsOpen] = useState(true);
  const [activeChartTab, setActiveChartTab] = useState<'distribution' | 'plans' | 'features' | 'technical'>('distribution');

  const criticalCount = merchants.filter(m => m.health.status === 'Critical').length;
  const riskCount = merchants.filter(m => m.health.status === 'At Risk').length;
  
  return (
    <div className="min-h-screen bg-[#FAFAFC] engineering-grid py-8 px-6 md:px-8">
      <div className="max-w-[1520px] mx-auto space-y-6">
        
        {/* Header Block */}
        <header className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#E5E7EB]">
          <div>
            <div className="flex items-center space-x-2 text-[#6D28FF] font-semibold text-xs uppercase tracking-wider select-none">
              <Sparkles className="w-4 h-4 text-[#6D28FF] animate-pulse" />
              <span>Swym Merchant Success Intelligence</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] mt-1 select-none">
              Account Health & Next Playbook Actions
            </h1>
            <p className="text-sm text-[#475569] mt-1 select-none">
              Proactive churn prevention decision support for Customer Experience Engineers.
            </p>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-4 select-none">
            <div className="bg-white border border-[#E5E7EB] px-4 py-2 rounded-input shadow-sm-custom text-right">
              <span className="block text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">Active Alerts</span>
              <span className="text-sm font-bold font-mono text-slate-800 flex items-center justify-end mt-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] inline-block mr-1.5 animate-ping" />
                {criticalCount} Critical / {riskCount} At Risk
              </span>
            </div>
            <div className="flex items-center space-x-2 bg-white border border-[#E5E7EB] p-1.5 rounded-input shadow-sm-custom">
              <div className="w-8 h-8 rounded-full bg-[#6D28FF]/10 text-[#6D28FF] font-bold text-xs flex items-center justify-center">
                CX
              </div>
              <div className="hidden lg:block pr-2">
                <span className="block text-xs font-bold text-[#0F172A] leading-3">CX Engineer</span>
                <span className="text-[10px] text-[#94A3B8] font-mono leading-none">operator@swym.co</span>
              </div>
            </div>
          </div>
        </header>

        {/* Metric Summary Cards */}
        <section className="select-none">
          <MetricCards />
        </section>

        {/* Collapsible Telemetry Charts Section */}
        <section className="bg-white border border-[#E5E7EB] rounded-content shadow-sm-custom overflow-hidden transition-all duration-300">
          <div
            onClick={() => setChartsOpen(!chartsOpen)}
            className="flex items-center justify-between px-6 py-4 border-b border-[#F1F5F9] cursor-pointer hover:bg-slate-50/50 transition-colors select-none"
          >
            <div className="flex items-center space-x-2.5">
              <BarChart3 className="w-5 h-5 text-[#6D28FF]" />
              <span className="font-semibold text-sm text-[#0F172A]">Portfolio Telemetry Analytics</span>
            </div>
            <button className="text-slate-400 hover:text-slate-600">
              {chartsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {chartsOpen && (
            <div className="p-6">
              {/* Tab Selector Buttons */}
              <div className="flex border-b border-[#E5E7EB] pb-3 mb-6 space-x-6 text-sm font-semibold tracking-wide select-none">
                <button
                  onClick={() => setActiveChartTab('distribution')}
                  className={`pb-3 border-b-2 transition-all cursor-pointer ${
                    activeChartTab === 'distribution'
                      ? 'border-[#6D28FF] text-[#6D28FF]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Health Distribution
                </button>
                <button
                  onClick={() => setActiveChartTab('plans')}
                  className={`pb-3 border-b-2 transition-all cursor-pointer ${
                    activeChartTab === 'plans'
                      ? 'border-[#6D28FF] text-[#6D28FF]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Health & MRR by Plan Tier
                </button>
                <button
                  onClick={() => setActiveChartTab('features')}
                  className={`pb-3 border-b-2 transition-all cursor-pointer ${
                    activeChartTab === 'features'
                      ? 'border-[#6D28FF] text-[#6D28FF]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Product Feature Enablement
                </button>
                <button
                  onClick={() => setActiveChartTab('technical')}
                  className={`pb-3 border-b-2 transition-all cursor-pointer ${
                    activeChartTab === 'technical'
                      ? 'border-[#6D28FF] text-[#6D28FF]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Technical Telemetry Deficits
                </button>
              </div>

              {/* Chart Renderer */}
              <div className="transition-all duration-300">
                {activeChartTab === 'distribution' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                      <HealthDistributionChart merchants={merchants} />
                    </div>
                    <div className="bg-[#FAFAFC] border border-[#E5E7EB] p-5 rounded-metric text-xs text-[#475569] space-y-3 leading-relaxed flex flex-col justify-center select-none">
                      <span className="font-semibold text-sm text-[#0F172A] block">Diagnostic Summary</span>
                      <p>
                        The portfolio currently holds <span className="font-bold text-[#10B981]">Healthy</span> status for most accounts. 
                        However, <span className="font-bold text-[#EF4444]">{criticalCount} stores</span> require immediate engineering or onboarding intervention before uninstalls fire off.
                      </p>
                      <div className="flex items-center space-x-2 text-[#6D28FF] font-medium mt-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Recommended action is flagged for each affected account below.</span>
                      </div>
                    </div>
                  </div>
                )}
                {activeChartTab === 'plans' && (
                  <PlanPerformanceChart merchants={merchants} />
                )}
                {activeChartTab === 'features' && (
                  <FeatureAdoptionChart merchants={merchants} />
                )}
                {activeChartTab === 'technical' && (
                  <TechnicalIssuesChart merchants={merchants} />
                )}
              </div>
            </div>
          )}
        </section>

        {/* Master Detail Split Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Filter Sidebar & Merchant Table */}
          <div className={`space-y-6 transition-all duration-300 ${
            selectedMerchantId ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}>
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
              <div className="xl:col-span-1">
                <FilterSidebar />
              </div>
              <div className="xl:col-span-3">
                <MerchantTable />
              </div>
            </div>
          </div>

          {/* Right Column: Selected Merchant Detail Panel */}
          {selectedMerchantId && (
            <div className="lg:col-span-4 sticky top-6 h-[calc(100vh-120px)] min-h-[600px] transition-all duration-300">
              <DetailPanel />
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
