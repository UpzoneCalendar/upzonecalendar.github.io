import { DesignTask } from '../types/task';
import { clampDayInMonth, formatDateKey } from '../utils/date';

export function createSeedTasks(): DesignTask[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDay = now.getDate();
  const todayKey = formatDateKey(now);
  const nowIso = now.toISOString();

  const pickDay = (offsetFromToday: number, fallbackDay: number): string => {
    const candidate = todayDay + offsetFromToday;
    const maxDay = new Date(year, month + 1, 0).getDate();
    if (candidate >= 1 && candidate <= maxDay) {
      return clampDayInMonth(year, month, candidate);
    }
    return clampDayInMonth(year, month, fallbackDay);
  };

  return [
    {
      id: 'seed-1',
      title: 'Carousel Tipografi UI Dark Mode',
      date: todayKey,
      platform: 'Instagram',
      type: 'Post',
      description:
        'Buat 7 slide edukasi tentang kontras warna teks dan kompensasi optik pada antarmuka dark mode agar tetap nyaman dibaca.',
      status: 'Done',
      priority: 'High',
      notes: 'Gunakan contoh before/after rasio kontras 4.5:1. Slide terakhir arahkan ke save & share.',
      postUrl: 'https://instagram.com/p/contoh-darkmode-ui',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-2',
      title: 'Reels Proses Redesign Dashboard',
      date: todayKey,
      platform: 'Instagram',
      type: 'Reels',
      description:
        'Video timelapse 30 detik menampilkan proses perapian layout dashboard analitik dari wireframe ke final high-fidelity.',
      status: 'Todo',
      priority: 'High',
      notes: 'Export 1080x1920 60fps. Tambahkan hook teks 2 detik pertama: "Kenapa dashboard sering terasa penuh?"',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-3',
      title: 'Story Behind The Scene Workspace',
      date: todayKey,
      platform: 'Instagram',
      type: 'Story',
      description:
        'Bagikan 3 frame singkat proses memilih palet warna charcoal dan uji keterbacaan di layar monitor serta HP.',
      status: 'Todo',
      priority: 'Low',
      notes: 'Tambahkan stiker polling pilihan aksen warna untuk engagement harian.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-4',
      title: 'Bedah Grid & Spacing 8pt System',
      date: pickDay(-3, 2),
      platform: 'TikTok',
      type: 'Reels',
      description:
        'Penjelasan ringkas berdurasi 45 detik tentang cara menjaga konsistensi margin dan padding di Figma menggunakan kelipatan 8px.',
      status: 'Done',
      priority: 'Medium',
      notes: 'Sudah tayang, performa watch time 68%. Simpan komentar pertanyaan untuk ide konten berikutnya.',
      postUrl: 'https://tiktok.com/@studio/video/spacing-8pt',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-5',
      title: 'Studi Kasus Brand Identity Kopi Lokal',
      date: pickDay(-1, 4),
      platform: 'Portfolio',
      type: 'Portfolio',
      description:
        'Publikasi halaman studi kasus lengkap di Dribbble/Behance mencakup riset visual, logomark, kemasan, dan panduan aplikasi.',
      status: 'Done',
      priority: 'High',
      notes: 'Pastikan seluruh mockup dikompresi di bawah 1.5MB agar loading cepat.',
      postUrl: 'https://behance.net/gallery/contoh-kopi-lokal',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-6',
      title: 'Latihan Micro-Interaction Tombol & Drawer',
      date: pickDay(2, 7),
      platform: 'Other',
      type: 'Practice',
      description:
        'Eksplorasi kurva easing cubic-bezier untuk transisi panel geser dan state checklist agar terasa responsif di bawah 200ms.',
      status: 'Todo',
      priority: 'Low',
      notes: 'Dokumentasikan token durasi dan kurva easing ke design system pribadi.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-7',
      title: 'Breakdown 3 Kesalahan Layout Landing Page',
      date: pickDay(4, 10),
      platform: 'TikTok',
      type: 'Reels',
      description:
        'Bahas hierarki headline, terlalu banyak badge warna-warni, dan penempatan CTA yang saling bersaing.',
      status: 'Todo',
      priority: 'High',
      notes: 'Siapkan screen recording Figma dengan zoom-in jelas pada area header.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-8',
      title: 'Infografis Pairing Font Sans & Mono',
      date: pickDay(6, 13),
      platform: 'Facebook',
      type: 'Post',
      description:
        'Rekomendasi 4 kombinasi font modern untuk aplikasi produktivitas dan dashboard beserta ukuran ideal untuk teks data.',
      status: 'Todo',
      priority: 'Medium',
      notes: 'Sertakan tautan Google Fonts di kolom komentar pertama setelah terbit.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-9',
      title: 'Update Halaman About & Layanan Freelance',
      date: pickDay(9, 17),
      platform: 'Portfolio',
      type: 'Portfolio',
      description:
        'Perbarui daftar proyek terbaru kuartal ini, tambahkan estimasi durasi pengerjaan, dan rapikan form kontak.',
      status: 'Todo',
      priority: 'Medium',
      notes: 'Cek tampilan responsif di layar mobile 375px sebelum dipublikasikan.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-10',
      title: 'Carousel Checklist QA Sebelum Handoff Dev',
      date: pickDay(12, 21),
      platform: 'Instagram',
      type: 'Post',
      description:
        'Daftar periksa 6 poin wajib desainer UI sebelum menyerahkan file Figma ke tim frontend: state hover, empty state, dan responsive.',
      status: 'Todo',
      priority: 'High',
      notes: 'Gunakan gaya visual kartu bersih dengan penomoran editorial 01–06.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-11',
      title: 'Eksplorasi Poster Editorial Tipografi',
      date: pickDay(15, 25),
      platform: 'Other',
      type: 'Practice',
      description:
        'Latihan komposisi grid Swiss Style dengan 2 warna monokrom + 1 warna aksen indigo untuk melatih kepekaan ritme ruang.',
      status: 'Todo',
      priority: 'Low',
      notes: 'Bisa dijadikan bahan story mingguan jika hasil akhir solid.',
      postUrl: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
