<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use App\Models\Products;
use App\Http\Controllers\Auth\OtpController;
use Inertia\Inertia;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\CategoryController;
use App\Models\Categories; // Import Model Categories (Plural)
use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\PromoController;
use App\Http\Controllers\ProductPerformanceController;
use App\Http\Controllers\PublicProductController;
use App\Http\Controllers\OrderControllerAdmin;
use App\Http\Controllers\Api\ProductController as ApiProductController;
use App\Http\Controllers\PublicCategoryController;
use App\Http\Controllers\RefundController;
use App\Http\Controllers\RefundControllerAdmin;


/*
|--------------------------------------------------------------------------
| 0. ROUTE API (Tambahan untuk fetch React)
|--------------------------------------------------------------------------
*/
Route::prefix('api')->group(function () {
    // Cocok dengan fetch('/api/products?search=...') di Show.jsx
    Route::get('/products', [ApiProductController::class, 'index']);

    // Cocok dengan fetch('/api/products/${productId}') di Show.jsx
    Route::get('/products/{product_id}', [ApiProductController::class, 'show']);
});

/*
|--------------------------------------------------------------------------
| 1. AREA PUBLIK (Bebas Akses)
|--------------------------------------------------------------------------
*/
Route::get('/', function () {
    // IMPLEMENTASI STORED FUNCTION: fn_get_discounted_price
    $products = Products::with('primaryImage')
        ->select('*')
        ->selectRaw('fn_get_discounted_price(product_id) as final_price')
        ->where('active', true)
        ->withAvg('reviews', 'rating')
        ->withCount('reviews')
        ->withSum([
            'orderItems' => function ($q) {
                $q->whereHas('order', function ($o) {
                    $o->where('status', 'completed');
                });
            }
        ], 'quantity')
        ->get()
        ->map(function ($product) {
            $product->image_url = $product->primaryImage ? $product->primaryImage->full_url : null;
            $product->rating = round($product->reviews_avg_rating ?? 0, 1);
            $product->reviews_count = $product->reviews_count ?? 0;
            $product->sold_count = $product->order_items_sum_quantity ?? 0;
            return $product;
        });

    // DEBUGGING: Cek apakah final_price muncul
    // dd($products->toArray()); 

    // --- FETCH CATEGORIES ---
    $categories = Categories::all();

    return Inertia::render('Welcome', [
        'products' => $products,
        'categories' => $categories
    ]);
})->name('home');

Route::get('/categories', [PublicCategoryController::class, 'index'])->name('categories.index');

Route::get('/products', [PublicProductController::class, 'index'])->name('products.index');

Route::get('/products/{product_id}', [PublicProductController::class, 'show'])
    ->name('products.show');

Route::get('/verify-otp', [OtpController::class, 'show'])->name('otp.verify');
Route::post('/verify-otp', [OtpController::class, 'verify'])->name('otp.action');

