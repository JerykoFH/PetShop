<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Products;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola persetujuan refund di sisi Admin.
 */
class RefundControllerAdmin extends Controller
{
    /**
     * Display all refund requests
     */
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan daftar pengajuan refund.
     * - refunds: List refund dengan filter status.
     */
    public function index(Request $request)
    {
        $query = Refund::with(['order.user', 'order.items', 'user', 'evidences'])
            ->orderBy('created_at', 'desc');

        // Filter by status if provided
        if ($request->has('status') && $request->status != 'all') {
            $query->where('status', $request->status);
        }

        $refunds = $query->paginate(10)->withQueryString();

        return Inertia::render('Admin/Refunds/Index', [
            'refunds' => $refunds,
            'currentStatus' => $request->status ?? 'all'
        ]);
    }

    /**
     * Approve a refund request
     */
    /**
     * ## Definisi Method ##
     * approve($refundId): Menyetujui refund.
     * - refund: Object refund.
     * - payment: Data pembayaran yang diupdate statusnya jadi 'refunded'.
     * - Efek: Stok dikembalikan ke produk dan status order menjadi refunded.
     */
    public function approve($refundId)
    {
        try {
            DB::beginTransaction();

            $refund = Refund::with(['order.items', 'order.payment'])
                ->where('refund_id', $refundId)
                ->firstOrFail();

            // Validate refund is pending
            if ($refund->status !== 'pending') {
                return redirect()->back()->withErrors([
                    'refund' => 'Refund ini sudah diproses sebelumnya.'
                ]);
            }

            $order = $refund->order;

            // Restore stock for each order item
            foreach ($order->items as $item) {
                $product = Products::where('product_id', $item->product_id)->first();
                if ($product) {
                    $product->stock_qty += $item->quantity;
                    $product->save();
                }
            }

            // Update payment status to refunded
            $payment = Payment::where('order_id', $order->order_id)->first();
            if ($payment) {
                $payment->payment_status = 'refunded';
                $payment->save();
            }

            // Update order status to refunded
            $order->status = 'refunded';
            $order->save();

            // Update refund status to approved
            $refund->status = 'approved';
            $refund->save();

            DB::commit();

            return redirect()->back()->with('success', 'Refund berhasil disetujui. Stock dan pembayaran telah diperbaharui.');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors([
                'refund' => 'Terjadi kesalahan saat memproses refund: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Reject a refund request
     */
    /**
     * ## Definisi Method ##
     * reject($request, $refundId): Menolak refund.
     * - rejection_reason: Alasan penolakan dari admin.
     */
    public function reject(Request $request, $refundId)
    {
        $request->validate([
            'rejection_reason' => 'required|string|min:10|max:500'
        ]);

        $refund = Refund::where('refund_id', $refundId)->firstOrFail();

        // Validate refund is pending
        if ($refund->status !== 'pending') {
            return redirect()->back()->withErrors([
                'refund' => 'Refund ini sudah diproses sebelumnya.'
            ]);
        }

        // Update refund status to rejected
        $refund->status = 'rejected';
        $refund->rejection_reason = $request->rejection_reason;
        $refund->save();

        return redirect()->back()->with('success', 'Refund berhasil ditolak.');
    }
}
