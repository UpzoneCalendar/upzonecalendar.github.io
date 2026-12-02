import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isQuotaError = this.state.errorMessage.toLowerCase().includes('quota exceeded');
      let displayDetail = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          displayDetail = parsed.error;
        }
      } catch {
        // Keep raw message
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAFC] p-6 text-zinc-900 dark:bg-[#111113] dark:text-[#F4F4F6]">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#272730] dark:bg-[#19191E]">
            <h1 className="font-display text-lg font-semibold tracking-tight">
              {isQuotaError ? 'Kuota Firestore Tercapai' : 'Terjadi Gangguan Koneksi Data'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#9E9EAE]">
              {isQuotaError
                ? 'Batas penggunaan harian Firestore gratis telah tercapai dan akan direset keesokan hari.'
                : 'Gagal memuat atau menyimpan jadwal konten ke Firestore. Silakan muat ulang halaman.'}
            </p>
            <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-600 break-words dark:border-[#2A2A32] dark:bg-[#131317] dark:text-[#8E8E9E]">
              {displayDetail}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex h-9 items-center justify-center rounded-md bg-indigo-600 px-4 text-xs font-medium text-white transition-colors hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
