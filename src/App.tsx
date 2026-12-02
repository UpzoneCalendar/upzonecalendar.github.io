import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Moon,
  PanelLeft,
  Plus,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CalendarGrid } from './components/CalendarGrid';
import { FilterToolbar } from './components/FilterToolbar';
import { Sidebar } from './components/Sidebar';
import { TaskDrawer } from './components/TaskDrawer';
import { Toast, ToastMessage } from './components/Toast';
import { useAdminAuth } from './hooks/useAdminAuth';
import { useContentCalendar } from './hooks/useContentCalendar';
import { useTheme } from './hooks/useTheme';
import { DesignTask, TaskDraft } from './types/task';
import {
  formatMonthYear,
  formatShortDateId,
  getTodayKey,
} from './utils/date';

interface DrawerState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  taskId: string | null;
  defaultDate: string;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    authReady,
    isAdmin,
    signingIn,
    authError,
    loginWithGoogle,
    logout,
    clearAuthError,
  } = useAdminAuth();

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(getTodayKey);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [drawer, setDrawer] = useState<DrawerState>({
    isOpen: false,
    mode: 'create',
    taskId: null,
    defaultDate: getTodayKey(),
  });

  const {
    tasks,
    loading,
    seeding,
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
  } = useContentCalendar(viewYear, viewMonth, { user, authReady, isAdmin });

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      setToast({
        id: Date.now(),
        text,
        actionLabel,
        onAction,
      });
    },
    []
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const current = new Date();
    setViewYear(current.getFullYear());
    setViewMonth(current.getMonth());
    setSelectedDate(getTodayKey());
  };

  const openCreateDrawer = (dateKey: string) => {
    if (!isAdmin) {
      setIsLoginModalOpen(true);
      return;
    }
    setDrawer({
      isOpen: true,
      mode: 'create',
      taskId: null,
      defaultDate: dateKey,
    });
  };

  const openEditDrawer = (task: DesignTask) => {
    setDrawer({
      isOpen: true,
      mode: 'edit',
      taskId: task.id,
      defaultDate: task.date,
    });
  };

  const closeDrawer = () => {
    setDrawer((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSaveTask = async (draft: TaskDraft, editingId?: string) => {
    if (!isAdmin) return;
    closeDrawer();
    if (editingId) {
      await updateTask(editingId, draft);
      showToast(`"${draft.title.trim()}" diperbarui.`);
    } else {
      await addTask(draft);
      setSelectedDate(draft.date);
      showToast(`Task baru dijadwalkan pada ${formatShortDateId(draft.date)}.`);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!isAdmin) return;
    closeDrawer();
    const removed = await deleteTask(taskId);
    if (removed) {
      showToast(`"${removed.title}" dihapus.`, 'Urungkan', () => {
        void restoreTask(removed);
      });
    }
  };

  const handleToggleStatus = async (taskId: string) => {
    if (!isAdmin) return;
    const updated = await toggleTaskStatus(taskId);
    if (updated) {
      showToast(
        updated.status === 'Done'
          ? `Selesai: "${updated.title}"`
          : `Dikembalikan ke Todo: "${updated.title}"`
      );
    }
  };

  const handleMoveTaskToDate = async (taskId: string, targetDate: string) => {
    if (!isAdmin) return;
    const moved = await moveTaskToDate(taskId, targetDate);
    if (!moved) return;
    showToast(
      `"${moved.task.title}" dipindah ke ${formatShortDateId(targetDate)}.`,
      'Urungkan',
      () => {
        void moveTaskToDate(moved.task.id, moved.previousDate);
      }
    );
  };

  const handleSeedStarter = async () => {
    if (!isAdmin) return;
    const ok = await seedStarterTasks();
    if (ok) {
      showToast('Contoh jadwal konten desain berhasil dimuat.');
    }
  };

  const handleAdminGoogleLogin = async () => {
    const result = await loginWithGoogle();
    if (result.success && result.isAdmin) {
      setIsLoginModalOpen(false);
      showToast('Masuk sebagai Admin — mode edit aktif.');
    }
  };

  const handleLogout = async () => {
    await logout();
    if (drawer.mode === 'create' && drawer.isOpen) {
      closeDrawer();
    }
    showToast('Keluar dari sesi Admin (mode View Only).');
  };

  const editingTask =
    drawer.mode === 'edit' && drawer.taskId
      ? tasks.find((t) => t.id === drawer.taskId) ?? null
      : null;

  const isCurrentMonthView =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  return (
    <div className="flex min-h-screen w-full bg-[#FAFAFC] text-zinc-900 lg:h-screen lg:overflow-hidden dark:bg-[#111113] dark:text-[#F4F4F6]">
      {/* Left Sidebar: Monthly KPIs & Today's Tasks */}
      <Sidebar
        viewYear={viewYear}
        viewMonth={viewMonth}
        monthStats={monthStats}
        todayTasks={todayTasks}
        todayKey={todayKey}
        canEdit={isAdmin}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectTask={openEditDrawer}
        onToggleStatus={(id) => void handleToggleStatus(id)}
        onAddTodayTask={() => openCreateDrawer(todayKey)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-[#25252B] dark:bg-[#161619]">
          {/* Left: Mobile Drawer Toggle & Month Controls */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Buka ringkasan dan task hari ini"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 lg:hidden dark:border-[#2B2B33] dark:text-[#A1A1B0] dark:hover:bg-white/5 dark:hover:text-white"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Bulan sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-[#A1A1B0] dark:hover:bg-white/5 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Bulan berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-[#A1A1B0] dark:hover:bg-white/5 dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <h1 className="font-display text-base font-semibold tracking-tight text-zinc-900 truncate whitespace-nowrap sm:text-lg dark:text-[#F4F4F6]">
              {formatMonthYear(viewYear, viewMonth)}
            </h1>

            <button
              type="button"
              onClick={handleJumpToday}
              className={`ml-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isCurrentMonthView
                  ? 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-[#2A2A32] dark:bg-[#1B1B21] dark:text-[#A1A1B0] dark:hover:border-[#383844] dark:hover:text-white'
                  : 'border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25'
              }`}
            >
              Hari Ini
            </button>
          </div>

          {/* Right: Theme Switcher, Admin Auth Control & Admin Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'
              }
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-[#2A2A32] dark:text-[#A1A1B0] dark:hover:bg-white/5 dark:hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setIsLoginModalOpen(true);
                  }}
                  title={user?.email || 'Sesi Admin'}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </button>

                <button
                  type="button"
                  onClick={() => openCreateDrawer(selectedDate || todayKey)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white transition-colors hover:bg-indigo-500 whitespace-nowrap shrink-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Task Baru</span>
                </button>
              </>
            ) : (
              <>
                <span className="hidden text-xs text-zinc-500 sm:inline whitespace-nowrap shrink-0 dark:text-[#8E8E9E]">
                  View Only
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setIsLoginModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-400 hover:text-indigo-600 whitespace-nowrap shrink-0 dark:border-[#2C2C36] dark:bg-[#1C1C23] dark:text-[#E4E4EC] dark:hover:border-indigo-400/60 dark:hover:text-indigo-300"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Login Admin</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Search & Multi-Criteria Filter Toolbar */}
        <FilterToolbar
          filters={filters}
          onChange={setFilters}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
          matchedMonthCount={monthStats.filteredMonthCount}
          totalMonthCount={monthStats.total}
        />

        {/* Monthly Calendar Grid (Mon-Sun + Drag-and-Drop for Admin / View-Only for Guests) */}
        <CalendarGrid
          viewYear={viewYear}
          viewMonth={viewMonth}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          tasksByDate={tasksByDate}
          totalTasksCount={tasks.length}
          loading={loading}
          seeding={seeding}
          canEdit={isAdmin}
          hasActiveFilters={hasActiveFilters}
          matchedMonthCount={monthStats.filteredMonthCount}
          onResetFilters={resetFilters}
          onSelectTask={openEditDrawer}
          onToggleStatus={(id) => void handleToggleStatus(id)}
          onQuickAddDate={openCreateDrawer}
          onMoveTaskToDate={(id, target) => void handleMoveTaskToDate(id, target)}
          onSeedStarter={() => void handleSeedStarter()}
        />
      </div>

      {/* Right Slide-Over Task Detail / Create Drawer */}
      <TaskDrawer
        isOpen={drawer.isOpen}
        mode={drawer.mode}
        task={editingTask}
        defaultDate={drawer.defaultDate}
        canEdit={isAdmin}
        onClose={closeDrawer}
        onSave={(draft, editingId) => void handleSaveTask(draft, editingId)}
        onDelete={(id) => void handleDeleteTask(id)}
        onOpenAdminLogin={() => {
          clearAuthError();
          setIsLoginModalOpen(true);
        }}
      />

      {/* Admin Google Sign-In Modal */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        user={user}
        isAdmin={isAdmin}
        signingIn={signingIn}
        authError={authError}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginGoogle={handleAdminGoogleLogin}
        onLogout={handleLogout}
      />

      {/* Action Feedback Toast */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
