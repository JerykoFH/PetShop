<?php

namespace App\Http\Controllers;

use App\Models\Products;
use App\Models\Categories;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

/**
 * ## Definisi Kelas ##
 * Katalog Produk untuk Customer.
 */
class PublicProductController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan halaman belanja (Shop).
     * - products: Daftar produk dengan pagination.
     * - filters: Parameter aktif (search, category, sort).
     * - categories: List kategori untuk sidebar filter.
     * - Sorting Support: Harga (terendah/tertinggi), Terlaris (best_selling), Terbaru.
     */
    public function index(Request $request)
    {
        $query = Products::with(['primaryImage', 'categories'])
            ->select('products.*')
            ->selectRaw('fn_get_discounted_price(products.product_id) as final_price')
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->withSum([
                'orderItems' => function ($q) {
                    $q->whereHas('order', function ($o) {
                        $o->where('status', 'completed');
                    });
                }
            ], 'quantity')
            ->where('active', true);

        // 1. Filter: Search
        if ($request->has('search') && $request->search) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // 2. Filter: Category
        if ($request->has('category') && $request->category) {
            $query->whereHas('categories', function ($q) use ($request) {
                $q->where('categories.category_id', $request->category);
            });
        }

        // 3. Sort
        if ($request->has('sort')) {
            switch ($request->sort) {
                case 'price_low':
                case 'price_asc':
                    $query->orderBy('final_price', 'asc');
                    break;
                case 'price_high':
                case 'price_desc':
                    $query->orderBy('final_price', 'desc');
                    break;
                case 'best_selling':
                    // Count total sold items for each product
                    $query->withSum([
                        'orderItems' => function ($q) {
                            $q->whereHas('order', function ($o) {
                                $o->where('status', 'completed');
                            });
                        }
                    ], 'quantity')
                        ->orderBy('order_items_sum_quantity', 'desc');
                    break;
                case 'newest':
                default:
                    $query->orderBy('created_at', 'desc');
                    break;
            }
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // 4. Pagination (Limit 50 initially, infinite scroll logic handles next pages)
        $products = $query->paginate(50);

        // Append query parameters to pagination links
        $products->appends($request->all());

        // Format data
        $formattedProducts = $products->through(function ($product) {
            return [
                'id' => $product->product_id,
                'name' => $product->name,
                'price' => $product->price,
                'final_price' => $product->final_price,
                'image_url' => $product->primaryImage ? asset('storage/' . $product->primaryImage->image_url) : 'https://placehold.co/300',
                'category' => $product->categories->first()?->category_name ?? 'Umum',
                'has_discount' => $product->price > $product->final_price,
                'rating' => round($product->reviews_avg_rating ?? 0, 1),
                'reviews_count' => $product->reviews_count ?? 0,
                'sold_count' => $product->order_items_sum_quantity ?? 0,
                'stock_qty' => $product->stock_qty,
            ];
        });

        // 5. Fetch Categories for Filter
        $categories = Categories::select('category_id', 'category_name')->get();

        // If it's an AJAX request (Infinite Scroll or Filter change from client side potentially), we return JSON
        // However, Inertia handles this automatically if using standard Inertia visits.
        // For custom infinite scroll, we might want to return just JSON if requested.
        if ($request->wantsJson()) {
            return response()->json($formattedProducts);
        }

        return Inertia::render('Products/Index', [
            'initialProducts' => $formattedProducts,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category', 'sort'])
        ]);
    }

    /**
     * ## Definisi Method ##
     * show($product_id): Menampilkan detail produk.
     * - productData: Informasi lengkap produk (harga, stok, deskripsi).
     * - reviews: Komentar dan rating user lain.
     * - ratingSummary: Statistik pembagian bintang (5,4,3,2,1).
     */
    public function show($product_id)
    {
        // 1. Fetch product
        $product = Products::with(['primaryImage', 'categories'])
            ->select('*')
            ->selectRaw('fn_get_discounted_price(product_id) as final_price')
            ->where('product_id', $product_id)
            ->firstOrFail();

        // 2. Fetch Reviews
        $reviews = \App\Models\Review::where('product_id', $product_id)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($review) {
                return [
                    'id' => $review->review_id,
                    'user_name' => $review->user ? $review->user->name : 'Pengguna',
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'images' => $review->images ?? [],
                    'video' => $review->video ? asset('storage/' . $review->video) : null,
                    'created_at' => $review->created_at->translatedFormat('d F Y'),
                ];
            });

        // 3. Calc Summary
        $ratingSummary = [
            'average' => $reviews->avg('rating') ?? 0,
            'count' => $reviews->count(),
            'breakdown' => [
                5 => $reviews->where('rating', 5)->count(),
                4 => $reviews->where('rating', 4)->count(),
                3 => $reviews->where('rating', 3)->count(),
                2 => $reviews->where('rating', 2)->count(),
                1 => $reviews->where('rating', 1)->count(),
            ]
        ];

        // 4. Format Product Data
        $productData = [
            'id' => $product->product_id,
            'name' => $product->name,
            'price' => $product->price,
            'final_price' => $product->final_price,
            'description' => $product->description,
            'image_url' => $product->primaryImage ? asset('storage/' . $product->primaryImage->image_url) : 'https://placehold.co/300',
            'category' => $product->categories->first()?->name,
            'categories' => $product->categories->pluck('name'),
            'stock_qty' => $product->stock_qty,
            'active' => $product->active,
            'has_discount' => $product->price > $product->final_price
        ];

        return Inertia::render('Products/Show', [
            'product' => $productData,
            'reviews' => $reviews,
            'ratingSummary' => $ratingSummary,
        ]);
    }
}
