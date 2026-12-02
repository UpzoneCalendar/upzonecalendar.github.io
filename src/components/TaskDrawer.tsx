import { Check, ExternalLink, Lock, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';
import { FIELD_LIMITS } from '../hooks/useContentCalendar';
import {
  DesignTask,
  PLATFORM_ACCENT,
  PLATFORMS,
  PRIORITY_META,
  Platform,
  TASK_PRIORITIES,
  TASK_TYPES,
  TaskDraft,
  TaskPriority,
  TaskStatus,
  TaskType,
} from '../types/task';
import { formatFullDateId, getTodayKey } from '../utils/date';

interface TaskDrawerProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  task: DesignTask | null;
  defaultDate: string;
  canEdit: boolean;
  onClose: () => void;
  onSave: (draft: TaskDraft, editingId?: string) => void;
  onDelete: (taskId: string) => void;
  onOpenAdminLogin: () => void;
}

function buildInitialDraft(
  mode: 'create' | 'edit',
  task: DesignTask | null,
  defaultDate: string
): TaskDraft {
  if (mode === 'edit' && task) {
    return {
      title: task.title,
      date: task.date,
      platform: task.platform,
      type: task.type,
      description: task.description,
      status: task.status,
      priority: task.priority,
      notes: task.notes,
      postUrl: task.postUrl,
    };
  }
  return {
    title: '',
    date: defaultDate || getTodayKey(),
    platform: 'Instagram',
    type: 'Post',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    notes: '',
    postUrl: '',
  };
}

