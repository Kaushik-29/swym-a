import { useMerchants } from '../../context/MerchantContext';
import { Activity, ShieldAlert, CheckCircle, AlertTriangle, AlertCircle, TrendingUp } from 'lucide-react';

export function MetricCards() {
  const { merchants } = useMerchants();

  const total = merchants.length;
  
  const statusCounts = merchants.reduce(
    (acc, m) => {
      acc[m.health.status] = (acc[m.health.status] || 0) + 1;
      return acc;
    },
    { Healthy: 0, 'Needs Attention': 0, 'At Risk': 0, Critical: 0 } as Record<string, number>
  );

  const avgHealth = total > 0 
    ? Math.round(merchants.reduce((sum, m) => sum + m.health.overallScore, 0) / total)
    : 0;

  const cards = [
    {
      title: 'Total Merchants',
      value: total,
      subtext: 'Monitored accounts',
      icon: Activity,
      colorClass: 'text-[#6D28FF] bg-[#6D28FF]/5 border-[#6D28FF]/10'
    },
    {
      title: 'Healthy Status',
      value: statusCounts.Healthy,
      subtext: `${total ? Math.round((statusCounts.Healthy / total) * 100) : 0}% of portfolio`,
      icon: CheckCircle,
      colorClass: 'text-[#10B981] bg-[#10B981]/5 border-[#10B981]/10'
    },
    {
      title: 'Needs Attention',
      value: statusCounts['Needs Attention'],
      subtext: 'Sub-optimal health',
      icon: AlertTriangle,
      colorClass: 'text-[#F59E0B] bg-[#F59E0B]/5 border-[#F59E0B]/10'
    },
    {
      title: 'At Risk',
      value: statusCounts['At Risk'],
      subtext: 'High churn probability',
      icon: ShieldAlert,
      colorClass: 'text-[#3B82F6] bg-[#3B82F6]/5 border-[#3B82F6]/10',
      pulse: statusCounts['At Risk'] > 0
    },
    {
      title: 'Critical Accounts',
      value: statusCounts.Critical,
      subtext: 'Urgent intervention req.',
      icon: AlertCircle,
      colorClass: 'text-[#EF4444] bg-[#EF4444]/5 border-[#EF4444]/10',
      pulse: statusCounts.Critical > 0
    },
    {
      title: 'Avg Health Score',
      value: `${avgHealth}%`,
      subtext: 'Aggregate portfolio score',
      icon: TrendingUp,
      colorClass: 'text-indigo-600 bg-indigo-50 border-indigo-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <div
            key={idx}
            className="relative bg-white border border-[#E5E7EB] rounded-metric p-5 shadow-sm-custom hover:translate-y-[-2px] transition-all duration-200"
          >
            {/* Status Pulse for At Risk and Critical */}
            {card.pulse && (
              <span className="absolute top-4 right-4 flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  card.title.includes('Critical') ? 'bg-[#EF4444]' : 'bg-[#3B82F6]'
                }`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  card.title.includes('Critical') ? 'bg-[#EF4444]' : 'bg-[#3B82F6]'
                }`} />
              </span>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-1.5 rounded-lg border ${card.colorClass}`}>
                <IconComponent className="w-4 h-4" />
              </div>
            </div>
            
            <div className="mt-3 flex items-baseline">
              <span className="text-3xl font-bold tracking-tight text-[#0F172A]">
                {card.value}
              </span>
            </div>
            
            <p className="mt-1 text-xs text-[#475569] truncate">
              {card.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
}
