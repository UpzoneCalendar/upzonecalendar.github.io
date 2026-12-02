# Design Content Calendar — Rencana Implementasi

Aplikasi **Design Content Calendar** berbasis web untuk menjadwalkan konten dan aktivitas desain selama satu bulan penuh dalam antarmuka modern bertema default **Dark Mode** yang terinspirasi Notion Calendar. Dirancang khusus untuk satu admin tanpa kebutuhan login atau backend, seluruh jadwal, status checklist, dan preferensi tema tersimpan otomatis di `localStorage` dengan interaksi drag-and-drop yang intuitif.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh preferensi utama dari sesi klarifikasi telah dikunci sebagai dasar desain dan arsitektur di bawah ini. Silakan tinjau rencana ini sebelum proses pembangunan kode dimulai.

- **Bahasa & Data Awal (Terkonfirmasi)**: Antarmuka sepenuhnya menggunakan **Bahasa Indonesia** dengan **contoh jadwal desain siap pakai** yang tersebar di bulan berjalan (termasuk beberapa task pada tanggal hari ini) agar alur checklist, filter, dan drag-and-drop dapat langsung dicoba.
- **Nuansa Warna Utama (Terkonfirmasi)**: **Dark Mode (Charcoal Netral + aksen Indigo lembut)** menjadi tampilan default dan prioritas utama, dilengkapi toggle ke **Light Mode** yang bersih dan tetap tinggi keterbacaannya.
- **Tata Letak Workspace (Terkonfirmasi)**: **Sidebar kiri ringkas** (ringkasan metrik bulanan, progress bar otomatis, dan daftar interaktif Task Hari Ini) dipadukan dengan **panel detail geser (slide-over drawer) di sisi kanan** untuk melihat, mengedit, atau menambah task.
- **Filter & Pencarian (Terkonfirmasi)**: Toolbar pencarian cepat berdasarkan judul/brief serta filter **Platform**, **Tipe**, **Status**, dan **Priority** terpasang langsung di atas kalender.
- **Keputusan Default — Cakupan Metrik Dashboard**: Metrik **Total Task, Selesai, Tersisa, dan Progress %** di sidebar akan mengikuti **bulan yang sedang dibuka** (dengan opsi melihat indikator saat filter aktif) agar admin dapat memantau target bulanan secara akurat saat berpindah antar bulan, sementara bagian **Task Hari Ini** selalu menampilkan jadwal pada tanggal hari ini.

---

## 1. Overview & Core Concept

- **What It Does**: Memberikan satu ruang kerja kalender bulanan (Senin–Minggu) bagi desainer atau admin konten untuk merencanakan produksi visual di berbagai platform (`Instagram`, `TikTok`, `Facebook`, `Portfolio`, `Other`), memindahkan jadwal antar tanggal secara instan melalui drag-and-drop, mencentang penyelesaian langsung dari kalender, serta mencatat brief, prioritas, catatan, dan tautan publikasi.
- **Target Audience / Persona**: Seorang admin konten atau desainer independen yang mengelola jadwal publikasi harian dan bulanan secara mandiri dari desktop maupun perangkat mobile, dan membutuhkan alat yang cepat, tenang secara visual, dan nyaman digunakan berjam-jam.
- **Key Value**: Menyatukan perencanaan kalender visual, manajemen brief konten, pelacakan checklist instan, dan kalkulasi progres otomatis dalam satu layar yang rapi tanpa kompleksitas akun, server, atau konfigurasi tambahan.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Tampilan Awal & Navigasi Bulanan**:
   - Saat dibuka pertama kali, aplikasi langsung tampil dalam **Dark Mode** pada bulan berjalan dengan grid kalender **Senin–Minggu** dan penanda tanggal hari ini yang jelas.
   - Contoh jadwal desain awal langsung terisi pada bulan berjalan (dan disimpan ke `localStorage` jika penyimpanan masih kosong).
   - Admin dapat berpindah ke bulan sebelumnya/berikutnya atau menekan tombol **Hari Ini** untuk langsung kembali ke bulan aktif.
