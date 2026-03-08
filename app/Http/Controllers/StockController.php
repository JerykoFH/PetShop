<?php

namespace App\Http\Controllers;

use App\Models\Stock_Movement;
use App\Models\Products;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * ## Definisi Kelas ##
 * Manajemen stok manual (Stock Opname/Adjustment).
 */
class StockController extends Controller
{
    /**
     * ## Definisi Method ##
     * index(): Menampilkan histori pergerakan stok.
     * - movements: Log perubahan stok (masuk/keluar).
     * - products: Data sisa stok produk saat ini.
     */
    public function index()
    {
        $movements = Stock_Movement::with(['product', 'user'])
            ->orderBy('movement_id', 'desc') // Change sort by ID as requested
            ->paginate(7);

        // [REFACTOR]: Menggunakan View Database 'view_current_stocks'
        // View ini sudah menggabungkan data produk dan stoknya.
        $products = \App\Models\ViewCurrentStock::select('product_id', 'product_name as name', 'stock_qty')->get();

        return Inertia::render('Admin/Stock/Index', [
            'movements' => $movements,
            'products' => $products
        ]);
    }

    /**
     * ## Definisi Method ##
     * store($request): Menambah/Mengurangi stok secara manual.
     * - request: Input produk, tipe (in/out), quantity, dan referensi catatan.
     * - Menggunakan Database Trigger: Variable MySQL @auth_user_id dan @stock_ref diset manual agar tercatat history-nya di level database.
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,product_id',
            'type' => 'required|in:in,out',
            'quantity' => 'required|integer|min:1',
            'reference' => 'nullable|string|max:255',
        ]);

        DB::beginTransaction();
        try {
            $product = Products::findOrFail($request->product_id);
            $qtyChange = $request->quantity;
            $user = Auth::user();

            // 1. SET SESSION VARIABLE MYSQL
            // Ini PENTING agar Trigger tahu siapa yang melakukan update dan note-nya apa
            DB::statement("SET @auth_user_id = ?", [$user->user_id]);
            DB::statement("SET @auth_user_name = ?", [$user->name]);
            DB::statement("SET @stock_ref = ?", [$request->reference ?? 'Manual Update']);

            // 2. Update Stok di Tabel Products
            // Trigger 'trg_log_stock_change' akan otomatis jalan setelah baris ini
            if ($request->type === 'out') {
                if ($product->stock_qty < $qtyChange) {
                    return redirect()->back()->with('error', 'Stok tidak cukup!');
                }
                $product->decrement('stock_qty', $qtyChange);
            } else {
                $product->increment('stock_qty', $qtyChange);
            }

            // TIDAK PERLU lagi insert ke Stock_Movement secara manual. Database yang kerjakan!

            DB::commit();
            return redirect()->back()->with('success', 'Stok berhasil diperbarui!');

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Error: ' . $e->getMessage());
        }
    }
}