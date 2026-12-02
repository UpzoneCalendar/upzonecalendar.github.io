import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSeedTasks } from '../data/seedTasks';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  DEFAULT_FILTERS,
  DesignTask,
  PLATFORMS,
  Platform,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_TYPES,
  TaskDraft,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  TaskType,
} from '../types/task';
import { getTodayKey, isSameMonth } from '../utils/date';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const URL_PATTERN = /^https?:\/\/.+/;

export const FIELD_LIMITS = {
  titleMax: 200,
  descriptionMax: 2000,
  notesMax: 2000,
  postUrlMax: 500,
} as const;

function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, FIELD_LIMITS.postUrlMax);
  if (!trimmed) return '';
  return URL_PATTERN.test(trimmed) ? trimmed : '';
}

function sanitizeDraft(draft: TaskDraft): TaskDraft {
  const title = draft.title.trim().slice(0, FIELD_LIMITS.titleMax) || 'Tanpa Judul';
  const date = DATE_PATTERN.test(draft.date) ? draft.date : getTodayKey();
  const platform: Platform = PLATFORMS.includes(draft.platform) ? draft.platform : 'Other';
  const type: TaskType = TASK_TYPES.includes(draft.type) ? draft.type : 'Other';
  const status: TaskStatus = TASK_STATUSES.includes(draft.status) ? draft.status : 'Todo';
  const priority: TaskPriority = TASK_PRIORITIES.includes(draft.priority)
    ? draft.priority
    : 'Medium';

  return {
    title,
    date,
    platform,
    type,
    description: draft.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
    status,
    priority,
    notes: draft.notes.trim().slice(0, FIELD_LIMITS.notesMax),
    postUrl: sanitizeUrl(draft.postUrl),
  };
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

function sortTasksForCell(a: DesignTask, b: DesignTask): number {
  if (a.status !== b.status) {
    return a.status === 'Todo' ? -1 : 1;
  }
  const prioDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
  if (prioDiff !== 0) {
    return prioDiff;
  }
  return a.createdAt.localeCompare(b.createdAt);
}

export interface MonthStats {
  total: number;
  completed: number;
  remaining: number;
  progressPercent: number;
  filteredMonthCount: number;
}

interface UseContentCalendarOptions {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
}

export function useContentCalendar(
  viewYear: number,
  viewMonth: number,
  { user, authReady, isAdmin }: UseContentCalendarOptions
) {
  const [tasks, setTasks] = useState<DesignTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const autoSeedCheckedRef = useRef(false);

  // Surface Firestore errors cleanly to ErrorBoundary
  if (fatalError) {
    throw fatalError;
  }

  // Subscribe to real-time public View-Only tasks in Firestore
  useEffect(() => {
    if (!authReady) return;
    setLoading(true);

    const tasksQuery = query(collection(db, 'tasks'), where('isPublic', '==', true));
    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const loaded: DesignTask[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: typeof data.title === 'string' ? data.title : 'Tanpa Judul',
            date: typeof data.date === 'string' ? data.date : getTodayKey(),
            platform: PLATFORMS.includes(data.platform) ? data.platform : 'Other',
            type: TASK_TYPES.includes(data.type) ? data.type : 'Other',
            description: typeof data.description === 'string' ? data.description : '',
            status: TASK_STATUSES.includes(data.status) ? data.status : 'Todo',
            priority: TASK_PRIORITIES.includes(data.priority) ? data.priority : 'Medium',
            notes: typeof data.notes === 'string' ? data.notes : '',
            postUrl: typeof data.postUrl === 'string' ? data.postUrl : '',
            createdAt: toIsoString(data.createdAt),
            updatedAt: toIsoString(data.updatedAt),
          };
        });
        setTasks(loaded);
        setLoading(false);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'tasks');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => unsubscribe();
  }, [authReady]);

  const seedStarterTasks = useCallback(async () => {
    if (!isAdmin || !user) return false;
    setSeeding(true);
    try {
      const starter = createSeedTasks();
      const batch = writeBatch(db);
      for (const item of starter) {
        const clean = sanitizeDraft({
          title: item.title,
          date: item.date,
          platform: item.platform,
          type: item.type,
          description: item.description,
          status: item.status,
          priority: item.priority,
          notes: item.notes,
          postUrl: item.postUrl,
        });
        const taskRef = doc(db, 'tasks', generateTaskId());
        batch.set(taskRef, {
          ...clean,
          isPublic: true,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'metadata', 'calendar'), {
        seeded: true,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tasks');
    } finally {
      setSeeding(false);
    }
  }, [isAdmin, user]);

  // One-time automatic starter schedule seeding when Admin first signs in on a fresh DB
  useEffect(() => {
    if (!authReady || loading || !isAdmin || !user || autoSeedCheckedRef.current) {
      return;
    }
    autoSeedCheckedRef.current = true;

    if (tasks.length > 0) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const metaRef = doc(db, 'metadata', 'calendar');
        const metaSnap = await getDoc(metaRef);
        if (cancelled) return;
        if (!metaSnap.exists() || !metaSnap.data()?.seeded) {
          await seedStarterTasks();
        }
      } catch (error) {
        if (!cancelled) {
          try {
            handleFirestoreError(error, OperationType.GET, 'metadata/calendar');
          } catch (wrapped) {
            setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, loading, isAdmin, user, tasks.length, seedStarterTasks]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.query.trim().length > 0 ||
      filters.platform !== 'All' ||
      filters.type !== 'All' ||
      filters.status !== 'All' ||
      filters.priority !== 'All'
    );
  }, [filters]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const filteredTasks = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filters.platform !== 'All' && task.platform !== filters.platform) {
        return false;
      }
      if (filters.type !== 'All' && task.type !== filters.type) {
        return false;
      }
      if (filters.status !== 'All' && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== 'All' && task.priority !== filters.priority) {
        return false;
      }
      if (q.length > 0) {
        const haystack =
          `${task.title} ${task.description} ${task.notes} ${task.platform} ${task.type}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, filters]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, DesignTask[]>();
    for (const task of filteredTasks) {
      const existing = map.get(task.date);
      if (existing) {
        existing.push(task);
      } else {
        map.set(task.date, [task]);
      }
    }
    for (const [key, list] of map.entries()) {
      map.set(key, list.sort(sortTasksForCell));
    }
    return map;
  }, [filteredTasks]);

  const monthStats: MonthStats = useMemo(() => {
    const inMonthAll = tasks.filter((t) => isSameMonth(t.date, viewYear, viewMonth));
    const inMonthFiltered = filteredTasks.filter((t) => isSameMonth(t.date, viewYear, viewMonth));
    const total = inMonthAll.length;
    const completed = inMonthAll.filter((t) => t.status === 'Done').length;
    const remaining = total - completed;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      remaining,
      progressPercent,
      filteredMonthCount: inMonthFiltered.length,
    };
  }, [tasks, filteredTasks, viewYear, viewMonth]);

  const todayKey = getTodayKey();

  const todayTasks = useMemo(() => {
    return tasks
      .filter((t) => t.date === todayKey)
      .slice()
      .sort(sortTasksForCell);
  }, [tasks, todayKey]);

  const addTask = useCallback(
    async (draft: TaskDraft): Promise<DesignTask | null> => {
      if (!isAdmin || !user) return null;
      const clean = sanitizeDraft(draft);
      const id = generateTaskId();
      const path = `tasks/${id}`;
      try {
        await setDoc(doc(db, 'tasks', id), {
          ...clean,
          isPublic: true,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const nowIso = new Date().toISOString();
        return {
          ...clean,
          id,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [isAdmin, user]
  );

  const updateTask = useCallback(
    async (id: string, draft: TaskDraft): Promise<boolean> => {
      if (!isAdmin || !user) return false;
      const clean = sanitizeDraft(draft);
      const path = `tasks/${id}`;
      try {
        await updateDoc(doc(db, 'tasks', id), {
          ...clean,
          isPublic: true,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, user]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<DesignTask | undefined> => {
      if (!isAdmin || !user) return undefined;
      const target = tasks.find((t) => t.id === id);
      const path = `tasks/${id}`;
      try {
        await deleteDoc(doc(db, 'tasks', id));
        return target;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, user, tasks]
  );

  const restoreTask = useCallback(
    async (task: DesignTask): Promise<void> => {
      if (!isAdmin || !user) return;
      const clean = sanitizeDraft({
        title: task.title,
        date: task.date,
        platform: task.platform,
        type: task.type,
        description: task.description,
        status: task.status,
        priority: task.priority,
        notes: task.notes,
        postUrl: task.postUrl,
      });
      const path = `tasks/${task.id}`;
      try {
        await setDoc(doc(db, 'tasks', task.id), {
          ...clean,
          isPublic: true,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [isAdmin, user]
  );

  const toggleTaskStatus = useCallback(
    async (id: string): Promise<DesignTask | undefined> => {
      if (!isAdmin || !user) return undefined;
      const target = tasks.find((t) => t.id === id);
      if (!target) return undefined;
      const nextStatus: TaskStatus = target.status === 'Done' ? 'Todo' : 'Done';
      const path = `tasks/${id}`;
      try {
        await updateDoc(doc(db, 'tasks', id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        return { ...target, status: nextStatus };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, user, tasks]
  );

  const moveTaskToDate = useCallback(
    async (
      id: string,
      targetDate: string
    ): Promise<{ task: DesignTask; previousDate: string } | null> => {
      if (!isAdmin || !user) return null;
      if (!DATE_PATTERN.test(targetDate)) return null;
      const target = tasks.find((t) => t.id === id);
      if (!target || target.date === targetDate) return null;
      const path = `tasks/${id}`;
      try {
        await updateDoc(doc(db, 'tasks', id), {
          date: targetDate,
          updatedAt: serverTimestamp(),
        });
        return {
          task: { ...target, date: targetDate },
          previousDate: target.date,
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, user, tasks]
  );

  return {
    tasks,
    loading,
    seeding,
    filteredTasks,
    tasksByDate,
    monthStats,
    todayTasks,
    todayKey,
    filters,
    setFilters,
    hasActiveFilters,
    resetFilters,
    addTask,
    updateTask,
    deleteTask,
    restoreTask,
    toggleTaskStatus,
    moveTaskToDate,
    seedStarterTasks,
  };
}