2. **Checklist Instan & Progres Otomatis**:
   - Setiap kartu task pada sel kalender dan daftar **Task Hari Ini** di sidebar memiliki kotak centang (`☐` / `☑`) yang dapat diklik langsung tanpa harus membuka detail.
   - Task berstatus **Done** langsung berubah tampilan (teks judul dicoret, kontras meredup halus, dan label teks `Done` terlihat jelas) serta seketika memperbarui angka **Selesai**, **Tersisa**, dan **Progress %**.
3. **Penjadwalan Ulang via Drag-and-Drop**:
   - Admin dapat menyeret kartu task dari satu sel tanggal ke sel tanggal lainnya di kalender.
   - Sel tujuan menampilkan sorotan garis tepi Indigo lembut saat kartu melintas di atasnya; ketika dilepas, tanggal task otomatis diperbarui dan tersimpan ke `localStorage` dengan notifikasi singkat (toast) konfirmasi.
4. **Melihat Detail, Tambah, Edit & Hapus Task**:
   - Mengklik tombol **Tambah Task**, tombol `+` pada sel tanggal tertentu, atau mengklik salah satu kartu task akan membuka **Slide-Over Drawer di sisi kanan** dengan animasi masuk halus (`<= 200ms`).
   - Drawer menampilkan seluruh field lengkap: **Judul**, **Tanggal**, **Platform**, **Tipe**, **Status (`Todo` / `Done`)**, **Priority (`Low` / `Medium` / `High`)**, **Deskripsi/Brief**, **Catatan**, dan **Link Posting (opsional)** lengkap dengan tautan buka cepat bila URL diisi.
   - Aksi hapus dilengkapi konfirmasi ringkas di dalam drawer agar mencegah penghapusan tidak sengaja.
5. **Pencarian Cepat & Filter Multi-Kriteria**:
   - Mengetik pada kolom pencarian menyaring task secara real-time berdasarkan **Judul**, **Deskripsi/Brief**, atau **Catatan**.
   - Filter dropdown/segmented untuk **Platform**, **Tipe**, **Status**, dan **Priority** dapat dikombinasikan, dengan tombol **Reset Filter** yang muncul ketika ada filter aktif.
6. **Responsivitas Desktop & Mobile**:
   - Pada desktop (`>= 1024px`), sidebar kiri (272px) dan kanvas kalender tampil berdampingan penuh memanfaatkan lebar layar 1440px.
   - Pada layar mobile/tablet kecil, sidebar dapat dibuka lewat tombol panel ringkas di bar atas dan kalender menyediakan interaksi pilih tanggal yang menampilkan daftar task harian secara nyaman dengan target sentuh $\ge 44\text{px}$.

### Visual Identity & Theme

- **Aesthetic Direction**: Modern utilitarian studio planner — terinspirasi oleh ketenangan visual Notion Calendar dan Linear, mengutamakan garis tipis `1px`, ritme ruang yang lapang, dan keterbacaan jangka panjang tanpa dekorasi berlebihan.
- **Color Palette & Mood (60-30-10 Discipline)**:
  - **Dark Mode (Default & Prioritas Utama — Charcoal Netral + Indigo Lembut)**:
    - `--background` (60%): `#111113` (deep neutral charcoal, nyaman untuk mata).
    - `--surface` (30%): `#17171A` (sidebar & panel) dan `#1D1D21` (kartu task & drawer), menjaga delta kecerahan permukaan tetap halus ($\le 12\%$).
    - `--border`: `#27272C` (hairline divider `1px`, tanpa kartu bersarang berlebihan).
    - `--foreground`: `#F4F4F6` (teks utama dengan kompensasi optik ringan) dan `--muted-foreground`: `#9A9AA6` (metadata sekunder).
    - `--primary` / `--accent` (10%): `#6366F1` / `#818CF8` (Indigo lembut untuk CTA utama, indikator tanggal hari ini, progress bar, dan highlight drag target).
  - **Light Mode (Toggle Tersedia)**:
    - `--background`: `#FAFAFB`, `--surface`: `#FFFFFF`, `--surface-subtle`: `#F4F4F6`, `--border`: `#E4E4E9`, `--foreground`: `#18181B`, `--muted-foreground`: `#63636E`, `--primary`: `#4F46E5`.
  - **Semantic Priority & Status Signals (Aksesibel, Tidak Hanya Warna)**:
    - **Done**: Hijau semantik (`#22C55E` / `#16A34A`) selalu dipadukan ikon centang dan label teks `Done`.
    - **Priority High**: Crimson lembut (`#F87171` / `#DC2626`) dengan label `High`.
    - **Priority Medium**: Amber hangat (`#FBBF24` / `#D97706`) dengan label `Medium`.
    - **Priority Low**: Netral tenang (`#9A9AA6` / `#64748B`) dengan label `Low`.
