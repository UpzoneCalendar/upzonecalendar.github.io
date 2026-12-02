import { RotateCcw, Search, X } from 'lucide-react';
import {
  PLATFORMS,
  Platform,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_TYPES,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  TaskType,
} from '../types/task';

interface FilterToolbarProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
  matchedMonthCount: number;
  totalMonthCount: number;
}

export function FilterToolbar({
  filters,
  onChange,
  hasActiveFilters,
  onReset,
  matchedMonthCount,
  totalMonthCount,
}: FilterToolbarProps) {
  const selectClass =
    'h-8 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-700 transition-colors focus:border-indigo-500 focus:outline-none dark:border-[#2A2A32] dark:bg-[#18181D] dark:text-[#D4D4DD] dark:focus:border-indigo-400';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 sm:px-6 dark:border-[#25252B] dark:bg-[#141417]">
      {/* Left: Search + Filter Selects */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {/* Search Input */}
        <div className="relative min-w-[180px] flex-1 sm:max-w-[260px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-[#6E6E7C]" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Cari judul atau brief..."
            aria-label="Cari judul atau brief task"
            className="h-8 w-full rounded-md border border-zinc-200 bg-white pl-8 pr-7 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-indigo-500 focus:outline-none dark:border-[#2A2A32] dark:bg-[#18181D] dark:text-[#F4F4F6] dark:placeholder:text-[#6E6E7C] dark:focus:border-indigo-400"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, query: '' })}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Platform Filter */}
        <select
          aria-label="Filter Platform"
          value={filters.platform}
          onChange={(e) =>
            onChange({ ...filters, platform: e.target.value as 'All' | Platform })
          }
          className={selectClass}
        >
          <option value="All">Semua Platform</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {/* Type Filter */}
        <select
          aria-label="Filter Tipe"
          value={filters.type}
          onChange={(e) =>
            onChange({ ...filters, type: e.target.value as 'All' | TaskType })
          }
          className={selectClass}
        >
          <option value="All">Semua Tipe</option>
          {TASK_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          aria-label="Filter Status"
          value={filters.status}
          onChange={(e) =>
            onChange({ ...filters, status: e.target.value as 'All' | TaskStatus })
          }
          className={selectClass}
        >
          <option value="All">Semua Status</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Priority Filter */}
        <select
          aria-label="Filter Priority"
          value={filters.priority}
          onChange={(e) =>
            onChange({ ...filters, priority: e.target.value as 'All' | TaskPriority })
          }
          className={selectClass}
        >
          <option value="All">Semua Priority</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Right: Active filter feedback & reset */}
      {hasActiveFilters && (
        <div className="flex items-center gap-3 text-xs shrink-0">
          <span className="font-mono tabular-nums text-zinc-500 dark:text-[#9898A6]">
            {matchedMonthCount} / {totalMonthCount} task bulan ini
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 whitespace-nowrap shrink-0 dark:border-[#2C2C35] dark:bg-[#1D1D23] dark:text-[#D4D4DD] dark:hover:border-[#3A3A46] dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
