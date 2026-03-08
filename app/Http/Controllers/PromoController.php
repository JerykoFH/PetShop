<?php

namespace App\Http\Controllers;

use App\Models\Promos;
use App\Models\Promo_Rules;
use App\Models\Products;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

/**
 * ## Definisi Kelas ##
 * Mengelola Promo dan Diskon (Admin).
 */
class PromoController extends Controller
{
    /**
     * Menampilkan daftar promo
     */
    /**
     * ## Definisi Method ##
     * index(): Menampilkan daftar promo.
     * - promos: List promo aktif/inaktif.
     * - products: Referensi produk untuk dropdown pembuatan promo.
     */
    public function index()
    {
        $promos = Promos::with('rules')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        // Ambil list produk untuk dropdown (ID & Nama saja)
        $products = Products::select('product_id', 'name')->get();

        return Inertia::render('Admin/Promos/Index', [
            'promos' => $promos,
            'products' => $products
        ]);
    }

    /**
     * Membuat promo baru
     */
    /**
     * ## Definisi Method ##
     * store($request): Membuat promo baru.
     * - promo_code: Kode unik promo.
     * - discount_value: Nilai diskon (Flat).
     * - min_purchase: Syarat minimal pembelian.
     * - product_id: Target produk (bisa spesifik atau 'GLOBAL').
     */
    public function store(Request $request)
    {
        $request->validate([
            'promo_name' => 'required|string',
            'promo_code' => 'required|string|unique:promos,promo_id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'discount_value' => 'required|numeric|min:0',
            'min_purchase' => 'required|numeric|min:0',
            // product_id boleh string (ID produk) atau 'GLOBAL'
        ]);

        DB::beginTransaction();
        try {
            // 1. Simpan Promo Utama
            $promo = Promos::create([
                'promo_id' => strtoupper($request->promo_code),
                'user_id' => Auth::id() ?? 1,
                'promo_name' => $request->promo_name,
                'promo_type' => 'flat',
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'active' => 1, // Default aktif
            ]);

            // 2. Logika Pilih Produk (Global atau Spesifik)
            $targetProduct = ($request->product_id === 'GLOBAL') ? null : $request->product_id;

            // 3. Simpan Aturan Promo (Rules)
            Promo_Rules::create([
                'promo_id' => $promo->promo_id,
                'product_id' => $targetProduct,
                'min_purchase' => $request->min_purchase,
                'discount_value' => $request->discount_value
            ]);

            DB::commit();
            return redirect()->back()->with('success', 'Promo berhasil dibuat!');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error($e->getMessage());
            return redirect()->back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    /**
     * Mengupdate detail promo (Nama, Tanggal, Aturan)
     */
    /**
     * ## Definisi Method ##
     * update($request, $id): Edit promo yang sudah ada.
     */
    public function update(Request $request, $id)
    {
        $promo = Promos::with('rules')->findOrFail($id);

        DB::beginTransaction();
        try {
            // 1. Update Tabel Utama
            $promo->update([
                'promo_name' => $request->promo_name,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
            ]);

            // 2. Update Rules
            if ($promo->rules->isNotEmpty()) {
                $targetProduct = ($request->product_id === 'GLOBAL') ? null : $request->product_id;

                $promo->rules->first()->update([
                    'product_id' => $targetProduct,
                    'discount_value' => $request->discount_value,
                    'min_purchase' => $request->min_purchase
                ]);
            }

            DB::commit();
            return redirect()->back()->with('success', 'Promo berhasil diupdate!');

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Gagal update: ' . $e->getMessage());
        }
    }

    /**
     * Menghapus promo
     */
    public function destroy($id)
    {
        $promo = Promos::findOrFail($id);

        // Hapus rules dulu untuk menjaga integritas database
        Promo_Rules::where('promo_id', $id)->delete();
        $promo->delete();

        return redirect()->back()->with('success', 'Promo dihapus!');
    }

    // =========================================================================
    //  NEW: FUNGSI UPDATE STATUS MENGGUNAKAN STORED PROCEDURE
    // =========================================================================

    /**
     * Mengubah status Aktif/Nonaktif menggunakan Stored Procedure
     */
    /**
     * ## Definisi Method ##
     * updateStatus($request, $id): Mengubah status aktif promo menggunakan Stored Procedure `sp_set_promo_status`.
     * - active: Status 1 (aktif) atau 0 (mati).
     */
    public function updateStatus(Request $request, $id)
    {
        // Validasi input (hanya terima boolean 1 atau 0)
        $request->validate([
            'active' => 'required|boolean'
        ]);

        try {
            $managerId = Auth::id(); // Ambil ID Manager yang login
            $isActive = $request->active; // 1 (True) atau 0 (False)

            // PANGGIL STORED PROCEDURE DATABASE
            // Parameter: (promo_id, is_active, manager_id)
            DB::statement('CALL sp_set_promo_status(?, ?, ?)', [
                $id,
                $isActive,
                $managerId
            ]);

            return redirect()->back()->with('success', 'Status promo berhasil diperbarui via Stored Procedure!');

        } catch (\Exception $e) {
            Log::error('SP Error: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Gagal mengubah status: ' . $e->getMessage());
        }
    }
}