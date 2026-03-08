<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Products;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola pesanan dari sisi Admin.
 */
class OrderControllerAdmin extends Controller
{
    /**
     * Menampilkan daftar semua pesanan (Halaman Admin).
     */
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan daftar semua pesanan.
     * - orders: List order dengan paginasi dan filter status.
     * - pendingCount: Jumlah order yang butuh diproses (pending online).
     * - deliveryServices: Data jasa pengiriman untuk modal input resi.
     */
    public function index(Request $request)
    {
        // Mulai Query
        $query = Order::with(['user', 'refund', 'items.product.primaryImage'])->orderBy('created_at', 'desc');

        // Logic Filter: Kalau ada request 'status', kita filter
        if ($request->has('status') && $request->status != 'all') {
            $query->where('status', $request->status);
        }

        $orders = $query->paginate(10)->withQueryString();

        // [REFACTOR]: Menggunakan View 'view_pending_online_orders'
        $pendingOrdersCount = \App\Models\ViewPendingOnlineOrders::count();

        // Get Delivery Services for Modal
        $deliveryServices = \App\Models\Delivery_Service::where('status', 'active')->get();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'currentStatus' => $request->status ?? 'all',
            'pendingCount' => $pendingOrdersCount,
            'deliveryServices' => $deliveryServices // <--- Kirim data kurir
        ]);
    }

    /**
     * Memproses pengiriman (Input Resi).
     */
    /**
     * ## Definisi Method ##
     * shipOrder($request, $orderId): Admin menginput nomor resi untuk mengirim pesanan.
     * - request: Input no resi dan kurir.
     * - order: Object order.
     * - Shipment: Record pengiriman baru.
     */
    public function shipOrder(Request $request, $orderId)
    {
        $request->validate([
            'tracking_number' => 'required|string', // User requested lenient validation
            'service_id' => 'required|exists:delivery_services,service_id', // Select Courier
        ]);

        // Fetch order with items to process stock deduction
        $order = Order::with('items')->where('order_id', $orderId)->firstOrFail();

        // Deduct stock for each item when shipping (not at checkout)
        foreach ($order->items as $item) {
            Products::where('product_id', $item->product_id)
                ->decrement('stock_qty', $item->quantity);
        }

        // Create Shipment Record
        // Generate Shipment ID consistent with Order ID if possible, or UUID
        \App\Models\Shipment::create([
            'shipment_id' => str_replace('ORD-', 'SHIP-', $orderId) . '-' . rand(100, 999), // Safety for re-shipping or duplicates
            'order_id' => $orderId,
            'service_id' => $request->service_id,
            'tracking_number' => $request->tracking_number,
            'status' => 'in_transit',
            'shipping_cost' => 15000, // Default or calculated
            'pickup_time' => now(),
        ]);

        // Update order status and tracking
        $order->update([
            'status' => 'shipped',
            'tracking_number' => $request->tracking_number,
        ]);

        // KIRIM EMAIL: Order Shipped
        try {
            // Load user if not loaded
            if (!$order->relationLoaded('user'))
                $order->load('user');

            if ($order->user && $order->user->email) {
                \Illuminate\Support\Facades\Mail::to($order->user->email)->send(new \App\Mail\OrderShipped($order));
            }
        } catch (\Exception $e) {
            // Log error but don't fail the request
            \Illuminate\Support\Facades\Log::error('Failed to send OrderShipped email: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Resi berhasil diinput & Pengiriman dibuat!');
    }
}