<?php

namespace App\Http\Controllers;

use App\Models\Categories;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola master data kategori produk.
 */
class CategoryController extends Controller
{
    /**
     * ## Definisi Method ##
     * index(): Menampilkan daftar kategori.
     * - categories: List kategori beserta jumlah produknya.
     */
    public function index()
    {
        // [UPDATE]: Ambil data kategori, urutkan, dan paginate
        $categories = Categories::withCount('products')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return Inertia::render('Admin/Category/Index', [
            'categories' => $categories
        ]);
    }

    /**
     * ## Definisi Method ##
     * store($request): Menyimpan kategori baru.
     * - request: Input nama dan deskripsi kategori.
     * - newId: ID kategori yang digenerate otomatis (format CAT-XXX).
     */
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|string|max:50|unique:categories,category_id', // [NO-AUTO]: Input manual
            'category_name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        // [REMOVED]: Auto Generate ID (CAT-XXX)

        Categories::create([
            'category_id' => strtoupper($request->category_id), // Pastikan UPPERCASE
            'category_name' => $request->category_name,
            'description' => $request->description,
            'active' => 1 // [DEFAULT]: Aktif saat dibuat
        ]);

        return redirect()->back()->with('success', 'Kategori berhasil ditambahkan!');
    }

    /**
     * ## Definisi Method ##
     * update($request, $id): Update data kategori.
     * - id: ID kategori yang diedit.
     */
    public function update(Request $request, $id)
    {
        // [UPDATE]: Tambahkan validasi untuk active (boolean)
        $request->validate([
            'category_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            // 'active' => 'boolean' // Opsional, tambahkan jika perlu validasi ketat
        ]);

        $category = Categories::findOrFail($id);

        $category->update([
            'category_name' => $request->category_name,
            'description' => $request->description,
            'active' => $request->active, // [UPDATE]: Simpan status Aktif/Inactive
        ]);

        return redirect()->back()->with('success', 'Kategori berhasil diperbarui!');
    }

    /**
     * ## Definisi Method ##
     * destroy($id): Menghapus kategori.
     * - hasProducts: Pengecekan apakah kategori masih punya produk (jika ya, set inactive saja).
     */
    public function destroy($id)
    {
        $category = Categories::findOrFail($id);

        // [LOGIC BARU]: Cek apakah kategori ini memiliki produk?
        $hasProducts = $category->products()->exists();

        if ($hasProducts) {
            // --- SKENARIO 1: SOFT DELETE (INACTIVE) ---
            // Kategori masih dipakai oleh produk, jadi jangan dihapus.
            // Cukup set active = 0.

            $category->update(['active' => 0]);

            return redirect()->back()->with('success', 'Kategori di-nonaktifkan (Inactive) karena masih memiliki produk di dalamnya.');
        }

        // --- SKENARIO 2: HARD DELETE (PERMANEN) ---
        // Kategori kosong melompong. Aman hapus.
        $category->delete();

        return redirect()->back()->with('success', 'Kategori berhasil dihapus permanen!');
    }
}