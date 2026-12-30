# React.js Boilerplate

![screenshot](https://raw.githubusercontent.com/fathan/admin-react-boilerplate/refs/heads/master/screenshot.png)

## Setup Manual

### 1. Clone repository

```
$ git clone https://github.com/fathan/admin-react-boilerplate.git
$ cd admin-react-boilerplate
```

### 2. Install dependencies

```
$ npm install
```

### 3. Jalankan Development server

```
$ npm run dev
```

### 4. Open Web browser:

```
http://localhost:5175
```

### 5. Login tanpa backend

Saat `VITE_API_MOCK=true` di `.env.development`, request API dijawab oleh API tiruan di `src/mocks`.
Akun untuk setiap role ada di `src/mocks/accounts.ts`. Ubah ke `false` jika backend sudah jalan.
API tiruan hanya aktif di `npm run dev` dan tidak pernah ikut ke hasil build.

## Membuat modul CRUD baru

Satu perintah membuat tipe, service, hook, API tiruan, halaman list/tambah/edit/detail, route, menu, dan test:

```
$ npm run make:module products name:text:unique price:number level:select:low/high notes:textarea:optional
```

Tanpa daftar field, modulnya berisi `name`, `description`, dan `is_active`. Jalankan `npm run make:module` untuk
melihat semua tipe field. Contoh hasilnya ada di `src/pages/cms/Tags`. File yang sudah ada tidak akan ditimpa.

Untuk menyimpan halamannya di folder grup, mis. `src/pages/cms/Sales/Products`, tambahkan `-- --group=Sales` di akhir.
Alamatnya tetap `/products`. Kedalamannya bebas, mis. `--group=Sales/Retail`.

Pilihan lain: `--no-menu` untuk modul yang tidak tampil di sidebar, `--parent=projects` untuk modul yang menjadi tab di
halaman detail projects, `--table=client` untuk tabel yang memuat semua data sekaligus, `--columns=3` untuk
jumlah kolom form, dan `--id=uuid`. Tulis `section=judul` di antara field untuk membagi form per bagian, dan `--tabs`
untuk menampilkannya di dalam tab. `tab=judul` membuka tab yang boleh berisi beberapa bagian, dan `list=nama` membuat
daftar yang barisnya bisa ditambah dan dihapus. `--detail=tabs` menampilkan halaman detail dalam tab yang bisa diklik. Jenis id bawaannya diatur di `scripts/make-module.config.mjs`.

Untuk menambah field ke modul yang sudah ada, jalankan `npm run add:field products weight:number`. Ubahan Anda sendiri tetap
dipertahankan. Perintah pembuat modulnya dicatat di `module.json` di folder halamannya, jadi jangan dihapus.

Untuk menghapus modul beserta route, menu, izin, dan API tiruannya, jalankan `npm run remove:module products`. Perintah ini
menampilkan rencananya dulu; tambahkan `-- --yes` untuk menghapus.

Panduan lengkapnya ada di aplikasi: menu Documentations > Module Generator. Di menu yang sama ada Penyusun
Perintah, untuk menyusun perintahnya lewat form.

Hasilnya kode biasa yang bebas diubah. Pola untuk modul berikutnya diatur di `scripts/make-module.templates.mjs`.

## Role dan izin

Izin ditulis `<modul>.<tindakan>`, mis. `tags.delete`, dan didaftarkan di `src/config/permissions.ts`. Role dan izinnya
diatur di halaman `/roles` (superadmin). Di kode, pakai `usePermissions().can("tags.delete")`, dan isi `permission`
di menu untuk menutup halamannya. Backend tetap wajib memeriksa izin yang sama di setiap endpoint.

Panduan dan daftar endpoint-nya ada di aplikasi: menu Documentations > Roles & Permissions.

## Profil dan ganti password

Halaman `/profile` dibuka dari menu akun di kanan atas, dan tersedia untuk semua role. Endpoint yang dibutuhkan
dari backend (user dikenali dari token):

| Method | Path | Isi | Jawaban |
| --- | --- | --- | --- |
| GET | `/cms/profile` | - | Data user yang login, termasuk `permissions` |
| PUT | `/cms/profile` | `name`, `email` | Data user terbaru |
| POST | `/cms/profile/avatar` | `avatar` (file, `multipart/form-data`) | Data user terbaru |
| DELETE | `/cms/profile/avatar` | - | Data user terbaru |
| PUT | `/cms/profile/password` | `current_password`, `password`, `password_confirmation` | `data: null` |

Data user memakai bentuk yang sama dengan respons login, ditambah `avatar_url` (boleh `null`). Password lama yang salah
dijawab 422 dengan `errors.current_password`, bukan 401, karena 401 mengakhiri sesi.

## Design system

Warna, tipografi, dan design token yang diterapkan sekarang ada di aplikasi: menu Documentations > Design System. Nilainya
dibaca langsung dari browser, dan daftarnya dicocokkan dengan konfigurasi oleh `designSystem.test.mjs`.

Panduan pemakaiannya ada di menu yang sama: Accessibility, Component Guidelines, Patterns, Iconography, Theming,
Content & Format, dan Data Visualization.

## Mode gelap

Warna permukaannya diatur di satu tempat: variabel `--dark-*` di `src/styles/index.css`. Tailwind dan Chakra memakai
variabel yang sama, jadi mengganti satu nilai mengubah seluruh aplikasi.

| Kelas Tailwind | Token Chakra | Dipakai untuk |
| --- | --- | --- |
| `dark:bg-dark-page` | `bg` | Latar halaman |
| `dark:bg-dark-surface` | `bg.panel` | Kartu, tabel, sidebar |
| `dark:bg-dark-subtle` | `bg.subtle` | Baris selang-seling |
| `dark:bg-dark-raised` | `bg.muted` | Menu, popover, dan kotak melayang |
| `dark:bg-dark-hover` | `bg.emphasized` | Baris yang disorot kursor |

Untuk teks dan garis di komponen baru: `text-gray-500 dark:text-gray-400`, `border-gray-200 dark:border-white/10`,
atau token Chakra `fg.muted` dan `border`. Hindari `color="gray.500"`, karena warnanya tidak ikut berganti.

## Warna tema

Tombol pengaturan di header membuka drawer untuk mode warna, warna aksen, posisi menu (sidebar atau top
bar), gaya sidebar, lebar konten, arah tulisan, dan reset. Pilihannya tersimpan di `localStorage` lewat `useAppStore` (mode warna lewat `next-themes`). Daftar pilihan dan
nilai bawaannya ada di `src/config/appearance.ts`.

- Untuk warna utama pakai `primary-*` di Tailwind dan `colorPalette="primary"` di Chakra. Keduanya, juga
  `digital-blue-*`, ikut berganti bersama tema.
- `blue-*` dan `colorPalette="blue"` selalu biru, untuk yang memang berarti biru, misalnya status info.
- Halaman dan sidebar CMS memakai `bg-cms-page` dan kelas `sidebar-*`. Sidebar Light diatur di
  `src/styles/index.css`; Dark dan Brand di bagian bawah `src/styles/theme-colors.css`. Brand juga memberi rona pada halaman.
- Menambah warna: isi skalanya di `src/styles/theme-colors.css`, lalu daftarkan di `src/config/themeColors.ts` dan
  beri nama di `appearance.colors` pada `src/assets/locales`.
- Sidebar dan top bar memakai menu yang sama, `src/components/layouts/Sidebar/menu.ts`. Di top bar, semua
  menu sejajar dalam satu baris yang bisa digeser, dan submenu menjadi dropdown. Di layar di bawah 1024px, keduanya diganti menu geser.
- Preset tema ada di `THEME_PRESETS` (`src/config/appearance.ts`), dengan nama di `appearance.presets` pada
  `src/assets/locales`.

### Arah tulisan (RTL)

`scripts/postcss-logical.mjs` mengubah kelas kiri/kanan Tailwind menjadi awal/akhir saat build, jadi `ml-2` atau `left-0`
otomatis tercermin di RTL. Nilai `50%` (`left-1/2`) tidak diubah. Untuk Chakra dan `style`, pakai properti logis
(`ms`, `insetEnd`, `insetInlineStart`), karena keduanya tidak melewati PostCSS.

## Tur, perintah, dan susunan dashboard

- **Tur perkenalan** (`src/components/layouts/WelcomeTour.tsx`) muncul sekali per user, lalu bisa diulang dari menu akun.
  Elemen yang disorot ditandai `data-tour`.
- **Perintah Ctrl+K** ditulis di `src/components/layouts/Header/useAppCommands.tsx`.
- **Widget dashboard**: daftar dan urutan bawaannya di `src/pages/cms/Dashboard/layoutStore.ts`, isinya di `index.tsx`.

## Build Production

Isi `VITE_API_URL` di `.env.production` dan `.env.staging` dengan alamat backend. Bawaannya `/api`, yang diteruskan
ke backend oleh `nginx.conf`. Build dibatalkan kalau alamatnya localhost, atau `VITE_DEBUG` / `VITE_API_MOCK` masih
`true`. Untuk build yang memakai backend lokal, jalankan `npm run build:dev`.

### 1. Build project:

```
$ npm run build
```

### 2. Preview result build:

```
$ npm run preview
```

## Run with Docker

### 1. Build & Run Docker Image
```
$ docker build -t react-admin-boilerplate .
$ docker run -p 3000:80 react-admin-boilerplate
```

### 2. Docker Compose (React + Backend API)

Create file docker-compose.yml:

```
version: "3.8"

services:
  web:
    build: .
    ports:
      - "3000:80"
    restart: always
    depends_on:
      - backend

  backend:
    image: your-backend-image
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=development
```

Running:

```
$ docker-compose up -d --build
```

