import { CalendarDays, Check, Plus, X } from 'lucide-react';
import { MonthStats } from '../hooks/useContentCalendar';
import { DesignTask, PRIORITY_META } from '../types/task';
import { formatMonthYear, formatShortDateId } from '../utils/date';

interface SidebarProps {
  viewYear: number;
  viewMonth: number;
  monthStats: MonthStats;
  todayTasks: DesignTask[];
  todayKey: string;
  canEdit: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectTask: (task: DesignTask) => void;
  onToggleStatus: (taskId: string) => void;
  onAddTodayTask: () => void;
}

export function Sidebar({
  viewYear,
  viewMonth,
  monthStats,
  todayTasks,
  todayKey,
  canEdit,
  isOpenMobile,
  onCloseMobile,
  onSelectTask,
  onToggleStatus,
  onAddTodayTask,
}: SidebarProps) {
  const todayCompleted = todayTasks.filter((t) => t.status === 'Done').length;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white text-zinc-900 dark:bg-[#161619] dark:text-[#F4F4F6]">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-5 dark:border-[#25252B]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white dark:bg-indigo-500">
            <CalendarDays className="h-4 w-4" />
          </div>
          <span className="font-display text-[15px] font-semibold tracking-tight text-zinc-900 truncate whitespace-nowrap dark:text-[#F4F4F6]">
            Design Calendar
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup panel samping"
          className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 lg:hidden dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable sidebar body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* Monthly Dashboard Summary */}
        <section aria-labelledby="monthly-progress-heading">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="monthly-progress-heading"
              className="font-display text-xs font-semibold text-zinc-500 dark:text-[#8E8E9E]"
            >
              Ringkasan Bulan
            </h2>
            <span className="text-xs text-zinc-500 dark:text-[#8E8E9E]">
              {formatMonthYear(viewYear, viewMonth)}
            </span>
          </div>

          {/* Progress Bar & Hero Percentage */}
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-zinc-600 dark:text-[#A1A1B0]">
                Progress Penyelesaian
              </span>
              <span className="font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-[#F4F4F6]">
                {monthStats.progressPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={monthStats.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progres penyelesaian task bulan ini"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#27272E]"
            >
              <div
                className="h-full w-full origin-left rounded-full bg-indigo-600 transition-transform duration-200 ease-out dark:bg-indigo-400"
                style={{ transform: `scaleX(${monthStats.progressPercent / 100})` }}
              />
            </div>
          </div>

          {/* 3-Column Compact KPI Strip with 1px hairline border */}
          <div className="mt-4 grid grid-cols-3 divide-x divide-zinc-200 rounded-lg border border-zinc-200 bg-zinc-50/70 dark:divide-[#27272E] dark:border-[#27272E] dark:bg-[#1B1B20]">
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500 dark:text-[#8E8E9E]">Total</div>
              <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-[#F4F4F6]">
                {monthStats.total}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500 dark:text-[#8E8E9E]">Selesai</div>
              <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {monthStats.completed}
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-zinc-500 dark:text-[#8E8E9E]">Tersisa</div>
              <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-[#F4F4F6]">
                {monthStats.remaining}
              </div>
            </div>
          </div>
        </section>

        <div className="h-px bg-zinc-200 dark:bg-[#25252B]" />

        {/* Today's Tasks */}
        <section aria-labelledby="today-tasks-heading">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="today-tasks-heading"
                className="font-display text-xs font-semibold text-zinc-900 dark:text-[#F4F4F6]"
              >
                Task Hari Ini
              </h2>
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-[#8E8E9E]">
                {formatShortDateId(todayKey)} · {todayCompleted}/{todayTasks.length} selesai
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  onAddTodayTask();
                  onCloseMobile();
                }}
                aria-label="Tambah task untuk hari ini"
                title="Tambah task untuk hari ini"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:border-indigo-400 hover:text-indigo-600 dark:border-[#2B2B33] dark:text-zinc-400 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {todayTasks.length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed border-zinc-200 px-3.5 py-5 text-center dark:border-[#2A2A32]">
              <p className="text-xs text-zinc-500 dark:text-[#8E8E9E]">
                Belum ada jadwal konten untuk hari ini.
              </p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onAddTodayTask();
                    onCloseMobile();
                  }}
                  className="mt-2.5 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  + Tambah Task Hari Ini
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-100 dark:divide-[#232329]">
              {todayTasks.map((task) => {
                const isDone = task.status === 'Done';
                const prio = PRIORITY_META[task.priority];
                return (
                  <li key={task.id} className="py-2 first:pt-0 last:pb-0">
                    <div className="group flex items-start gap-2.5 rounded-md px-1.5 py-1.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#1E1E24]">
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleStatus(task.id);
                          }}
                          aria-label={
                            isDone
                              ? `Tandai "${task.title}" belum selesai`
                              : `Tandai "${task.title}" selesai`
                          }
                          aria-pressed={isDone}
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            isDone
                              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                              : 'border-zinc-300 bg-transparent hover:border-indigo-500 dark:border-[#42424E] dark:hover:border-indigo-400'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3 stroke-[2.75]" />}
                        </button>
                      ) : (
                        <span
                          aria-label={isDone ? 'Status selesai' : 'Status belum selesai'}
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            isDone
                              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                              : 'border-zinc-300 bg-transparent dark:border-[#3A3A46]'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3 stroke-[2.75]" />}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onSelectTask(task);
                          onCloseMobile();
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div
                          className={`text-[13px] font-medium leading-snug ${
                            isDone
                              ? 'text-zinc-400 line-through dark:text-[#6C6C7A]'
                              : 'text-zinc-800 dark:text-[#EAEAEF]'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-zinc-500 dark:text-[#8A8A9A]">
                          <span>{task.platform}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.type}</span>
                          <span aria-hidden="true">·</span>
                          {isDone ? (
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              Done
                            </span>
                          ) : (
                            <span className={`font-medium ${prio.textClass}`}>
                              {prio.label}
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Subtle footer tip */}
      <div className="border-t border-zinc-200 px-5 py-3 text-[11px] text-zinc-500 dark:border-[#25252B] dark:text-[#787886]">
        {canEdit
          ? 'Seret kartu task antar tanggal untuk mengatur ulang jadwal secara cepat.'
          : 'Mode View Only — masuk sebagai Admin untuk menambah atau mengubah jadwal.'}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block lg:w-[276px] lg:shrink-0 lg:border-r lg:border-zinc-200 dark:lg:border-[#25252B]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan dan Task Hari Ini"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[290px] max-w-[85vw] border-r border-zinc-200 shadow-2xl dark:border-[#27272E]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
