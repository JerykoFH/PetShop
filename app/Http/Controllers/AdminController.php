<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Order;
use App\Models\Products;
use App\Models\Stock_Movement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderShipped;
/**
 * ## Definisi Kelas ##
 * Mengelola dashboard admin dan update status order.
 */
class AdminController extends Controller
{
    /**
     * 1. MENAMPILKAN DASHBOARD
     */
    /**
     * ## Definisi Method ##
     * index(): Menampilkan halaman dashboard utama admin.
     * - users: Daftar user terbaru (paginated).
     * - totalCustomers: Jumlah customer terdaftar.
     * - currentMonthRevenue: Pendapatan bersih bulan ini.
     * - summary: Ringkasan data (order pending, total produk, dll).
     * - pendingOrders: Daftar 5 order terbaru yang statusnya processing.
     * - bestSellers: 3 produk paling laris.
     * - lowStocks: Produk dengan stok menipis (<= 5).
     * - deliveryServices: Daftar layanan pengiriman aktif.
     */
    public function index()
    {
        // 1. Data User Baru
        $users = User::orderBy('created_at', 'desc')->paginate(5);
        $totalCustomers = User::where('role_id', 4)->count();

        // 2. Data Ringkasan
        // Revenue Bulan Ini (Periode Ini: Awal Bulan - Akhir Bulan)
        $currentMonthRevenue = \App\Models\ViewFinanceSummary::whereDate('order_date', '>=', Carbon::now()->startOfMonth())
            ->whereDate('order_date', '<=', Carbon::now()->endOfMonth())
            ->where('order_status', 'completed') // Hanya yang completed/paid
            ->sum('net_sales_amount');

        $summary = [
            'revenue' => $currentMonthRevenue, // Ini sekarang BULAN INI saja
            'total_revenue_all_time' => Order::where('status', 'completed')->sum('final_amount'), // Tambahan jika butuh total semua
            'pending' => Order::where('status', 'processing')->count(),
            'products' => Products::count(),
        ];

        // 3. Pesanan Pending
        $pendingOrders = Order::with(['items.product.images', 'user'])
            ->where('status', 'processing')
            ->orderBy('created_at', 'asc')
            ->take(5)
            ->get()
            ->map(function ($order) {
                return [
                    'order_id' => $order->order_id,
                    'invoice' => $order->invoice,
                    'customer_name' => $order->user ? $order->user->name : 'Guest',
                    'total_amount' => $order->total_amount,
                    'status' => $order->status,
                    'time_ago' => \Carbon\Carbon::parse($order->created_at)->diffForHumans(),
                    'items' => ($order->items ?? collect([]))->map(function ($item) {
                        return [
                            'name' => $item->product->name ?? 'Produk Dihapus',
                            'quantity' => $item->quantity,
                            'price' => $item->product->price ?? 0,
                            'image' => $item->product && $item->product->images->first()
                                ? asset('storage/' . $item->product->images->first()->image_url)
                                : null
                        ];
                    }),
                    'shipping_address' => $order->shipping_address ?? 'Alamat tidak tersedia',
                    'tracking_number' => $order->tracking_number // <--- Added for consistency
                ];
            });

        // 4. Produk Terlaris
        $bestSellers = DB::table('order_items')
            ->join('orders', 'orders.order_id', '=', 'order_items.order_id')
            ->join('products', 'products.product_id', '=', 'order_items.product_id')
            ->select('products.product_id', 'products.name', 'products.price', DB::raw('SUM(order_items.quantity) as total_sold'))
            ->where('orders.status', 'completed')  // Only count completed orders
            ->groupBy('products.product_id', 'products.name', 'products.price')
            ->orderByDesc('total_sold')
            ->limit(3)
            ->get();

        $topProducts = $bestSellers->map(function ($item) {
            // Fetch image manually for these 3 items (simple & fast)
            $imgUrl = DB::table('product_images')->where('product_id', $item->product_id)->value('image_url');

            return [
                'name' => $item->name,
                'sold' => (int) $item->total_sold,
                'revenue' => $item->price * $item->total_sold,
                'image' => $imgUrl ? asset('storage/' . $imgUrl) : null,
                'product_id' => $item->product_id,
            ];
        });

        // --- TAMBAHAN BARU: STOK MENIPIS (< 5) ---
        $lowStocks = Products::where('stock_qty', '<=', 5)
            ->orderBy('stock_qty', 'asc')
            ->take(5)
            ->get();
        // ------------------------------------------

        // 5. Get Active Delivery Services for Modal
        $deliveryServices = \App\Models\Delivery_Service::where('status', 'active')->get();

        return Inertia::render('Dashboard', [
            'totalUsers' => $totalCustomers,
            'users' => $users,
            'topProducts' => $topProducts,
            'pendingOrders' => $pendingOrders,
            'summary' => $summary,
            'lowStocks' => $lowStocks,
            'deliveryServices' => $deliveryServices // <--- Kirim data kurir untuk modal
        ]);
    }

    /**
     * 2. UPDATE STATUS ORDER (Tetap sama seperti sebelumnya)
     */
    /**
     * ## Definisi Method ##
     * updateOrderStatus($request, $orderId): Mengupdate status pesanan (misal: processing -> shipped).
     * - request: Data input dari form (status).
     * - orderId: ID pesanan yang akan diupdate.
     * - order: Object pesanan yang ditemukan di DB.
     */
    public function updateOrderStatus(Request $request, $orderId)
    {
        $request->validate([
            'status' => 'required|string'
        ]);

        DB::beginTransaction();
        try {
            // Gunakan where-firstOrFail untuk memastikan pencarian string ID akurat
            $order = Order::with(['items.product', 'user'])->where('order_id', $orderId)->firstOrFail();

            // LOGIK: Jika Status Berubah Menjadi 'shipped'
            if ($request->status === 'shipped' && $order->status !== 'shipped') {

                // Stock deduction now handled by OrderControllerAdmin->shipOrder()
                // This method is kept for backward compatibility but stock logic moved

                // KIRIM EMAIL KE CUSTOMER
                try {
                    if ($order->user && $order->user->email) {
                        Mail::to($order->user->email)->send(new OrderShipped($order));
                    }
                } catch (\Exception $mailError) {
                    \Illuminate\Support\Facades\Log::error('Email error: ' . $mailError->getMessage());
                }
            }

            // LOGIK: Jika Status Berubah Menjadi 'processing'
            if ($request->status === 'processing' && $order->status !== 'processing') {
                // KIRIM EMAIL processing
                try {
                    if ($order->user && $order->user->email) {
                        Mail::to($order->user->email)->send(new \App\Mail\OrderProcessing($order));
                    }
                } catch (\Exception $mailError) {
                    \Illuminate\Support\Facades\Log::error('Email processing error: ' . $mailError->getMessage());
                }
            }

            // Update Status di Database
            $order->status = $request->status;
            // Force fill updated_at just in case
            $order->updated_at = now();
            $order->save();

            DB::commit();
            return redirect()->back()->with('success', 'Status updated menjadi ' . $order->status . ' & Stok terpotong!');

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }
}