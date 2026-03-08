<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Products;

/**
 * ## Definisi Kelas ##
 * Halaman utama (Landing Page).
 */
class HomeController extends Controller
{
    /**
     * ## Definisi Method ##
     * index(): Menampilkan halaman depan.
     * - products: Semua produk (atau featured product).
     * - activePromos: Daftar promo aktif untuk banner.
     */
    public function index()
    {
        // Ambil semua data produk
        $products = Products::all();

        // [REFACTOR]: Menggunakan View 'view_active_promos' untuk menampilkan promo di halaman depan
        $activePromos = \App\Models\ViewActivePromos::all();

        // Lempar data ke view 'welcome'
        return view('welcome', compact('products', 'activePromos'));
    }
}
