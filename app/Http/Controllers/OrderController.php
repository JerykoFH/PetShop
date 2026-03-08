<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;  // Added
use Illuminate\Support\Facades\Log; // Added
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola pesanan dari sisi Customer.
 */
class OrderController extends Controller
{
    /**
     * ## Definisi Method ##
     * index(): Menampilkan riwayat pesanan user.
     * - orders: Daftar pesanan user beserta item dan status refund.
     * - userReviews: Data review user (untuk cek apakah product sudah direview).
     */
    public function index()
    {
        $userId = Auth::id();

        $userReviews = \App\Models\Review::where('user_id', $userId)
            ->select('order_id', 'product_id')
            ->get()
            ->groupBy('order_id');

        $orders = Order::where('user_id', Auth::id())
            ->with(['items.product.primaryImage', 'refund'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($order) use ($userReviews) {
                // Get reviews for this specific order
                $reviewsForOrder = $userReviews->get($order->order_id, collect());

                return [
                    'order_id' => $order->order_id,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                    'final_amount' => $order->final_amount,
                    'payment_url' => $order->payment_url, // Added for retry payment
                    'refund' => $order->refund ? [
                        'refund_id' => $order->refund->refund_id,
                        'status' => $order->refund->status,
                        'reason_refund' => $order->refund->reason_refund,
                        'rejection_reason' => $order->refund->rejection_reason,
                        'created_at' => $order->refund->created_at,
                    ] : null,
                    'items' => $order->items->map(function ($item) use ($reviewsForOrder) {
                        $imagePath = $item->product?->primaryImage
                            ? asset('storage/' . $item->product->primaryImage->image_url)
                            : 'https://placehold.co/150?text=No+Image';

                        $isReviewed = $reviewsForOrder->contains('product_id', $item->product_id);

                        return [
                            'id' => $item->order_item_id,
                            'product_id' => $item->product_id,
                            'is_reviewed' => $isReviewed,
                            'name' => $item->product?->name ?? 'Produk dihapus',
                            'quantity' => $item->quantity,
                            'price' => (int) $item->price_each,
                            'image' => $imagePath,
                        ];
                    }),
                ];
            });

        return Inertia::render('Orders/Index', [
            'orders' => $orders
        ]);
    }

    /**
     * ## Definisi Method ##
     * markAsCompleted($request, $orderId): User mengkonfirmasi pesanan diterima.
     * - order: Object order yang diupdate statusnya jadi 'completed'.
     */
    public function markAsCompleted(Request $request, $orderId)
    {
        // Pastikan order milik user yang sedang login
        $order = Order::where('order_id', $orderId)
            ->where('user_id', Auth::id())
            ->firstOrFail();

        if ($order->status === 'shipped') {
            $order->status = 'completed';
            $order->updated_at = now();
            $order->save();
        }

        return redirect()->back()->with('success', 'Pesanan telah diterima. Terima kasih!');
    }

    // Callback for Xendit Redirect (Success)
    /**
     * ## Definisi Method ##
     * paymentSuccess($orderId): Callback halaman sukses pembayaran Xendit.
     * - invoice: Data invoice dari Xendit (dicek via API).
     */
    public function paymentSuccess($orderId)
    {
        // 1. Validate Order Existence
        $order = Order::where('order_id', $orderId)->where('user_id', Auth::id())->firstOrFail();

        // 2. Jika sudah bukan pending (sudah diproses webhook), langsung redirect
        if ($order->status !== 'pending') {
            return redirect()->route('orders.index')->with('success', 'Pembayaran berhasil dikonfirmasi!');
        }

        // 3. Cek Status Invoice ke Xendit (Double Check)
        try {
            \Xendit\Configuration::setXenditKey(config('xendit.secret_key'));
            $apiInstance = new \Xendit\Invoice\InvoiceApi();

            // Get Invoice by External ID (Order ID)
            // Note: getInvoices returns an array of invoices.
            $invoices = $apiInstance->getInvoices(null, $orderId);

            if (count($invoices) > 0) {
                // Ambil invoice terbaru yg cocok
                $invoice = $invoices[0];

                if ($invoice['status'] == 'PAID' || $invoice['status'] == 'SETTLED') {
                    // Start Transaction
                    \Illuminate\Support\Facades\DB::transaction(function () use ($order, $invoice) {
                        // Update Order
                        $order->update(['status' => 'processing']);

                        // Create Payment Record
                        \App\Models\Payment::updateOrCreate(
                            ['order_id' => $order->order_id],
                            [
                                'payment_id' => $invoice['id'],
                                'amount' => $invoice['amount'],
                                'method' => $invoice['payment_method'] ?? 'Xendit',
                                'payment_status' => 'paid',
                                'paid_at' => \Carbon\Carbon::parse($invoice['paid_at'] ?? now()),
                                'transaction_ref' => $invoice['payment_id'] ?? null
                            ]
                        );
                    });

                    return redirect()->route('orders.index')->with('success', 'Pembayaran berhasil! Pesanan sedang diproses.');
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Xendit Check Error: ' . $e->getMessage());
            // Fallback: Jika error cek API tapi sudah redirect success, 
            // kita bisa anggap success ATAU minta user cek status nanti.
            // Untuk flow "Pura-pura sukses" yang diminta user, kita bisa lenient di sini:
            // TAPI, best practice keamanan: Jangan anggap sukses kalau API error/blm paid.
            // User request: "Pas dari xendit berhasil, ubah jadi sedang dikemas".
            // So if Xendit says PAID, we good. If Xendit not PAID yet (delayed), handle gracefully.
        }

        // Jika sampai sini, berarti belum PAID atau Error.
        // Tapi karena ini Redirection "Success URL" dari Xendit, biasanya kemungkinannya besar PAID.
        // KECUALI user iseng hit URL ini manual.

        // Untuk DEMO/DEV request user ("pura pura aja"), kita bisa force success jika di environment lokal/debug?
        // Tapi kita coba strict dulu. Kalau user bayar di Simulation Mode Xendit, status di API pasti PAID.

        return redirect()->route('orders.index')->with('info', 'Menunggu konfirmasi pembayaran dari payment gateway...');
    }

    /**
     * ## Definisi Method ##
     * show($orderId): Menampilkan detail satu pesanan.
     * - orderData: Object detail order lengkap (tracking, shipping, items).
     * - trackingHistory: Riwayat perubahan status pesanan.
     */
    public function show($orderId)
    {
        $order = Order::where('order_id', $orderId)
            ->where('user_id', Auth::id())
            ->with(['items.product.primaryImage'])
            ->firstOrFail();

        // Format data for simpler frontend usage
        $orderData = [
            'order_id' => $order->order_id,
            'status' => $order->status,
            'created_at' => $order->created_at->translatedFormat('d F Y H:i'),
            'total_amount' => $order->total_amount,
            'final_amount' => $order->final_amount,
            'shipping_cost' => $order->shipping_cost,
            'shipping_address' => $order->shipping_address,
            'payment_url' => $order->payment_url, // Ganti snap_token jadi payment_url
            'items' => $order->items->map(function ($item) {
                return [
                    'id' => $item->order_item_id,
                    'name' => $item->product?->name ?? 'Produk dihapus',
                    'price' => (int) $item->price_each,
                    'quantity' => $item->quantity,
                    'subtotal' => (int) $item->subtotal,
                    'image' => $item->product?->primaryImage
                        ? asset('storage/' . $item->product->primaryImage->image_url)
                        : 'https://placehold.co/150?text=No+Image',
                ];
            }),
            // [REFACTOR]: Menggunakan View 'view_track_order_status' untuk history status
            'trackingHistory' => \App\Models\ViewTrackOrderStatus::where('order_id', $orderId)
                ->orderBy('changed_at', 'desc')
                ->get()
                ->map(function ($history) {
                    return [
                        'status' => $history->new_status,
                        'changed_at' => \Carbon\Carbon::parse($history->changed_at)->translatedFormat('d M Y H:i'),
                        'description' => $history->new_status === 'created' ? 'Pesanan dibuat' : 'Status berubah menjadi ' . $history->new_status
                    ];
                })
        ];

        return Inertia::render('Orders/Show', [
            'order' => $orderData
        ]);
    }
}