import { useMerchants } from '../../context/MerchantContext';
import { Search, RotateCcw, Filter, ArrowUpDown } from 'lucide-react';

export function FilterSidebar() {
  const {
    filters,
    setSearch,
    toggleStatusFilter,
    togglePlanFilter,
    setSortBy,
    resetFilters,
    filteredMerchants
  } = useMerchants();

  const statuses: ('Healthy' | 'Needs Attention' | 'At Risk' | 'Critical')[] = [
    'Healthy',
    'Needs Attention',
    'At Risk',
    'Critical'
  ];
  
  const plans: ('Starter' | 'Pro' | 'Shopify Plus' | 'Enterprise')[] = [
    'Starter',
    'Pro',
    'Shopify Plus',
    'Enterprise'
  ];

  const hasActiveFilters = 
    filters.search || 
    filters.statuses.length > 0 || 
    filters.plans.length > 0 || 
    filters.sortBy !== 'healthAsc';

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-content p-6 shadow-sm-custom space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-center space-x-2 text-[#0F172A] font-semibold text-sm">
          <Filter className="w-4 h-4 text-[#6D28FF]" />
          <span>Search & Filters</span>
        </div>
        <span className="text-xs text-[#94A3B8] font-mono">
          Found {filteredMerchants.length}
        </span>
      </div>

      {/* Search Input */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] font-sans">
          Store Name or Domain
        </label>
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores..."
            className="w-full pl-10 pr-4 py-2 border border-[#E5E7EB] rounded-input text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#6D28FF] focus:ring-1 focus:ring-[#6D28FF]"
          />
        </div>
      </div>

      {/* Sort selection */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] font-sans">
          Sort Portfolio By
        </label>
        <div className="relative">
          <ArrowUpDown className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8] pointer-events-none" />
          <select
            value={filters.sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full pl-10 pr-4 py-2 border border-[#E5E7EB] rounded-input text-sm text-[#0F172A] bg-white focus:outline-none focus:border-[#6D28FF] focus:ring-1 focus:ring-[#6D28FF] appearance-none"
          >
            <option value="healthAsc">Health: At Risk First (Asc)</option>
            <option value="healthDesc">Health: Healthy First (Desc)</option>
            <option value="mrrDesc">Revenue: High MRR First</option>
            <option value="nameAsc">Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Status filters */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] font-sans">
          Health Status
        </label>
        <div className="space-y-2 pt-1">
          {statuses.map((status) => {
            const isChecked = filters.statuses.includes(status);
            return (
              <label key={status} className="flex items-center space-x-3 cursor-pointer group select-none">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleStatusFilter(status)}
                  className="rounded text-[#6D28FF] focus:ring-[#6D28FF] border-[#E5E7EB] w-4 h-4 cursor-pointer"
                />
                <span className={`text-sm transition-colors duration-150 ${
                  isChecked ? 'text-[#0F172A] font-medium' : 'text-[#475569] group-hover:text-[#0F172A]'
                }`}>
                  {status}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Plan filters */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] font-sans">
          Shopify Plan Tiers
        </label>
        <div className="space-y-2 pt-1">
          {plans.map((plan) => {
            const isChecked = filters.plans.includes(plan);
            return (
              <label key={plan} className="flex items-center space-x-3 cursor-pointer group select-none">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => togglePlanFilter(plan)}
                  className="rounded text-[#6D28FF] focus:ring-[#6D28FF] border-[#E5E7EB] w-4 h-4 cursor-pointer"
                />
                <span className={`text-sm transition-colors duration-150 ${
                  isChecked ? 'text-[#0F172A] font-medium' : 'text-[#475569] group-hover:text-[#0F172A]'
                }`}>
                  {plan}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Reset filters button */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="w-full flex items-center justify-center space-x-2 py-2 text-xs font-medium text-[#475569] hover:text-[#6D28FF] border border-[#E5E7EB] hover:bg-[#F5F7FB] rounded-input transition-colors duration-200"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      )}
    </div>
  );
}
