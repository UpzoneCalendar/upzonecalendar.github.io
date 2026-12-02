import { Lock, LogOut, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { User } from 'firebase/auth';

interface AdminLoginModalProps {
  isOpen: boolean;
  user: User | null;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  onClose: () => void;
  onLoginGoogle: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function AdminLoginModal({
  isOpen,
  user,
  isAdmin,
  signingIn,
  authError,
  onClose,
  onLoginGoogle,
  onLogout,
}: AdminLoginModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-login-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-[#292933] dark:bg-[#19191E] dark:text-[#F4F4F6]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-indigo-600 dark:border-[#2C2C36] dark:bg-[#202028] dark:text-indigo-400">
                  {isAdmin ? <ShieldCheck className="h-4.5 w-4.5" /> : <Lock className="h-4 w-4" />}
                </div>
                <div>
                  <h2
                    id="admin-login-title"
                    className="font-display text-base font-semibold tracking-tight"
                  >
                    {isAdmin ? 'Sesi Admin Aktif' : 'Login Admin'}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-[#8E8E9E]">
                    {isAdmin
                      ? 'Anda memiliki akses edit penuh.'
                      : 'Pengunjung lain hanya dapat melihat (View Only).'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog login"
                className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-[#787886] dark:hover:bg-white/5 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isAdmin && user ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-3 dark:border-[#272730] dark:bg-[#141418]">
                  <div className="text-xs text-zinc-500 dark:text-[#8E8E9E]">Masuk sebagai</div>
                  <div className="mt-0.5 text-sm font-medium text-zinc-900 truncate dark:text-[#F4F4F6]">
                    {user.displayName || 'Admin'}
                  </div>
                  <div className="font-mono text-xs text-zinc-500 truncate dark:text-[#8E8E9E]">
                    {user.email}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-[#2D2D37] dark:bg-[#1F1F26] dark:text-[#D4D4DD] dark:hover:bg-[#262630]"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onLogout();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#2A2A35] dark:hover:bg-[#343442]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Keluar
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-lg border border-zinc-200 bg-zinc-50/80 px-3.5 py-3 text-xs leading-relaxed text-zinc-600 dark:border-[#262630] dark:bg-[#141418] dark:text-[#A1A1B0]">
                  Masuk menggunakan akun Google Admin untuk menambah, mengedit, mencentang checklist, memindahkan jadwal (drag-and-drop), dan menghapus task.
                </div>

                {user && !isAdmin && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                    Saat ini masuk sebagai <span className="font-mono">{user.email}</span> (View Only). Silakan masuk dengan akun Google Admin.
                  </div>
                )}

                {authError && (
                  <div className="rounded-lg border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {authError}
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={onLoginGoogle}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 text-xs font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    {signingIn ? 'Memverifikasi akun...' : 'Masuk dengan Google (Admin)'}
                  </button>

                  {user && !isAdmin && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-[#2D2D37] dark:bg-[#1F1F26] dark:text-[#D4D4DD] dark:hover:bg-[#262630]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar dari Akun Ini
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
