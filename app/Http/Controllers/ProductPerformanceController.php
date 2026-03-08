<?php

namespace App\Http\Controllers;

use App\Models\Products;
use App\Models\Order_Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Memantau performa penjualan produk (Analitik).
 */
class ProductPerformanceController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan statistik penjualan produk.
     * - search: Filter pencarian nama produk.
     * - startDate, endDate: Filter rentang tanggal order.
     * - categoryId: Filter kategori produk.
     * - products: Data produk beserta total terjual dan revenue.
     * - topSelling: 5 produk dengan performa terbaik.
     */
    public function index(Request $request)
    {
        $search = $request->input('search', '');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $categoryId = $request->input('category_id');

        // If date filter is present, we need to use custom query (not view)
        // because view doesn't filter by order date
        $useDateFilter = !empty($startDate) || !empty($endDate);

        // Use Stored Procedure for consistent logic
        // Params: p_start_date, p_end_date, p_category_id, p_search
        $results = DB::select('CALL sp_get_product_performance(?, ?, ?, ?)', [
            $startDate ?: null,
            $endDate ?: null,
            $categoryId ?: null,
            $search
        ]);

        // Convert stdClass result to Collection & Format Image URL
        $products = collect($results)->map(function ($row) {
            // Kita perlu ambil image manual atau join di SP. 
            // Untuk simplifikasi SP, kita bisa load image relationship terpisah 
            // ATAU cukup asumsi frontend handle placeholder jika null.
            // Tapi karena di frontend pakai `primaryImage`, kita coba hydrate model atau manual fetch.
            
            // Opsi Performant: Ambil image URL di SP (perlu join table images).
            // Opsi Cepat (Hybrid): Fetch image terpisah via Eloquent ORM whereIn ID.
            
            // Mari kita hydrate manual image url-nya agar frontend tidak break.
            // Note: SP tadi belum return image_url.
            // Kita revisi SP sedikit nanti atau fetch image di sini.
            // Untuk efisiensi, mari kita fetch image mapping di sini via Eloquent whereIn.
            return $row;
        });

        // 2. Fetch Images separately to avoid complicating SP with eager loading logic
        $productIds = $products->pluck('product_id')->toArray();
        $images = \App\Models\Product_Images::whereIn('product_id', $productIds)
            ->where('is_primary', 1)
            ->pluck('image_url', 'product_id');

        $products = $products->map(function ($row) use ($images) {
            $imgUrl = $images[$row->product_id] ?? null;
            
            // Mock object structure expected by Frontend (product.primaryImage.image_url)
            // Frontend access: product.image_url (per map logic sebelumnya)
            $row->image_url = $imgUrl 
                ? asset('storage/' . $imgUrl) 
                : 'https://placehold.co/200?text=Produk';
            
            // Cast types confirm
            $row->price = (float) $row->price;
            $row->total_sold = (int) $row->total_sold;
            $row->total_revenue = (float) $row->total_revenue;
            
            return $row;
        });



        // Get categories for dropdown
        $categories = \App\Models\Categories::where('active', 1)
            ->select('category_id', 'category_name')
            ->orderBy('category_name')
            ->get();

        // [REFACTOR]: Menggunakan View 'view_top_selling_products'
        // Untuk menampilkan 5 produk terlaris secara ringkas (widget/summary)
        $topSelling = \App\Models\ViewTopSellingProduct::limit(5)->get();

        return Inertia::render('Admin/ProductPerformance/Index', [
            'products' => $products,
            'topSelling' => $topSelling, // Kirim data view
            'search' => $search,
            'categories' => $categories,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'category_id' => $categoryId
            ]
        ]);
    }


}