- **Typography & Hierarchy**:
  - **Display & UI Headers**: `Plus Jakarta Sans` (SemiBold 600 / Bold 700) untuk nama bulan, judul aplikasi, dan heading drawer.
  - **Body & Briefs**: `DM Sans` (Regular 400 / Medium 500) untuk daftar task, brief konten, dan catatan pada ukuran 13px–15px.
  - **Numeric & Calendar Dates**: `JetBrains Mono` dengan `font-variant-numeric: tabular-nums` pada angka tanggal, metrik dashboard (`Total`, `Selesai`, `Tersisa`, `Progress %`), agar kolom angka sejajar presisi tanpa pergeseran lebar.
- **Component Styling & Layout**:
  - **Single-Elevation Depth**: Permukaan datar berbatasan garis tipis `1px` tanpa nested cards atau shadow tebal.
  - **Zero-Pill Metadata Discipline**: Metadata pada kartu kalender (misalnya `Instagram · Reels · High`) ditampilkan sebagai teks bersih dengan pemisah `·` tanpa tumpukan kapsul/pill badge berwarna, serta tanpa garis aksen kiri tebal (`border-l-4`).
  - **Compact Top Bar**: Navigasi bulan dan tombol aksi utama (`+ Task Baru`, toggle Dark/Light Mode) tertata satu baris rapi (`whitespace-nowrap shrink-0`).
- **Interactive Feedback & Motion**:
  - Transisi hover, drag-over highlight, pembukaan slide-over drawer, dan toggle checklist berjalan halus di bawah `200ms` dengan kurva `cubic-bezier(0.16, 1, 0.3, 1)` hanya menganimasikan `transform` dan `opacity` serta menghormati `prefers-reduced-motion`.
  - Empty state informatif ketika tidak ada task pada hari ini atau ketika hasil filter/pencarian kosong, lengkap dengan tombol aksi langsung (`Reset Filter` atau `Buat Task`).
  - Toast feedback ringan saat task dibuat, diperbarui, dipindahkan lewat drag-and-drop, atau dihapus.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Penyimpanan Client-Side Murni via `localStorage`**
  - *Chosen Approach*: Menyimpan seluruh daftar task, versi skema data, dan preferensi tema (`dark` sebagai default) di `localStorage` dengan sinkronisasi otomatis pada setiap perubahan state.
  - *Why*: Sesuai kebutuhan satu admin tanpa login/backend, menjamin respons instan (0ms latency) dan tetap persisten setelah browser di-refresh.
  - *Alternatives Considered*: Backend API / database eksternal dilewati karena menambah latensi dan kompleksitas yang secara eksplisit tidak dibutuhkan.