function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function TaskDrawer({
  isOpen,
  mode,
  task,
  defaultDate,
  canEdit,
  onClose,
  onSave,
  onDelete,
  onOpenAdminLogin,
}: TaskDrawerProps) {
  const [draft, setDraft] = useState<TaskDraft>(() =>
    buildInitialDraft(mode, task, defaultDate)
  );
  const [titleError, setTitleError] = useState('');
  const [urlError, setUrlError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(buildInitialDraft(mode, task, defaultDate));
      setTitleError('');
      setUrlError('');
      setConfirmingDelete(false);
      if (canEdit && mode === 'create') {
        window.setTimeout(() => titleInputRef.current?.focus(), 60);
      }
    }
  }, [isOpen, mode, task, defaultDate, canEdit]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    let hasError = false;

    if (!draft.title.trim()) {
      setTitleError('Judul task wajib diisi.');
      hasError = true;
    } else if (draft.title.trim().length > FIELD_LIMITS.titleMax) {
      setTitleError(`Judul maksimal ${FIELD_LIMITS.titleMax} karakter.`);
      hasError = true;
    } else {
      setTitleError('');
    }

    if (draft.postUrl.trim() && !isValidHttpUrl(draft.postUrl)) {
      setUrlError('Gunakan tautan valid yang diawali https:// atau http://');
      hasError = true;
    } else if (draft.postUrl.trim().length > FIELD_LIMITS.postUrlMax) {
      setUrlError(`Link maksimal ${FIELD_LIMITS.postUrlMax} karakter.`);
      hasError = true;
    } else {
      setUrlError('');
    }

    if (hasError) return;

    onSave(draft, mode === 'edit' && task ? task.id : undefined);
  };

  const toggleDraftStatus = () => {
    if (!canEdit) return;
    setDraft((prev) => ({
      ...prev,
      status: prev.status === 'Done' ? 'Todo' : 'Done',
    }));
  };

  const labelClass =
    'block text-xs font-medium text-zinc-600 dark:text-[#9E9EAE] mb-1.5';
  const inputClass =
    'w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-indigo-500 focus:outline-none dark:border-[#2C2C35] dark:bg-[#151519] dark:text-[#F4F4F6] dark:placeholder:text-[#5E5E6E] dark:focus:border-indigo-400';

  const hasValidLink =
    draft.postUrl.trim().length > 0 && isValidHttpUrl(draft.postUrl);

  const isReadOnly = !canEdit;
  const viewTask = task;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
          />

          {/* Slide-Over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-zinc-200 bg-white text-zinc-900 shadow-2xl dark:border-[#272730] dark:bg-[#19191E] dark:text-[#F4F4F6]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-[#26262F]">
              <div className="min-w-0">
                <h2
                  id="task-drawer-title"
                  className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-[#F4F4F6]"
                >
                  {isReadOnly
                    ? 'Detail Task'
                    : mode === 'create'
                    ? 'Tambah Task Baru'
                    : 'Detail Task'}
                </h2>
                {draft.date && (
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-[#8E8E9E]">
                    {formatFullDateId(draft.date)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={toggleDraftStatus}
                    aria-pressed={draft.status === 'Done'}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      draft.status === 'Done'
                        ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-[#2E2E38] dark:bg-[#202027] dark:text-[#D4D4DD] dark:hover:border-[#3D3D4A]'
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
                        draft.status === 'Done'
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-zinc-950'
                          : 'border-zinc-400 dark:border-[#5C5C6C]'
                      }`}
                    >
                      {draft.status === 'Done' && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    {draft.status === 'Done' ? 'Selesai (Done)' : 'Tandai Selesai'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup panel detail"
                  className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-[#8E8E9E] dark:hover:bg-white/5 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body: Read-Only View for Non-Admin vs Editable Form for Admin */}
            {isReadOnly && viewTask ? (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-[#8E8E9E]">
                      <span
                        className={
                          viewTask.status === 'Done'
                            ? 'font-medium text-emerald-600 dark:text-emerald-400'
                            : 'font-medium text-indigo-600 dark:text-indigo-400'
                        }
                      >
                        {viewTask.status === 'Done' ? 'Selesai (Done)' : 'Terjadwal (Todo)'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={PLATFORM_ACCENT[viewTask.platform]}>
                        {viewTask.platform}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{viewTask.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className={PRIORITY_META[viewTask.priority].textClass}>
                        Priority {viewTask.priority}
                      </span>
                    </div>

                    <h3
                      className={`mt-2 font-display text-lg font-semibold leading-snug ${
                        viewTask.status === 'Done'
                          ? 'text-zinc-400 line-through dark:text-[#787886]'
                          : 'text-zinc-900 dark:text-[#F4F4F6]'
                      }`}
                    >
                      {viewTask.title}
                    </h3>
                  </div>

                  <div className="h-px bg-zinc-200 dark:bg-[#25252D]" />

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="text-zinc-500 dark:text-[#8E8E9E]">Tanggal</div>
                      <div className="mt-1 font-medium text-zinc-900 dark:text-[#EAEAEF]">
                        {formatFullDateId(viewTask.date)}
                      </div>
                    </div>
                    <div>
                      <div className="text-zinc-500 dark:text-[#8E8E9E]">Platform & Tipe</div>
                      <div className="mt-1 font-medium text-zinc-900 dark:text-[#EAEAEF]">
                        {viewTask.platform} · {viewTask.type}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-zinc-500 dark:text-[#8E8E9E]">
                      Deskripsi / Brief
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-[#DCDCE5]">
                      {viewTask.description || 'Tidak ada deskripsi brief.'}
                    </p>
                  </div>

                  {viewTask.notes && (
                    <div>
                      <div className="text-xs font-medium text-zinc-500 dark:text-[#8E8E9E]">
                        Catatan
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-[#C5C5D2]">
                        {viewTask.notes}
                      </p>
                    </div>
                  )}

                  {viewTask.postUrl && isValidHttpUrl(viewTask.postUrl) && (
                    <div>
                      <div className="text-xs font-medium text-zinc-500 dark:text-[#8E8E9E]">
                        Link Posting
                      </div>
                      <a
                        href={viewTask.postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1.5 break-all font-mono text-xs text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <span>{viewTask.postUrl}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Read-Only Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-5 py-3.5 dark:border-[#26262F] dark:bg-[#15151A]">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdminLogin();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition-colors hover:text-indigo-600 dark:text-[#8E8E9E] dark:hover:text-indigo-400"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    View Only · Login Admin untuk edit
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#2E2E38] dark:bg-[#1F1F26] dark:text-[#D4D4DD] dark:hover:bg-[#262630]"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : (
              <>
                <form
                  id="task-drawer-form"
                  onSubmit={handleSubmit}
                  className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
                >
                  {/* Title */}
                  <div>
                    <label htmlFor="task-title" className={labelClass}>
                      Judul Konten / Aktivitas <span className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={titleInputRef}
                      id="task-title"
                      type="text"
                      maxLength={FIELD_LIMITS.titleMax}
                      value={draft.title}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, title: e.target.value }));
                        if (titleError) setTitleError('');
                      }}
                      placeholder="Contoh: Carousel Tipografi UI Dark Mode"
                      className={inputClass}
                    />
                    {titleError && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {titleError}
                      </p>
                    )}
                  </div>

                  {/* Date & Status */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="task-date" className={labelClass}>
                        Tanggal Jadwal
                      </label>
                      <input
                        id="task-date"
                        type="date"
                        required
                        value={draft.date}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, date: e.target.value }))
                        }
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>

                    <div>
                      <span className={labelClass}>Status</span>
                      <div className="grid grid-cols-2 gap-1 rounded-md border border-zinc-200 bg-zinc-100/80 p-1 dark:border-[#2C2C35] dark:bg-[#131317]">
                        {(['Todo', 'Done'] as TaskStatus[]).map((statusOption) => {
                          const active = draft.status === statusOption;
                          return (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({ ...prev, status: statusOption }))
                              }
                              className={`rounded py-1 text-xs font-medium transition-colors ${
                                active
                                  ? statusOption === 'Done'
                                    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                                    : 'bg-white text-zinc-900 shadow-xs dark:bg-[#24242D] dark:text-[#F4F4F6]'
                                  : 'text-zinc-500 hover:text-zinc-800 dark:text-[#8A8A9A] dark:hover:text-zinc-200'
                              }`}
                            >
                              {statusOption}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Platform & Type */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="task-platform" className={labelClass}>
                        Platform
                      </label>
                      <select
                        id="task-platform"
                        value={draft.platform}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            platform: e.target.value as Platform,
                          }))
                        }
                        className={inputClass}
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="task-type" className={labelClass}>
                        Tipe Konten
                      </label>
                      <select
                        id="task-type"
                        value={draft.type}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            type: e.target.value as TaskType,
                          }))
                        }
                        className={inputClass}
                      >
                        {TASK_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Priority Segmented Control */}
                  <div>
                    <span className={labelClass}>Priority</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {TASK_PRIORITIES.map((prioOption: TaskPriority) => {
                        const active = draft.priority === prioOption;
                        const activeTone =
                          prioOption === 'High'
                            ? 'border-rose-500/50 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                            : prioOption === 'Medium'
                            ? 'border-amber-500/50 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'border-indigo-500/50 bg-indigo-50 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/15 dark:text-indigo-300';

                        return (
                          <button
                            key={prioOption}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({ ...prev, priority: prioOption }))
                            }
                            className={`rounded-md border py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? activeTone
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-[#2C2C35] dark:bg-[#151519] dark:text-[#9898A6] dark:hover:border-[#3A3A47]'
                            }`}
                          >
                            {prioOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Description / Brief */}
                  <div>
                    <label htmlFor="task-description" className={labelClass}>
                      Deskripsi / Brief
                    </label>
                    <textarea
                      id="task-description"
                      rows={4}
                      maxLength={FIELD_LIMITS.descriptionMax}
                      value={draft.description}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Tuliskan konsep desain, sudut pandang konten, ukuran kanvas, atau poin utama..."
                      className={`${inputClass} resize-y leading-relaxed`}
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label htmlFor="task-notes" className={labelClass}>
                      Catatan
                    </label>
                    <textarea
                      id="task-notes"
                      rows={3}
                      maxLength={FIELD_LIMITS.notesMax}
                      value={draft.notes}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="Catatan referensi, aset, revisi, atau jadwal jam tayang..."
                      className={`${inputClass} resize-y leading-relaxed`}
                    />
                  </div>

                  {/* Post URL (Optional) */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="task-post-url"
                        className="text-xs font-medium text-zinc-600 dark:text-[#9E9EAE]"
                      >
                        Link Posting{' '}
                        <span className="font-normal text-zinc-400">(opsional)</span>
                      </label>
                      {hasValidLink && (
                        <a
                          href={draft.postUrl.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          Buka Link
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <input
                      id="task-post-url"
                      type="url"
                      maxLength={FIELD_LIMITS.postUrlMax}
                      value={draft.postUrl}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, postUrl: e.target.value }));
                        if (urlError) setUrlError('');
                      }}
                      placeholder="https://instagram.com/p/..."
                      className={`${inputClass} font-mono text-xs`}
                    />
                    {urlError && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {urlError}
                      </p>
                    )}
                  </div>
                </form>

                {/* Admin Footer Actions */}
                <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-5 py-3.5 dark:border-[#26262F] dark:bg-[#15151A]">
                  <div>
                    {mode === 'edit' &&
                      task &&
                      (confirmingDelete ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onDelete(task.id)}
                            className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-500 whitespace-nowrap shrink-0"
                          >
                            Yakin Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingDelete(false)}
                            className="text-xs text-zinc-500 hover:text-zinc-800 dark:text-[#9898A6] dark:hover:text-zinc-200"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingDelete(true)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-md border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#2E2E38] dark:bg-[#1F1F26] dark:text-[#D4D4DD] dark:hover:bg-[#262630]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      form="task-drawer-form"
                      className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500 whitespace-nowrap shrink-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    >
                      {mode === 'create' ? 'Tambah Task' : 'Simpan Perubahan'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
