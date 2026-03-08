<?php

namespace App\Http\Controllers;

use App\Models\Products;
use App\Models\Categories;
use App\Models\Product_Images;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

/**
 * ## Definisi Kelas ##
 * Mengelola Produk (CRUD) dari sisi Admin.
 */
class ProductController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan tabel manajemen produk.
     * - products: Data produk dengan search & pagination.
     * - categories: Opsi kategori untuk form tambah/edit.
     */
    public function index(Request $request)
    {
        // Ambil query pencarian dari frontend
        $search = $request->input('search');

        // Load produk + kategori + gambar (urutkan primary dulu)
        $products = Products::with([
            'categories',
            'images' => function ($query) {
                $query->orderBy('is_primary', 'desc');
            }
        ])
            ->when($search, function ($query, $search) {
                // Logic Pencarian (Nama atau SKU)
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('stock_keeping_unit', 'like', "%{$search}%");
            })
            ->orderBy('created_at', 'desc')
            ->paginate(5) // Pagination 5 per halaman
            ->withQueryString(); // Agar search tidak hilang saat ganti halaman

        // Ambil semua kategori untuk dropdown
        $categories = \App\Models\Categories::all();

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * ## Definisi Method ##
     * store($request): Menambah produk baru.
     * - request: Input nama, harga, stok, gambar.
     * - newId: ID Produk (PRD-XXX).
     * - sku: SKU otomatis (SKU-NAMA).
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'category_id' => 'required',
            'image' => 'nullable|image|max:2048',
            'image2' => 'nullable|image|max:2048',
            'image3' => 'nullable|image|max:2048',

        ]);

        // 1. Generate ID (PRD-XXX)
        $lastProd = Products::where('product_id', 'LIKE', 'PRD-%')->orderBy('product_id', 'desc')->first();
        $nextNum = $lastProd ? intval(substr($lastProd->product_id, 4)) + 1 : 1;
        $newId = 'PRD-' . str_pad($nextNum, 3, '0', STR_PAD_LEFT);

        // 2. Generate SKU (SKU-NAMA-PRODUK)
        $sku = 'SKU-' . strtoupper(Str::slug($request->name));

        // 3. Simpan Produk
        $product = Products::create([
            'product_id' => $newId,
            'stock_keeping_unit' => $sku,
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'stock_qty' => $request->stock, // Input form 'stock' masuk ke 'stock_qty'
            'active' => true
        ]);

        // 4. Simpan Gambar ke product_images
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');

            Product_Images::create([
                'product_id' => $newId,
                'image_url' => $path, // Masuk ke image_url
                'is_primary' => 1 // Set jadi gambar utama
            ]);
        }
        // === GAMBAR KE-2 (Gallery) ===
        if ($request->hasFile('image2')) {
            $path2 = $request->file('image2')->store('products', 'public');

            Product_Images::create([
                'product_id' => $newId,
                'image_url' => $path2,
                'is_primary' => 0
            ]);
        }

        // === GAMBAR KE-3 (Gallery) ===
        if ($request->hasFile('image3')) {
            $path3 = $request->file('image3')->store('products', 'public');

            Product_Images::create([
                'product_id' => $newId,
                'image_url' => $path3,
                'is_primary' => 0
            ]);
        }


        // 5. Hubungkan Kategori
        $product->categories()->attach($request->category_id);

        return redirect()->back()->with('success', 'Produk berhasil ditambahkan!');
    }

    /**
     * ## Definisi Method ##
     * update($request, $id): Mengupdate data produk.
     * - request: Data input update.
     */
    public function update(Request $request, $id)
    {
        // Tips: Sebaiknya tambahkan validasi untuk 'active' jika belum ada di Request rules
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'category_id' => 'required',
            'image' => 'nullable|image|max:2048',
            'active' => 'boolean',
        ]);

        $product = Products::findOrFail($id);

        $product->update([
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'stock_qty' => $request->stock,
            'active' => $request->active, // [UPDATE]: Menyimpan status aktif/non-aktif
        ]);

        // Update Gambar
        if ($request->hasFile('image')) {
            // Hapus gambar lama yang primary
            $oldImage = Product_Images::where('product_id', $id)->where('is_primary', 1)->first();
            if ($oldImage) {
                // Hapus file fisik
                $pathRaw = ltrim(str_replace('/storage/', '', $oldImage->image_url), '/');
                if (Storage::disk('public')->exists($pathRaw)) {
                    Storage::disk('public')->delete($pathRaw);
                }
                // Hapus record DB
                $oldImage->delete();
            }

            // Upload baru
            $path = $request->file('image')->store('products', 'public');

            Product_Images::create([
                'product_id' => $id,
                'image_url' => $path,
                'is_primary' => 1
            ]);
        }

        if ($request->category_id) {
            $product->categories()->sync([$request->category_id]);
        }

        return redirect()->back()->with('success', 'Produk berhasil diupdate!');
    }

    /**
     * ## Definisi Method ##
     * destroy($id): Menghapus produk.
     * - hasSalesHistory: Cek apakah produk pernah terjual (jika ya, soft delete/inactive).
     */
    public function destroy($id)
    {
        $product = Products::findOrFail($id);

        // [LOGIC BARU]: Cek apakah produk ada di tabel 'order_items'
        // Menggunakan relasi 'orderItems' yang sudah kamu buat di model Products
        $hasSalesHistory = $product->orderItems()->exists();

        if ($hasSalesHistory) {
            // --- SKENARIO 1: SOFT DELETE (INACTIVE) ---
            // Produk sudah pernah terjual (ada di order_items), jadi JANGAN dihapus.
            // Cukup set active = 0 (false).

            $product->update(['active' => 0]);

            return redirect()->back()->with('success', 'Produk di-nonaktifkan (Inactive) karena memiliki riwayat penjualan.');
        }

        // --- SKENARIO 2: HARD DELETE (PERMANEN) ---
        // Produk belum pernah terjual sama sekali. Aman untuk dihapus total.

        // 1. Hapus file gambar fisik di folder storage
        // Kita panggil relasi images() yang ada di model Products kamu
        foreach ($product->images as $img) {
            // Asumsi path di DB: "storage/products/foto.jpg" -> perlu dibersihkan jadi "products/foto.jpg"
            $pathRaw = str_replace('/storage/', '', $img->image_url);

            if (Storage::disk('public')->exists($pathRaw)) {
                Storage::disk('public')->delete($pathRaw);
            }
        }

        // 2. Hapus record gambar di database (table product_images)
        $product->images()->delete();

        // 3. Lepaskan relasi kategori (table product_categories)
        $product->categories()->detach();

        // 4. Hapus Produk dari tabel products
        $product->delete();

        return redirect()->back()->with('success', 'Produk berhasil dihapus permanen beserta gambarnya!');
    }


}