import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import type { Merchant } from '../../types';

interface ChartProps {
  merchants: Merchant[];
}

// ----------------------------------------------------
// 1. HEALTH DISTRIBUTION CHART
// ----------------------------------------------------
export function HealthDistributionChart({ merchants }: ChartProps) {
  const counts = merchants.reduce(
    (acc, m) => {
      acc[m.health.status] = (acc[m.health.status] || 0) + 1;
      return acc;
    },
    { Healthy: 0, 'Needs Attention': 0, 'At Risk': 0, Critical: 0 } as Record<string, number>
  );

  const data = [
    { name: 'Healthy', count: counts.Healthy, color: '#10B981' },
    { name: 'Needs Attention', count: counts['Needs Attention'], color: '#F59E0B' },
    { name: 'At Risk', count: counts['At Risk'], color: '#3B82F6' },
    { name: 'Critical', count: counts.Critical, color: '#EF4444' }
  ];

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
          <XAxis 
            dataKey="name" 
            stroke="#94A3B8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#94A3B8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
            allowDecimals={false} 
          />
          <Tooltip
            cursor={{ fill: 'rgba(109, 40, 255, 0.02)' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const dataItem = payload[0].payload;
                return (
                  <div className="bg-[#0B1020] border border-[#1F2937] text-white p-3 rounded-btn shadow-md-custom text-xs">
                    <p className="font-semibold text-slate-300">{dataItem.name}</p>
                    <p className="mt-1 font-mono text-white text-base">
                      {dataItem.count} <span className="text-slate-400 text-xs">Merchants</span>
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={45}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ----------------------------------------------------
// 2. HEALTH & REVENUE BY PLAN
// ----------------------------------------------------
export function PlanPerformanceChart({ merchants }: ChartProps) {
  const planStats = merchants.reduce((acc, m) => {
    if (!acc[m.plan]) {
      acc[m.plan] = { totalScore: 0, count: 0, mrr: 0 };
    }
    acc[m.plan].totalScore += m.health.overallScore;
    acc[m.plan].count += 1;
    acc[m.plan].mrr += m.mrr;
    return acc;
  }, {} as Record<string, { totalScore: number; count: number; mrr: number }>);

  const plansOrder = ['Starter', 'Pro', 'Shopify Plus', 'Enterprise'];
  const data = plansOrder
    .filter(plan => planStats[plan])
    .map(plan => ({
      name: plan,
      avgHealth: Math.round(planStats[plan].totalScore / planStats[plan].count),
      mrr: planStats[plan].mrr,
      count: planStats[plan].count
    }));

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
          <XAxis 
            dataKey="name" 
            stroke="#94A3B8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            yAxisId="left"
            stroke="#6D28FF" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            label={{ value: 'Avg Health (%)', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 10, offset: 0 }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            stroke="#0EA5E9" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            label={{ value: 'Total MRR ($)', angle: 90, position: 'insideRight', fill: '#94A3B8', fontSize: 10, offset: 0 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(109, 40, 255, 0.02)' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const dataItem = payload[0].payload;
                return (
                  <div className="bg-[#0B1020] border border-[#1F2937] text-white p-3 rounded-btn shadow-md-custom text-xs">
                    <p className="font-semibold text-slate-300">{dataItem.name} Tier</p>
                    <div className="mt-2 space-y-1 font-mono">
                      <p className="text-[#A78BFA]">
                        Avg Health: <span className="text-white text-sm font-bold">{dataItem.avgHealth}%</span>
                      </p>
                      <p className="text-[#38BDF8]">
                        Total MRR: <span className="text-white text-sm font-bold">${dataItem.mrr.toLocaleString()}</span>
                      </p>
                      <p className="text-slate-400">
                        Stores: <span className="text-white font-bold">{dataItem.count}</span>
                      </p>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar yAxisId="left" dataKey="avgHealth" fill="#6D28FF" radius={[6, 6, 0, 0]} maxBarSize={30} />
          <Bar yAxisId="right" dataKey="mrr" fill="#0EA5E9" radius={[6, 6, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ----------------------------------------------------
// 3. FEATURE ADOPTION HEATMAP (AGGREGATE)
// ----------------------------------------------------
export function FeatureAdoptionChart({ merchants }: ChartProps) {
  const totalStores = merchants.length;
  
  const stats = merchants.reduce(
    (acc, m) => {
      const features = m.telemetry.wishlistUsage.enabledFeatures;
      if (features.includes('wishlist_page')) acc.wishlistPage += 1;
      if (features.includes('email_reminders')) acc.emailReminders += 1;
      if (features.includes('guest_wishlist')) acc.guestWishlist += 1;
      if (features.includes('custom_css')) acc.customCss += 1;
      if (m.telemetry.backInStockUsage.enabled) acc.backInStock += 1;
      return acc;
    },
    { wishlistPage: 0, emailReminders: 0, guestWishlist: 0, customCss: 0, backInStock: 0 }
  );

  const data = [
    { name: 'Wishlist Page', rate: Math.round((stats.wishlistPage / totalStores) * 100), color: '#7C3AED' },
    { name: 'Email Reminders', rate: Math.round((stats.emailReminders / totalStores) * 100), color: '#8B5CF6' },
    { name: 'Guest Wishlist', rate: Math.round((stats.guestWishlist / totalStores) * 100), color: '#A78BFA' },
    { name: 'Custom CSS CSS', rate: Math.round((stats.customCss / totalStores) * 100), color: '#C084FC' },
    { name: 'Back In Stock Alerts', rate: Math.round((stats.backInStock / totalStores) * 100), color: '#EC4899' }
  ].sort((a, b) => b.rate - a.rate);

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 20, left: 35, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
          <XAxis 
            type="number" 
            domain={[0, 100]} 
            stroke="#94A3B8" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(val) => `${val}%`}
          />
          <YAxis 
            dataKey="name" 
            type="category" 
            stroke="#475569" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false}
            width={110}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const dataItem = payload[0].payload;
                return (
                  <div className="bg-[#0B1020] border border-[#1F2937] text-white p-3 rounded-btn shadow-md-custom text-xs">
                    <p className="font-semibold text-slate-300">{dataItem.name}</p>
                    <p className="mt-1 font-mono text-white text-base">
                      {dataItem.rate}% <span className="text-slate-400 text-xs">Adoption Rate</span>
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="rate" radius={[0, 6, 6, 0]} maxBarSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ----------------------------------------------------
// 4. TECHNICAL ISSUES & HEALTH INDEX
// ----------------------------------------------------
export function TechnicalIssuesChart({ merchants }: ChartProps) {
  // Sort merchants by API error rate + webhook failure severity to show top 8 problematic accounts
  const problemAccounts = [...merchants]
    .filter(m => m.telemetry.webhookFailures30d > 0 || m.telemetry.apiErrorRate > 1)
    .sort((a, b) => {
      const bSeverity = b.telemetry.webhookFailures30d * 5 + b.telemetry.apiErrorRate * 4;
      const aSeverity = a.telemetry.webhookFailures30d * 5 + a.telemetry.apiErrorRate * 4;
      return bSeverity - aSeverity;
    })
    .slice(0, 7);

  const data = problemAccounts.map(m => ({
    name: m.name.length > 12 ? m.name.substring(0, 10) + '..' : m.name,
    webhooks: m.telemetry.webhookFailures30d,
    apiErrors: parseFloat(m.telemetry.apiErrorRate.toFixed(1)),
    overallScore: m.health.overallScore
  }));

  return (
    <div className="h-[260px] w-full">
      {data.length === 0 ? (
        <div className="h-full flex items-center justify-center text-[#94A3B8] text-sm">
          No technical deficits recorded across accounts.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis 
              dataKey="name" 
              stroke="#94A3B8" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
            />
            <YAxis 
              stroke="#94A3B8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false} 
            />
            <Tooltip
              cursor={{ fill: 'rgba(109, 40, 255, 0.02)' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const dataItem = payload[0].payload;
                  return (
                    <div className="bg-[#0B1020] border border-[#1F2937] text-white p-3 rounded-btn shadow-md-custom text-xs">
                      <p className="font-semibold text-slate-300">{dataItem.name}</p>
                      <div className="mt-2 space-y-1 font-mono">
                        <p className="text-[#38BDF8]">
                          Webhook Failures: <span className="text-white text-sm font-bold">{dataItem.webhooks}</span>
                        </p>
                        <p className="text-[#FCA5A5]">
                          API Error Rate: <span className="text-white text-sm font-bold">{dataItem.apiErrors}%</span>
                        </p>
                        <p className="text-[#A78BFA]">
                          Overall Health: <span className="text-white font-bold">{dataItem.overallScore}%</span>
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="webhooks" fill="#EF4444" name="Webhook Failures" radius={[6, 6, 0, 0]} maxBarSize={15} />
            <Bar dataKey="apiErrors" fill="#3B82F6" name="API Error Rate (%)" radius={[6, 6, 0, 0]} maxBarSize={15} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
