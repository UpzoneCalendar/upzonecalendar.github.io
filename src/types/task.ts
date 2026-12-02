export const PLATFORMS = [
  'Instagram',
  'TikTok',
  'Facebook',
  'Portfolio',
  'Other',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const TASK_TYPES = [
  'Post',
  'Reels',
  'Story',
  'Portfolio',
  'Practice',
  'Other',
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_STATUSES = ['Todo', 'Done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface DesignTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  platform: Platform;
  type: TaskType;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  notes: string;
  postUrl: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskDraft = Omit<DesignTask, 'id' | 'createdAt' | 'updatedAt'>;

export interface TaskFilters {
  query: string;
  platform: 'All' | Platform;
  type: 'All' | TaskType;
  status: 'All' | TaskStatus;
  priority: 'All' | TaskPriority;
}

export const DEFAULT_FILTERS: TaskFilters = {
  query: '',
  platform: 'All',
  type: 'All',
  status: 'All',
  priority: 'All',
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; shortLabel: string; textClass: string }
> = {
  High: {
    label: 'High',
    shortLabel: 'High',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  Medium: {
    label: 'Medium',
    shortLabel: 'Med',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  Low: {
    label: 'Low',
    shortLabel: 'Low',
    textClass: 'text-zinc-500 dark:text-zinc-400',
  },
};

export const PLATFORM_ACCENT: Record<Platform, string> = {
  Instagram: 'text-pink-600 dark:text-pink-400',
  TikTok: 'text-sky-600 dark:text-sky-400',
  Facebook: 'text-blue-600 dark:text-blue-400',
  Portfolio: 'text-indigo-600 dark:text-indigo-400',
  Other: 'text-zinc-600 dark:text-zinc-400',
};