- **Decision 2: Native HTML5 Drag-and-Drop dengan Fallback Input Tanggal**
  - *Chosen Approach*: Menggunakan HTML5 Drag and Drop API pada kartu task dan sel tanggal kalender lengkap dengan visual state sedang diseret (`opacity`), highlight sel tujuan, dan pembaruan tanggal otomatis saat drop; dilengkapi pemilih tanggal langsung di drawer untuk pengguna mobile/sentuh.
  - *Why*: Ringan tanpa ketergantungan library drag-and-drop berat yang rentan konflik layout grid, cepat dieksekusi di desktop, dan tetap 100% aksesibel di perangkat layar sentuh.
  - *Alternatives Considered*: Library eksternal berukuran besar tidak diperlukan untuk interaksi pindah sel antar tanggal dalam satu grid bulanan.
- **Decision 3: Dual-Theme Arsitektur Tailwind v4 (`@custom-variant dark`)**
  - *Chosen Approach*: Mendeklarasikan `@custom-variant dark (&:where(.dark, .dark *));` di stylesheet global dan mendefinisikan token CSS semantik untuk `.dark` (default aktif pada elemen root `<html>`) dan mode terang.
  - *Why*: Memastikan toggle Dark/Light bekerja presisi tanpa risiko teks gelap di atas latar gelap atau hack `!important` yang merusak kontras.
- **Decision 4: Data Starter Dinamis Mengikuti Bulan Berjalan**
  - *Chosen Approach*: Membuat generator data contoh awal berbasis bulan dan tahun saat aplikasi pertama kali dijalankan (sekitar 10–12 konten desain realistis lintas Instagram, TikTok, Facebook, dan Portfolio, termasuk 2–3 task di tanggal hari ini dengan kombinasi `Todo` dan `Done`). Data starter hanya diinisialisasi jika belum ada key penyimpanan sebelumnya, sehingga jika admin menghapus semua task, kalender tetap menghormati kondisi kosong.
  - *Why*: Admin langsung merasakan pengalaman penuh dashboard, progress bar, dan jadwal hari ini pada kunjungan pertama tanpa terpaku pada bulan statis yang kedaluwarsa.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                        Browser Persistence Layer                           │
│   localStorage: tasks (JSON)  │  localStorage: theme ("dark" | "light")    │
└───────────────────────────────┬────────────────────────────────────────────┘
                                │ Hydrate / Auto-Sync
                                ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                       Central Workspace State Hook                         │
│  • tasks[] CRUD + toggleStatus + moveTaskToDate (drag-and-drop)            │
│  • currentMonth (year, month) + selectedDate (mobile agenda)               │
│  • filters (searchQuery, platform, type, status, priority)                 │
│  • computed selectors: monthStats (total/done/remaining/%), todayTasks[]   │
└───────────┬──────────────────────────┬─────────────────────────┬───────────┘
            │                          │                         │
            ▼                          ▼                         ▼
┌──────────────────────┐  ┌──────────────────────────┐  ┌────────────────────┐
│  Left Sidebar Panel  │  │  Main Calendar Viewport  │  │ Right Slide-Over   │
│  (272px / Drawer Mob)│  │                          │  │ Task Detail Drawer │
│                      │  │  ┌────────────────────┐  │  │                    │
│  • Ringkasan Bulan   │  │  │ Top Bar & Controls │  │  │  • Mode Lihat/Edit │
│    - Total / Selesai │  │  │ (< Bulan > | Today │  │  │  • Mode Tambah     │
│    - Tersisa / %     │  │  │  Theme | + Task)   │  │  │  • Checklist Done  │
│    - Progress Bar    │  │  └────────────────────┘  │  │  • Semua 9 Field   │
│                      │  │  ┌────────────────────┐  │  │  • Link Posting    │
│  • Task Hari Ini     │  │  │ Search & Filter Bar│  │  │  • Hapus (Konfirm) │
│    - Checklist cepat │  │  │ Platform·Tipe·Stts │  │  └────────────────────┘
│    - Klik buka detail│  │  │ Priority · Reset   │  │
│                      │  │  └────────────────────┘  │
└──────────────────────┘  │  ┌────────────────────┐  │
                          │  │ Monthly Grid (Mon– │  │
                          │  │ Sun) + Drop Zones  │  │
                          │  │  • Sel Tanggal     │  │
                          │  │  • Tombol + Cepat  │  │
                          │  │  • Kartu Task DnD  │  │
                          │  │  • Mobile Agenda   │  │
                          │  └────────────────────┘  │
                          └──────────────────────────┘
