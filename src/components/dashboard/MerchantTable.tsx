import { useMerchants } from '../../context/MerchantContext';
import { Badge } from '../ui/Badge';
import { ChevronRight, ArrowUpDown, DollarSign } from 'lucide-react';

export function MerchantTable() {
  const { filteredMerchants, selectedMerchantId, setSelectedMerchantId, filters, setSortBy } = useMerchants();

  const handleRowClick = (id: string) => {
    setSelectedMerchantId(id);
  };

  const handleSortToggle = (field: 'health' | 'mrr' | 'name') => {
    if (field === 'health') {
      setSortBy(filters.sortBy === 'healthAsc' ? 'healthDesc' : 'healthAsc');
    } else if (field === 'mrr') {
      setSortBy(filters.sortBy === 'mrrDesc' ? 'nameAsc' : 'mrrDesc'); // simple toggle
    } else if (field === 'name') {
      setSortBy(filters.sortBy === 'nameAsc' ? 'healthAsc' : 'nameAsc');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#10B981]';
    if (score >= 60) return 'text-[#F59E0B]';
    if (score >= 40) return 'text-[#3B82F6]'; // Blue for At Risk
    return 'text-[#EF4444]'; // Red for Critical
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-content shadow-sm-custom overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAFC] border-b border-[#E5E7EB] text-xs font-semibold text-[#475569] uppercase tracking-wider select-none">
              <th className="py-4 px-5 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10">
                <button
                  onClick={() => handleSortToggle('name')}
                  className="flex items-center space-x-1 hover:text-[#6D28FF] transition-colors cursor-pointer"
                >
                  <span>Merchant</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-4 px-4 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">
                <button
                  onClick={() => handleSortToggle('health')}
                  className="flex items-center justify-center space-x-1 hover:text-[#6D28FF] transition-colors cursor-pointer w-full"
                >
                  <span>Health</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-4 px-3 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">Biz</th>
              <th className="py-4 px-3 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">Tech</th>
              <th className="py-4 px-3 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">Prod</th>
              <th className="py-4 px-3 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">Cust</th>
              <th className="py-4 px-4 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10 text-center">Status</th>
              <th className="py-4 px-5 font-semibold text-[#475569] sticky top-0 bg-[#FAFAFC] z-10">Next Playbook Action</th>
              <th className="py-4 pr-5 sticky top-0 bg-[#FAFAFC] z-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9] text-sm text-[#0F172A]">
            {filteredMerchants.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-[#94A3B8] italic bg-white">
                  No merchants match the selected filters.
                </td>
              </tr>
            ) : (
              filteredMerchants.map((merchant) => {
                const isSelected = selectedMerchantId === merchant.id;
                const nextAction = merchant.recommendations.find(r => r.status === 'pending') || merchant.recommendations[0];
                
                return (
                  <tr
                    key={merchant.id}
                    onClick={() => handleRowClick(merchant.id)}
                    className={`cursor-pointer hover:bg-[#F5F7FB]/50 transition-colors duration-150 group ${
                      isSelected ? 'bg-[#6D28FF]/5 hover:bg-[#6D28FF]/5' : ''
                    }`}
                  >
                    {/* Merchant & Plan */}
                    <td className="py-4 px-5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 group-hover:text-[#6D28FF] transition-colors">
                          {merchant.name}
                        </span>
                        <div className="flex items-center space-x-2 mt-0.5 text-xs text-[#94A3B8]">
                          <span className="font-mono">{merchant.domain}</span>
                          <span>•</span>
                          <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">
                            {merchant.plan}
                          </span>
                          <span>•</span>
                          <span className="flex items-center text-slate-500 font-medium">
                            <DollarSign className="w-3 h-3" />
                            {merchant.mrr.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Overall Score */}
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className={`text-base font-bold font-mono ${getScoreColor(merchant.health.overallScore)}`}>
                          {merchant.health.overallScore}%
                        </span>
                        {/* Mini indicator bar */}
                        <div className="w-14 bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              merchant.health.status === 'Healthy' ? 'bg-[#10B981]' :
                              merchant.health.status === 'Needs Attention' ? 'bg-[#F59E0B]' :
                              merchant.health.status === 'At Risk' ? 'bg-[#3B82F6]' : 'bg-[#EF4444]'
                            }`}
                            style={{ width: `${merchant.health.overallScore}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Dimensions */}
                    <td className="py-4 px-3 text-center font-mono font-semibold text-xs">
                      <span className={getScoreColor(merchant.health.dimensions.business)}>
                        {merchant.health.dimensions.business}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-center font-mono font-semibold text-xs">
                      <span className={getScoreColor(merchant.health.dimensions.technical)}>
                        {merchant.health.dimensions.technical}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-center font-mono font-semibold text-xs">
                      <span className={getScoreColor(merchant.health.dimensions.productAdoption)}>
                        {merchant.health.dimensions.productAdoption}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-center font-mono font-semibold text-xs">
                      <span className={getScoreColor(merchant.health.dimensions.customer)}>
                        {merchant.health.dimensions.customer}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className="py-4 px-4 text-center">
                      <Badge variant={merchant.health.status}>
                        {merchant.health.status}
                      </Badge>
                    </td>

                    {/* Next Action */}
                    <td className="py-4 px-5">
                      {nextAction ? (
                        <div className="flex flex-col max-w-[280px]">
                          <span className="text-xs font-semibold text-[#6D28FF] tracking-wide uppercase">
                            {nextAction.type}
                          </span>
                          <span className="text-sm font-medium text-[#475569] truncate mt-0.5" title={nextAction.title}>
                            {nextAction.title}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No action pending</span>
                      )}
                    </td>

                    {/* Chevron Indicator */}
                    <td className="py-4 pr-5 text-right">
                      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-[#6D28FF] group-hover:translate-x-1 transition-all" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
