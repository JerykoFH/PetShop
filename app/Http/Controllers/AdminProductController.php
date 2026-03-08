<?php

namespace App\Http\Controllers;

use App\Models\Products;
use App\Models\Categories; // Pastikan Model Categories di-import
use App\Models\Product_Images;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

/**
 * ## Definisi Kelas ##
 * Mengelola data produk di sisi admin.
 */
class AdminProductController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan daftar produk dengan fitur pencarian dan filter.
     * - request: Object request yang berisi parameter pencarian.
     * - query: Builder query untuk mengambil data produk.
     * - products: Data produk yang sudah di-paginate.
     * - categories: Daftar seluruh kategori untuk dropdown filter.
     */
    public function index(Request $request)
    {
        // 1. Query Dasar Produk (dengan search & pagination)
        $query = Products::with([
            'categories',
            'images' => function ($q) {
                $q->orderBy('is_primary', 'desc');
            }
        ]);

        if ($request->search) {
            $query->where('name', 'like', '%' . $request->search . '%')
                ->orWhere('stock_keeping_unit', 'like', '%' . $request->search . '%');
        }

        $products = $query->orderBy('created_at', 'desc')->paginate(10)->withQueryString();

        // 2. Ambil SEMUA Kategori untuk Dropdown
        // PENTING: Pastikan ini mengambil 'category_id' dan 'category_name'
        $categories = Categories::select('category_id', 'category_name')->get();

        // 3. Kirim ke React
        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories, // <--- INI KUNCINYA
            'filters' => $request->only(['search'])
        ]);
    }

    // ... method store, update, destroy lainnya tetap sama ...

    // (Jika butuh kode store/update lengkap, kabari saya. 
    // Tapi fokus utamanya ada di method index() di atas).
}