```

### Data Model & State

- **Entitas `DesignTask`**:
  - `id`: string unik (`crypto.randomUUID()` atau fallback timestamp+random)
  - `title`: string (wajib — judul konten/aktivitas desain)
  - `date`: string format `YYYY-MM-DD` (wajib — tanggal terjadwal)
  - `platform`: `'Instagram' | 'TikTok' | 'Facebook' | 'Portfolio' | 'Other'`
  - `type`: `'Post' | 'Reels' | 'Story' | 'Portfolio' | 'Practice' | 'Other'`
  - `description`: string (deskripsi / brief kreatif)
  - `status`: `'Todo' | 'Done'`
  - `priority`: `'Low' | 'Medium' | 'High'`
  - `notes`: string (catatan produksi, aset, atau revisi)
  - `postUrl`: string (opsional — tautan hasil posting)
  - `createdAt` & `updatedAt`: ISO timestamp string
- **State Navigasi & Filter**:
  - `viewDate`: bulan & tahun yang sedang aktif di kalender (default bulan ini).
  - `filters`: `{ query: string, platform: 'All' | Platform, type: 'All' | TaskType, status: 'All' | TaskStatus, priority: 'All' | TaskPriority }`.
  - `drawerState`: `{ isOpen: boolean, mode: 'create' | 'edit', taskId?: string, defaultDate?: string }`.
  - `dragState`: `{ draggedTaskId: string | null, dragOverDate: string | null }`.
  - `toast`: pesan konfirmasi aksi singkat yang hilang otomatis setelah 2,5 detik.

### Interactive Component & State Mapping

- **Navigasi Bulan (`<`, `>`, `Hari Ini`)**: Menggeser `viewDate` per bulan tanpa menghilangkan filter atau data; memperbarui kalkulasi matriks tanggal Senin–Minggu (termasuk tanggal limpahan awal/akhir bulan dalam kontras redup) dan statistik dashboard bulanan.
- **Checklist Task (`☐` / `☑`)**: Menghentikan propagasi klik (`stopPropagation`) agar tidak membuka drawer saat mencentang langsung dari kalender atau sidebar; membalik `status` antara `'Todo'` dan `'Done'`, langsung menyinkronkan ke `localStorage` dan memperbarui progress %.
- **Kartu Task Drag-and-Drop**: `onDragStart` menyimpan `taskId`; `onDragOver` pada sel tanggal mencegah default dan menyalakan highlight target (`dragOverDate`); `onDrop` memindahkan `task.date` ke tanggal sel tujuan, mereset `dragState`, dan menampilkan toast konfirmasi jadwal baru.
- **Toolbar Filter & Search**: Input pencarian dan kontrol filter menyaring task yang tampil di grid kalender secara instan, menampilkan ringkasan jumlah task yang cocok serta tombol `Reset` ketika ada kriteria aktif.
- **Slide-Over Detail Drawer**:
  - Validasi judul wajib diisi dan normalisasi/validasi URL opsional sebelum simpan.
  - Mendukung klik cepat toggle `Todo`/`Done` di header drawer, edit seluruh field secara langsung, tombol buka link eksternal aman (`rel="noopener noreferrer"`), dan tombol hapus dengan konfirmasi 2 langkah di tempat (tanpa `window.alert`/`window.confirm`).
- **Theme Switcher**: Menambah/menghapus kelas `.dark` pada `document.documentElement` dan menyimpannya ke `localStorage`, dengan fallback default `'dark'` sebelum render pertama agar tidak terjadi kilatan layar putih (FOUC).
