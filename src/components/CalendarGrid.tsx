import { Check, ExternalLink, GripVertical, Plus, RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { DesignTask, PLATFORM_ACCENT, PRIORITY_META } from '../types/task';
import {
  CalendarCellDay,
  WEEKDAY_LABELS,
  formatFullDateId,
  getMonthGridDays,
} from '../utils/date';

interface CalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  tasksByDate: Map<string, DesignTask[]>;
  totalTasksCount: number;
  loading: boolean;
  seeding: boolean;
  canEdit: boolean;
  hasActiveFilters: boolean;
  matchedMonthCount: number;
  onResetFilters: () => void;
  onSelectTask: (task: DesignTask) => void;
  onToggleStatus: (taskId: string) => void;
  onQuickAddDate: (dateKey: string) => void;
  onMoveTaskToDate: (taskId: string, targetDate: string) => void;
  onSeedStarter: () => void;
}

export function CalendarGrid({
  viewYear,
  viewMonth,
  selectedDate,
  onSelectDate,
  tasksByDate,
  totalTasksCount,
  loading,
  seeding,
  canEdit,
  hasActiveFilters,
  matchedMonthCount,
  onResetFilters,
  onSelectTask,
  onToggleStatus,
  onQuickAddDate,
  onMoveTaskToDate,
  onSeedStarter,
}: CalendarGridProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [draggedSourceDate, setDraggedSourceDate] = useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const cells: CalendarCellDay[] = useMemo(
    () => getMonthGridDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    task: DesignTask
  ) => {
    if (!canEdit) return;
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(task.id);
    setDraggedSourceDate(task.date);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDraggedSourceDate(null);
    setDragOverDate(null);
  };

  const handleDragOverCell = (
    e: React.DragEvent<HTMLDivElement>,
    dateKey: string
  ) => {
    if (!canEdit) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDate !== dateKey) {
      setDragOverDate(dateKey);
    }
  };

  const handleDragLeaveCell = (
    e: React.DragEvent<HTMLDivElement>,
    dateKey: string
  ) => {
    if (!canEdit) return;
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) {
      return;
    }
    if (dragOverDate === dateKey) {
      setDragOverDate(null);
    }
  };

  const handleDropCell = (
    e: React.DragEvent<HTMLDivElement>,
    targetDate: string
  ) => {
    if (!canEdit) return;
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      onMoveTaskToDate(taskId, targetDate);
    }
    setDraggedTaskId(null);
    setDraggedSourceDate(null);
    setDragOverDate(null);
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-[#FAFAFC] dark:bg-[#111113]">
      {/* Empty database banner (only when loaded and zero tasks exist globally) */}
      {!loading && totalTasksCount === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600 sm:px-6 dark:border-[#25252B] dark:bg-[#16161B] dark:text-[#A1A1B0]">
          <span>
            {canEdit
              ? 'Belum ada jadwal konten di kalender. Mulai tambahkan task baru atau muat contoh jadwal siap pakai.'
              : 'Belum ada jadwal konten yang dipublikasikan. Masuk sebagai Admin untuk mulai mengisi kalender.'}
          </span>
          {canEdit && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={seeding}
                onClick={onSeedStarter}
                className="font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-60 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                {seeding ? 'Memuat contoh...' : 'Muat Contoh Jadwal'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Active filter empty banner */}
      {!loading && totalTasksCount > 0 && hasActiveFilters && matchedMonthCount === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-indigo-50/60 px-4 py-2.5 text-xs text-zinc-700 sm:px-6 dark:border-[#25252B] dark:bg-indigo-500/[0.08] dark:text-[#D4D4DD]">
          <span>
            Tidak ada task pada bulan ini yang cocok dengan pencarian atau filter aktif.
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Filter
          </button>
        </div>
      )}

      {/* Weekday Header Row (Monday - Sunday) */}
      <div className="sticky top-0 z-10 grid grid-cols-7 border-b border-zinc-200 bg-white dark:border-[#25252B] dark:bg-[#141418]">
        {WEEKDAY_LABELS.map((day, idx) => (
          <div
            key={day}
            className={`px-2 py-2.5 text-center text-xs font-medium md:px-3 md:text-left ${
              idx >= 5
                ? 'text-zinc-400 dark:text-[#767686]'
                : 'text-zinc-600 dark:text-[#9E9EAE]'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* DESKTOP / TABLET FULL CALENDAR GRID (md+) */}
      <div className="hidden flex-1 grid-cols-7 md:grid">
        {cells.map((cell) => {
          const dayTasks = tasksByDate.get(cell.dateKey) ?? [];
          const isDropTarget =
            canEdit && dragOverDate === cell.dateKey && draggedSourceDate !== cell.dateKey;

          return (
            <div
              key={cell.dateKey}
              onDragOver={canEdit ? (e) => handleDragOverCell(e, cell.dateKey) : undefined}
              onDragLeave={canEdit ? (e) => handleDragLeaveCell(e, cell.dateKey) : undefined}
              onDrop={canEdit ? (e) => handleDropCell(e, cell.dateKey) : undefined}
              className={`group/cell relative flex min-h-[132px] flex-col border-b border-r border-zinc-200/90 p-2 transition-colors xl:min-h-[152px] dark:border-[#222229] ${
                isDropTarget
                  ? 'bg-indigo-50/75 ring-1 ring-inset ring-indigo-500/80 dark:bg-indigo-500/[0.11] dark:ring-indigo-400/70'
                  : cell.isCurrentMonth
                  ? 'bg-white dark:bg-[#111113]'
                  : 'bg-zinc-50/80 dark:bg-[#0D0D10]'
              }`}
            >
              {/* Date cell header */}
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1 font-mono text-xs tabular-nums ${
                    cell.isToday
                      ? 'bg-indigo-600 font-semibold text-white dark:bg-indigo-500'
                      : cell.isCurrentMonth
                      ? cell.isWeekend
                        ? 'text-zinc-500 dark:text-[#868696]'
                        : 'font-medium text-zinc-800 dark:text-[#D8D8E2]'
                      : 'text-zinc-400 dark:text-[#4D4D59]'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                <div className="flex items-center gap-1">
                  {dayTasks.length > 0 && (
                    <span className="font-mono text-[10px] tabular-nums text-zinc-400 dark:text-[#666675]">
                      {dayTasks.filter((t) => t.status === 'Done').length}/{dayTasks.length}
                    </span>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onQuickAddDate(cell.dateKey)}
                      aria-label={`Tambah task pada ${formatFullDateId(cell.dateKey)}`}
                      title="Tambah task di tanggal ini"
                      className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-100 hover:text-indigo-600 focus:opacity-100 group-hover/cell:opacity-100 dark:text-[#787886] dark:hover:bg-white/5 dark:hover:text-indigo-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Loading skeleton or Task stack */}
              {loading ? (
                cell.isCurrentMonth && cell.dayNumber % 3 === 1 ? (
                  <div className="space-y-1.5 animate-pulse">
                    <div className="h-11 rounded-md bg-zinc-100 dark:bg-[#1A1A20]" />
                  </div>
                ) : null
              ) : (
                <div className="flex flex-1 flex-col gap-1.5">
                  {dayTasks.map((task) => {
                    const isDone = task.status === 'Done';
                    const isBeingDragged = draggedTaskId === task.id;
                    const prio = PRIORITY_META[task.priority];
                    const platformColor = PLATFORM_ACCENT[task.platform];

                    return (
                      <div
                        key={task.id}
                        draggable={canEdit}
                        onDragStart={canEdit ? (e) => handleDragStart(e, task) : undefined}
                        onDragEnd={canEdit ? handleDragEnd : undefined}
                        onClick={() => onSelectTask(task)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectTask(task);
                          }
                        }}
                        className={`group/card relative flex cursor-pointer items-start gap-1.5 rounded-md border px-2 py-1.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          isBeingDragged ? 'opacity-40 scale-[0.98]' : 'opacity-100'
                        } ${
                          isDone
                            ? 'border-zinc-200/70 bg-zinc-50/60 hover:border-zinc-300 dark:border-[#202027] dark:bg-[#15151A]/80 dark:hover:border-[#2E2E38]'
                            : 'border-zinc-200 bg-zinc-50/90 hover:border-zinc-300 hover:bg-white dark:border-[#272730] dark:bg-[#1A1A20] dark:hover:border-[#3A3A47] dark:hover:bg-[#1F1F27]'
                        }`}
                      >
                        {/* Checkbox: interactive for Admin, read-only indicator for View Only */}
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
                            className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
                              isDone
                                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                                : 'border-zinc-300 bg-transparent hover:border-indigo-500 dark:border-[#474754] dark:hover:border-indigo-400'
                            }`}
                          >
                            {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </button>
                        ) : (
                          <span
                            aria-label={isDone ? 'Status selesai' : 'Status belum selesai'}
                            className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                              isDone
                                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                                : 'border-zinc-300 bg-transparent dark:border-[#3A3A46]'
                            }`}
                          >
                            {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                        )}

                        {/* Task Content */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`text-[12px] font-medium leading-snug line-clamp-2 ${
                                isDone
                                  ? 'text-zinc-400 line-through dark:text-[#6C6C7A]'
                                  : 'text-zinc-800 dark:text-[#ECECF2]'
                              }`}
                            >
                              {task.title}
                            </span>
                            {canEdit && (
                              <GripVertical
                                aria-hidden="true"
                                className="mt-0.5 h-3 w-3 shrink-0 cursor-grab text-zinc-400 opacity-0 transition-opacity group-hover/card:opacity-70 active:cursor-grabbing dark:text-[#666675]"
                              />
                            )}
                          </div>

                          {/* Clean Unboxed Metadata */}
                          <div className="mt-1 flex flex-wrap items-center gap-x-1 text-[10.5px] leading-tight text-zinc-500 dark:text-[#868696]">
                            <span
                              className={
                                isDone ? 'text-zinc-400 dark:text-[#646472]' : platformColor
                              }
                            >
                              {task.platform}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{task.type}</span>
                            <span aria-hidden="true">·</span>
                            {isDone ? (
                              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                Done
                              </span>
                            ) : (
                              <span className={`font-medium ${prio.textClass}`}>
                                {prio.shortLabel}
                              </span>
                            )}
                            {task.postUrl && (
                              <ExternalLink
                                aria-label="Memiliki link posting"
                                className="ml-0.5 h-2.5 w-2.5 text-zinc-400 dark:text-[#787886]"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Drop hint when Admin drags over target cell */}
                  {isDropTarget && (
                    <div className="mt-auto rounded border border-dashed border-indigo-400/70 py-1 text-center text-[10.5px] font-medium text-indigo-600 dark:border-indigo-400/50 dark:text-indigo-300">
                      Lepas di sini
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MOBILE COMPACT CALENDAR + SELECTED DAY AGENDA (< md) */}
      <div className="flex flex-1 flex-col md:hidden">
        <div className="grid grid-cols-7 border-b border-zinc-200 bg-white dark:border-[#25252B] dark:bg-[#111113]">
          {cells.map((cell) => {
            const dayTasks = tasksByDate.get(cell.dateKey) ?? [];
            const isSelected = cell.dateKey === selectedDate;
            const doneCount = dayTasks.filter((t) => t.status === 'Done').length;
            const allDone = dayTasks.length > 0 && doneCount === dayTasks.length;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                className={`flex min-h-[54px] flex-col items-center justify-between border-b border-r border-zinc-100 py-1.5 transition-colors dark:border-[#1F1F26] ${
                  isSelected
                    ? 'bg-indigo-50/80 ring-1 ring-inset ring-indigo-500 dark:bg-indigo-500/15 dark:ring-indigo-400'
                    : cell.isCurrentMonth
                    ? 'bg-white dark:bg-[#111113]'
                    : 'bg-zinc-50/70 dark:bg-[#0D0D10]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                    cell.isToday
                      ? 'bg-indigo-600 font-semibold text-white dark:bg-indigo-500'
                      : cell.isCurrentMonth
                      ? 'text-zinc-800 dark:text-[#E4E4EC]'
                      : 'text-zinc-400 dark:text-[#4D4D59]'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {dayTasks.length > 0 ? (
                  <span
                    className={`font-mono text-[10px] font-medium tabular-nums ${
                      allDone
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {doneCount}/{dayTasks.length}
                  </span>
                ) : (
                  <span className="h-3.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Agenda List on Mobile */}
        <section className="flex-1 px-4 py-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-[#F4F4F6]">
                {formatFullDateId(selectedDate)}
              </h2>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-[#8E8E9E]">
                {selectedDayTasks.length} task terjadwal
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => onQuickAddDate(selectedDate)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-400 dark:border-[#2C2C35] dark:bg-[#1B1B22] dark:text-[#ECECF2]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-3 space-y-2 animate-pulse">
              <div className="h-16 rounded-lg bg-zinc-100 dark:bg-[#1A1A20]" />
              <div className="h-16 rounded-lg bg-zinc-100 dark:bg-[#1A1A20]" />
            </div>
          ) : selectedDayTasks.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-zinc-200 px-4 py-8 text-center dark:border-[#27272E]">
              <p className="text-xs text-zinc-500 dark:text-[#8E8E9E]">
                Tidak ada jadwal desain pada tanggal ini.
              </p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onQuickAddDate(selectedDate)}
                  className="mt-2.5 text-xs font-medium text-indigo-600 dark:text-indigo-400"
                >
                  + Jadwalkan Task Baru
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {selectedDayTasks.map((task) => {
                const isDone = task.status === 'Done';
                const prio = PRIORITY_META[task.priority];
                const platformColor = PLATFORM_ACCENT[task.platform];

                return (
                  <li
                    key={task.id}
                    className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors ${
                      isDone
                        ? 'border-zinc-200/70 bg-zinc-50/50 dark:border-[#202027] dark:bg-[#15151A]'
                        : 'border-zinc-200 bg-white dark:border-[#272730] dark:bg-[#1A1A20]'
                    }`}
                  >
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(task.id)}
                        aria-label={
                          isDone
                            ? `Tandai "${task.title}" belum selesai`
                            : `Tandai "${task.title}" selesai`
                        }
                        aria-pressed={isDone}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                            : 'border-zinc-300 bg-transparent dark:border-[#474754]'
                        }`}
                      >
                        {isDone && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                      </button>
                    ) : (
                      <span
                        aria-label={isDone ? 'Status selesai' : 'Status belum selesai'}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                            : 'border-zinc-300 bg-transparent dark:border-[#3A3A46]'
                        }`}
                      >
                        {isDone && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectTask(task)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div
                        className={`text-sm font-medium leading-snug ${
                          isDone
                            ? 'text-zinc-400 line-through dark:text-[#6C6C7A]'
                            : 'text-zinc-900 dark:text-[#F4F4F6]'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-500 dark:text-[#8E8E9E]">
                        <span className={isDone ? '' : platformColor}>{task.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.type}</span>
                        <span aria-hidden="true">·</span>
                        {isDone ? (
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">
                            Done
                          </span>
                        ) : (
                          <span className={`font-medium ${prio.textClass}`}>{prio.label}</span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