/*
|--------------------------------------------------------------------------
| 2. AREA KHUSUS STAFF (Owner, Admin, Manager)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'hanya.staff'])->group(function () {

    Route::get('/dashboard', [AdminController::class, 'index'])->name('dashboard');

    // --- TAMBAHAN BARU: Route untuk Update Status Order ---
    Route::put('/admin/orders/{orderId}', [AdminController::class, 'updateOrderStatus'])->name('admin.orders.update');
    Route::resource('/admin/categories', CategoryController::class);
    Route::resource('/admin/products', ProductController::class);

    // --- TAMBAHAN BARU: STOCK MOVEMENT ---
    // 1. Untuk melihat halaman riwayat
    Route::get('/admin/stocks', [StockController::class, 'index'])->name('admin.stocks.index');

    // 2. Untuk menyimpan data stok baru (Masuk/Keluar)
    Route::post('/admin/stocks', [StockController::class, 'store'])->name('admin.stocks.store');

    // --- TAMBAHAN BARU: REPORTING ---
    Route::get('/admin/reports', [ReportController::class, 'index'])->name('admin.reports.index');
    Route::get('/admin/reports/print', [ReportController::class, 'print'])->name('admin.reports.print');

    // --- TAMBAHAN BARU: PRODUCT PERFORMANCE ---
    Route::get('/admin/product-performance', [ProductPerformanceController::class, 'index'])->name('admin.product-performance.index');

    // --- TAMBAHAN BARU: PROMO MANAGEMENT ---
    Route::resource('/admin/promos', PromoController::class);

    // [TAMBAHAN BARU] Route Patch untuk Update Status
    Route::patch('/admin/promos/{id}/status', [PromoController::class, 'updateStatus'])
        ->name('promos.updateStatus');

    // Manage Orders
    Route::get('/admin/orders', [OrderControllerAdmin::class, 'index'])->name('admin.orders.index');
    Route::post('/admin/orders/{order_id}/ship', [OrderControllerAdmin::class, 'shipOrder'])->name('admin.orders.ship');

    // Manage Refunds
    Route::get('/admin/refunds', [RefundControllerAdmin::class, 'index'])->name('admin.refunds.index');
    Route::post('/admin/refunds/{refund_id}/approve', [RefundControllerAdmin::class, 'approve'])->name('admin.refunds.approve');
    Route::post('/admin/refunds/{refund_id}/reject', [RefundControllerAdmin::class, 'reject'])->name('admin.refunds.reject');

    // --- TAMBAHAN BARU: DAFTAR USER ---
    Route::resource('/admin/users', \App\Http\Controllers\AdminUserController::class)->except(['create', 'edit', 'show']);

    // Manage Refunds
    Route::get('/admin/refunds', [RefundControllerAdmin::class, 'index'])->name('admin.refunds.index');
    Route::post('/admin/refunds/{refund_id}/approve', [RefundControllerAdmin::class, 'approve'])->name('admin.refunds.approve');
    Route::post('/admin/refunds/{refund_id}/reject', [RefundControllerAdmin::class, 'reject'])->name('admin.refunds.reject');
});


/*
|--------------------------------------------------------------------------
| 3. AREA UMUM MEMBER (Customer & Staff)
|--------------------------------------------------------------------------
*/
Route::middleware('auth')->group(function () {

    // Route Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/photo', [ProfileController::class, 'updateProfilePhoto'])->name('profile.photo');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Route Keranjang
    Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
    Route::post('/cart/add/{id}', [CartController::class, 'addToCart'])->name('cart.add');
    Route::post('/cart/update/{itemId}', [CartController::class, 'updateQuantity'])->name('cart.update');
    Route::delete('/cart/remove/{itemId}', [CartController::class, 'removeItem'])->name('cart.remove');
    Route::post('/cart/apply-promo', [CartController::class, 'applyPromo'])->name('cart.promo');

    // Route Checkout & Order
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::post('/checkout/apply-promo', [CheckoutController::class, 'applyPromoToSession'])->name('checkout.apply-promo');
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{orderId}/payment-success', [OrderController::class, 'paymentSuccess'])->name('orders.payment_success');
    Route::get('/orders/{orderId}', [OrderController::class, 'show'])->name('orders.show');
    Route::post('/orders/{orderId}/complete', [OrderController::class, 'markAsCompleted'])->name('orders.complete');
    Route::put('/profile/update-address', [ProfileController::class, 'updateAddress'])->name('profile.updateAddress');

    // Route Refund
    Route::post('/orders/{orderId}/refund', [RefundController::class, 'requestRefund'])->name('orders.refund');
    Route::get('/orders/{orderId}/refund-status', [RefundController::class, 'checkRefundStatus'])->name('orders.refund.status');

    // Route Review
    Route::post('/reviews', [App\Http\Controllers\ReviewController::class, 'store'])->name('reviews.store');
});



require __DIR__ . '/auth.php';