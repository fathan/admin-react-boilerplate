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

Panduan lengkapnya ada di aplikasi: menu Documentations > Module Generator.

Hasilnya kode biasa yang bebas diubah. Pola untuk modul berikutnya diatur di `scripts/make-module.templates.mjs`.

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

