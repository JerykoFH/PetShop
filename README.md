# PetShop Laravel Application

Aplikasi **PetShop berbasis Laravel** yang menyediakan fitur manajemen produk, pemesanan, pembayaran, dan sistem OTP untuk autentikasi pengguna.

---

## 👨‍💻 Project Contributors

Project ini dikerjakan oleh 3 orang:

- **Valentino Hose**
- **Yosua Juswandiputra**
- **Jeryko Farelin Heliandra**

---

## 📌 Deskripsi Project

Aplikasi ini dikembangkan menggunakan **Laravel Framework** dengan integrasi beberapa teknologi seperti:

- Laravel (Backend Framework)
- MySQL (Database)
- React (Frontend Library)
- Xendit (Payment Gateway)
- OTP Email Verification

Dokumentasi ini dibuat untuk memandu Anda dalam melakukan setup project ini dari awal (Start from Scratch), mulai dari konfigurasi Environment, Database, hingga menjalankan aplikasi.

## Prasyarat (Prerequisites)

Sebelum memulai, pastikan komputer Anda telah terinstall tools berikut:
1.  **PHP** (Minimal v8.1)
2.  **Composer** (Dependency Manager untuk PHP) - [Download Composer](https://getcomposer.org/)
3.  **Node.js & NPM** (Untuk Frontend Asset) - [Download Node.js](https://nodejs.org/)
4.  **MySQL Database** (Bisa menggunakan XAMPP, Laragon, atau install manual)

---

## Langkah Instalasi

Ikuti langkah-langkah berikut secara berurutan:

### 1. Clone atau Download Project
Pastikan Anda sudah berada di dalam folder project ini melalui terminal/command prompt.

### 2. Install Backend Dependencies
Jalankan perintah berikut untuk menginstall library PHP yang dibutuhkan:
```bash
composer install
```

### 3. Install Frontend Dependencies
Jalankan perintah berikut untuk menginstall library JavaScript/Frontend:
```bash
npm install
```

### 4. Konfigurasi Environment (.env)
Copy file `.env.example` dan ubah namanya menjadi `.env`, atau jalankan perintah:
```bash
cp .env.example .env
```

Selanjutnya, buka file `.env` yang baru dibuat dan sesuaikan konfigurasi berikut:

#### a. Setup Database
Pastikan nama database sesuai (default project ini menggunakan `petshop`).
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=petshop
DB_USERNAME=root
DB_PASSWORD=
```

#### b. Setup Email (Untuk OTP)
Untuk keperluan testing tanpa menggunakan SMTP Server asli (Gmail/Mailtrap), kita akan menggunakan driver `log`. **Semua email (termasuk kode OTP) akan masuk ke file log, bukan ke email asli.**
```env
MAIL_MAILER=log
```
*Note: Dengan setting ini, cek kode OTP di file `storage/logs/laravel.log`.*

#### c. Setup Xendit (Payment Gateway)
Masukkan Secret Key Xendit Anda di baris berikut (tambahkan jika belum ada):
```env
XENDIT_SECRET_KEY=masukkan_secret_key_xendit_anda_disini
```

### 5. Generate APP Key
Jalankan perintah ini untuk membuat key enkripsi aplikasi:
```bash
php artisan key:generate
```

### 6. Setup Database & Seeding
1.  Buat database kosong bernama `petshop` di phpMyAdmin (http://localhost/phpmyadmin) atau tool database manager Anda.
2.  Jalankan migrasi dan seeder untuk mengisi data awal (User, Role, Produk, dll):
```bash
php artisan migrate:fresh --seed
```

---

## Menjalankan Aplikasi

Anda perlu menjalankan 2 terminal berbeda untuk menjalankan aplikasi ini secara penuh.

**Terminal 1 (Backend Server):**
```bash
php artisan serve
```
Aplikasi akan berjalan di http://localhost:8000

**Terminal 2 (Frontend Build/Vite):**
```bash
npm run dev
```

---

## Cara Login (Default User)

Setelah melakukan seeding database, Anda bisa login menggunakan akun Owner default:

- **Email**: `hose@owner.com`
- **Password**: `password`

## Catatan Penting

1.  **Cek OTP**: Karena kita menggunakan `MAIL_MAILER=log`, jika aplikasi meminta kode OTP saat registrasi atau login, buka file berikut:
    `storage/logs/laravel.log`
    Cari bagian paling bawah file tersebut, Anda akan menemukan isi email yang berisi kode OTP.

2.  **Xendit**: Pastikan `XENDIT_SECRET_KEY` sudah diisi dengan benar agar fitur checkout dan pembayaran berfungsi.
