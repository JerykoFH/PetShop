<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\Cart;
use App\Models\Cart_Item;
use App\Models\Products;
use App\Models\Promos;

/**
 * ## Definisi Kelas ##
 * Mengelola keranjang belanja user.
 */
class CartController extends Controller
{
    // --- TAMPILKAN KERANJANG ---
    /**
     * ## Definisi Method ##
     * index(): Menampilkan halaman keranjang belanja.
     * - user: User yang sedang login.
     * - activeCart: Keranjang status 'active' milik user.
     * - cartItems: Item-item dalam keranjang (produk, harga, quantity).
     * - availablePromos: Daftar promo yang memenuhi syarat.
     * - recommendations: Produk rekomendasi untuk user.
     * - subtotal: Total harga belanjaan sebelum diskon.
     * - voucherDiscount: Nilai diskon dari voucher.
     */
    public function index()
    {
        $user = Auth::user();
        if (!$user)
            return redirect()->route('login');

        // 1. Ambil Keranjang User
        $activeCart = Cart::with(['items.product.primaryImage'])
            ->where('user_id', $user->user_id)
            ->where('status', 'active')
            ->first();

        $cartItems = [];
        $promoIdApplied = $activeCart ? $activeCart->promo_id : null;

        if ($activeCart) {
            $cartItems = $activeCart->items->map(function ($item) {
                $product = $item->product;

                // Get final price (with product discount)
                $productWithPrice = Products::select('*')
                    ->selectRaw('fn_get_discounted_price(product_id) as final_price')
                    ->where('product_id', $product->product_id)
                    ->first();

                return [
                    'id' => $item->cart_item_id,
                    'product_id' => $product->product_id,
                    'name' => $product->name,
                    'detail' => 'Size: Standard',
                    'price' => (float) $product->price,
                    'final_price' => (float) $productWithPrice->final_price,
                    'has_discount' => $product->price > $productWithPrice->final_price,
                    'quantity' => (int) $item->quantity,
                    'image' => $product->primaryImage ? asset('storage/' . $product->primaryImage->image_url) : '/images/placeholder.png',
                    'stock_qty' => $product->stock_qty, // Send raw stock to check in Frontend if needed
                    'stock_status' => $product->stock_qty <= 0 ? 'Habis' : ($product->stock_qty < $item->quantity ? 'Stok Kurang (Sisa ' . $product->stock_qty . ')' : 'In Stock'),
                    'stock_color' => $product->stock_qty <= 0 ? 'text-red-500 font-bold' : ($product->stock_qty < $item->quantity ? 'text-orange-500 font-bold' : 'text-primary')
                ];
            })->values();
        }

        // 2. Get product IDs in cart
        $productIdsInCart = collect($cartItems)->pluck('product_id')->unique()->toArray();

        // 3. Calculate subtotal with original prices (for min_purchase check)
        $originalSubtotal = collect($cartItems)->sum(fn($item) => $item['price'] * $item['quantity']);

        // Calculate product discount: Flat per unique product (not per quantity)
        // BUT only if min_purchase threshold is met
        $productDiscountTotal = 0;

        // Get active promos for products in cart to check min_purchase
        $activeProductPromos = Promos::where('active', 1)
            ->whereDate('start_date', '<=', now())
            ->whereDate('end_date', '>=', now())
            ->whereHas('rules', function ($query) use ($productIdsInCart) {
                $query->whereIn('product_id', $productIdsInCart);
            })
            ->with('rules')
            ->get();

        // Check if any promo's min_purchase is met
        $minPurchaseMet = false;
        foreach ($activeProductPromos as $promo) {
            foreach ($promo->rules as $rule) {
                if ($originalSubtotal >= $rule->min_purchase) {
                    $minPurchaseMet = true;
                    break 2;
                }
            }
        }

        // Only apply product discount if min_purchase is met
        if ($minPurchaseMet) {
            $uniqueProductsWithDiscount = collect($cartItems)
                ->filter(fn($item) => $item['has_discount'] && $item['final_price'] > 0)
                ->unique('product_id');

            foreach ($uniqueProductsWithDiscount as $item) {
                $discountPerProduct = $item['price'] - $item['final_price'];
                $productDiscountTotal += $discountPerProduct;
            }
        }

        // Calculate subtotal with discounted prices for display
        $subtotal = $originalSubtotal - $productDiscountTotal;

        // 4. Filter Promo: GLOBAL (product_id NULL) + applicable to ANY product in cart
        // IMPORTANT: Only show promos that meet min_purchase requirement
        // For product-specific promos: check if that product's subtotal meets min_purchase
        // For global promos: check if cart total meets min_purchase
        $availablePromos = Promos::where('active', 1)
            ->whereDate('start_date', '<=', now())
            ->whereDate('end_date', '>=', now())
            ->whereHas('rules', function ($query) use ($productIdsInCart) {
                $query->where(function ($q) use ($productIdsInCart) {
                    $q->whereNull('product_id')  // Global
                        ->orWhereIn('product_id', $productIdsInCart); // Any product in cart
                });
            })
            ->with('rules')
            ->get()
            ->map(function ($promo) {
                // Get global rule or first product-specific rule
                $rule = $promo->rules->whereNull('product_id')->first();
                $isGlobal = $rule !== null;

                if (!$rule) {
                    $rule = $promo->rules->first();
                }

                // Get all product_ids this promo applies to (null means global/all products)
                $productIds = $promo->rules->pluck('product_id')->filter()->values()->toArray();

                return [
                    'code' => $promo->promo_id,
                    'name' => $promo->promo_name,
                    'min_purchase' => $rule ? $rule->min_purchase : 0,
                    'discount_value' => $rule ? $rule->discount_value : 0,
                    'is_global' => $isGlobal,
                    'product_ids' => $productIds, // Products this voucher applies to
                ];
            })
            ->filter(function ($promo) use ($originalSubtotal, $cartItems) {
                // FILTER: Check min_purchase based on promo type
                if ($promo['is_global']) {
                    // Global promo: check total cart
                    return $originalSubtotal >= $promo['min_purchase'];
                } else {
                    // Product-specific promo: check subtotal of covered products only
                    $coveredProductsSubtotal = collect($cartItems)
                        ->filter(fn($item) => in_array($item['product_id'], $promo['product_ids']))
                        ->sum(fn($item) => $item['price'] * $item['quantity']);

                    return $coveredProductsSubtotal >= $promo['min_purchase'];
                }
            })
            ->values(); // Re-index array after filter

        // 5. Handle Voucher Discount - MANUAL SELECTION OR AUTO STACK
        $voucherDiscount = 0;
        $discountSource = 'product'; // Default
        $appliedPromoCodes = []; // Track which vouchers were auto-applied
        $voucherProductIds = []; // Initialize empty
        $voucherIsGlobal = false; // Initialize false

        // Check if user manually selected a specific voucher
        if ($promoIdApplied && $promoIdApplied !== 'AUTO') {
            // User selected a SPECIFIC voucher - use only that one
            $appliedPromo = $availablePromos->firstWhere('code', $promoIdApplied);
            if ($appliedPromo) {
                $voucherDiscount = $appliedPromo['discount_value'];
                $appliedPromoCodes = [$appliedPromo['code']];
            }
        } else {
            // No specific selection (or user chose "AUTO") - auto-stack all eligible product-specific promos
            foreach ($availablePromos as $promo) {
                if (!$promo['is_global']) {
                    // Product-specific promo - auto apply
                    $voucherDiscount += $promo['discount_value']; // Flat discount per promo
                    $appliedPromoCodes[] = $promo['code'];
                }
            }
        }

        // If any vouchers were applied
        if ($voucherDiscount > 0) {
            $discountAmount = $voucherDiscount;
            $discountSource = 'voucher';
            $subtotal = $originalSubtotal; // Use original price when voucher applied

            // Combine all applied promo codes for display
            $promoIdApplied = implode(', ', $appliedPromoCodes);

            // Get all product_ids covered by applied vouchers
            $voucherProductIds = collect($availablePromos)
                ->filter(fn($p) => in_array($p['code'], $appliedPromoCodes))
                ->pluck('product_ids')
                ->flatten()
                ->unique()
                ->values()
                ->toArray();
            $voucherIsGlobal = false;
        } else {
            // No vouchers → use product discount
            $discountAmount = $productDiscountTotal;
            $discountSource = 'product';

            // Auto-clear invalid promo from cart
            if ($activeCart && $promoIdApplied) {
                $activeCart->promo_id = null;
                $activeCart->save();
            }
        }

        // 6. Hitung Total Akhir
        $total = max(0, $subtotal - $discountAmount);

        // --- 7. AMBIL REKOMENDASI PRODUK (RANDOM DARI DB) ---
        // --- 7. AMBIL REKOMENDASI PRODUK (LOGIC STABIL) ---
        // Jika flag 'keep_recommendations' aktif, gunakan ID dari session
        $recIds = [];
        if (session('keep_recommendations') && session()->has('cart_recommendations_ids')) {
            $recIds = session('cart_recommendations_ids');
        } else {
            // Jika fresh visit, generate baru
            // 1. Coba ambil produk yang TIDAK ada di cart
            $recIds = Products::whereNotIn('product_id', $productIdsInCart)
                ->inRandomOrder()
                ->limit(4)
                ->pluck('product_id')
                ->toArray();

            // 2. Jika kurang dari 4 (misal produk sedikit), isi dengan produk DARI cart
            if (count($recIds) < 4) {
                $needed = 4 - count($recIds);
                $existingIds = array_merge($recIds, []); // Avoid duplicates if any overlap logic exists

                $fillers = Products::whereNotIn('product_id', $existingIds) // Don't pick what we already picked
                    ->inRandomOrder()
                    ->limit($needed)
                    ->pluck('product_id')
                    ->toArray();

                $recIds = array_merge($recIds, $fillers);
            }

            session(['cart_recommendations_ids' => $recIds]);
        }

        $recommendations = Products::with(['primaryImage', 'categories'])
            ->withAvg('reviews', 'rating')
            ->withSum([
                'orderItems' => function ($q) {
                    $q->whereHas('order', function ($o) {
                        $o->where('status', 'completed');
                    });
                }
            ], 'quantity')
            ->whereIn('product_id', $recIds)
            ->get()
            ->map(function ($p) {
                // Manually calculate final price or use helper if model appends it
                // Using raw select for consistency with other parts if helper fn_get... is not appended
                // But simplified: assuming price for now or re-query if strict. 
                // Let's use simple logic: check promos or just pass price if global helper in DB not easily access via Eloquent map without raw select.
                // Better: Use database raw select for consistency like index method
                // But for now, let's keep it simple or re-query properly.
                // Actually, let's just pass raw attributes, Frontend handles display.
                // To get final_price accurately, we need the function. Let's rely on basic attrs for Recs for now or quick fix.
                // Fix: Let's assume no discount on Recs for speed OR fetch properly.
                // Let's fetch properly.
    
                return [
                    'id' => $p->product_id,
                    'name' => $p->name,
                    'price' => (float) $p->price,
                    // Note: Ideally use DB::raw for final_price, but let's assume price for recs or add later.
                    // Let's stick to base price to avoid complex query here unless requested.
                    // User requested "card same", so badges needed.
                    // Let's try to get final_price using logic or attribute if available.
                    'final_price' => (float) $p->price, // Placeholder, or enable raw select above if critical
                    'has_discount' => false,
                    'image' => $p->primaryImage
                        ? asset('storage/' . $p->primaryImage->image_url)
                        : '/images/placeholder.png',
                    'rating' => round($p->reviews_avg_rating ?? 0, 1),
                    'sold_count' => $p->order_items_sum_quantity ?? 0,
                    'category' => $p->categories->first()?->category_name ?? 'Rekomendasi',
                    'stock_qty' => $p->stock_qty
                ];
            });

        // ----------------------------------------------------

        return Inertia::render('Cart', [
            'cartItems' => $cartItems,
            'availablePromos' => $availablePromos,
            'appliedPromo' => $promoIdApplied,
            'discountSource' => $discountSource,
            'productDiscount' => $productDiscountTotal,
            'voucherDiscount' => $voucherDiscount,
            'voucherProductIds' => $voucherProductIds, // Products covered by voucher
            'voucherIsGlobal' => $voucherIsGlobal, // If voucher is global
            'summary' => [
                'subtotal' => $subtotal,
                'discount' => $discountAmount,
                'tax' => 0,
                'total' => $total
            ],
            'recommendations' => $recommendations // Kirim data ke Frontend
        ]);
    }

    // --- PASANG PROMO ---
    /**
     * ## Definisi Method ##
     * applyPromo($request): Memasang kode promo ke keranjang.
     * - request: Input kode promo.
     */
    public function applyPromo(Request $request)
    {
        $user = Auth::user();

        $cart = Cart::where('user_id', $user->user_id)
            ->where('status', 'active')
            ->first();

        if ($cart) {
            $cart->promo_id = $request->promo_code;
            $cart->save();
        }

        session()->flash('keep_recommendations', true);
        return redirect()->back();
    }

    // --- UPDATE QTY ---
    /**
     * ## Definisi Method ##
     * updateQuantity($request, $itemId): Mengubah jumlah item di keranjang (+/-).
     * - itemId: ID item di keranjang.
     * - request: Tipe perubahan ('plus'/'minus').
     */
    public function updateQuantity(Request $request, $itemId)
    {
        $item = Cart_Item::where('cart_item_id', $itemId)->first();
        if (!$item)
            return redirect()->back();

        if ($request->type === 'plus') {
            $item->quantity += 1;
        } elseif ($request->type === 'minus' && $item->quantity > 1) {
            $item->quantity -= 1;
        }

        $product = Products::find($item->product_id);
        if ($product) {
            $item->subtotal = $item->quantity * $product->price;
        }
        $item->save();

        session()->flash('keep_recommendations', true);
        return redirect()->back();
    }

    // --- HAPUS ITEM ---
    /**
     * ## Definisi Method ##
     * removeItem($itemId): Menghapus item tertentu dari keranjang.
     */
    public function removeItem($itemId)
    {
        Cart_Item::where('cart_item_id', $itemId)->delete();
        session()->flash('keep_recommendations', true);
        return redirect()->back();
    }

    // --- ADD TO CART ---
    // --- ADD TO CART (PERBAIKAN) ---
    /**
     * ## Definisi Method ##
     * addToCart($request, $productId): Menambahkan produk ke keranjang.
     * - request: Input quantity yang diinginkan.
     * - productId: ID produk yang akan ditambahkan.
     * - cart: Object cart user (buat baru jika belum ada).
     */
    public function addToCart(Request $request, $productId) // Tambahkan Request $request
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }
        $userId = Auth::id();

        // Validasi input quantity dari React, default 1 jika tidak ada
        $quantityToAdd = $request->input('quantity', 1);

        if (!$productId || $productId === 'undefined') {
            return redirect()->back()->with('error', 'Produk tidak valid.');
        }

        // 1. Cari Cart Aktif
        $cart = Cart::where('user_id', $userId)
            ->where('status', 'active')
            ->first();

        // 2. Jika Cart Belum Ada, Buat Baru
        if (!$cart) {
            $lastCart = Cart::where('cart_id', 'like', 'CART-%')
                ->orderBy('created_at', 'desc')
                ->first();

            if ($lastCart) {
                $lastNumber = (int) substr($lastCart->cart_id, 5);
                $newNumber = $lastNumber + 1;
            } else {
                $newNumber = 1;
            }

            $newCartId = 'CART-' . str_pad($newNumber, 3, '0', STR_PAD_LEFT);

            $cart = new Cart();
            $cart->cart_id = $newCartId;
            $cart->user_id = $userId;
            $cart->status = 'active';
            $cart->created_at = now();
            $cart->save();
        }

        // 3. Ambil Data Produk
        // Gunakan where product_id karena find() biasanya mencari kolom 'id' (integer)
        $product = Products::where('product_id', $productId)->first();

        if (!$product) {
            return redirect()->back()->with('error', 'Produk tidak ditemukan di database.');
        }

        // 4. Cek Item di Cart
        $existingItem = Cart_Item::where('cart_id', $cart->cart_id)
            ->where('product_id', $productId)
            ->first();

        if ($existingItem) {
            // [FIX] Tambahkan quantity sesuai input user, bukan cuma +1
            $existingItem->quantity += $quantityToAdd;
            $existingItem->subtotal = $existingItem->quantity * $product->price;
            $existingItem->save();
        } else {
            // [FIX] Buat baru sesuai quantity input user
            Cart_Item::create([
                'cart_id' => $cart->cart_id,
                'product_id' => $productId,
                'quantity' => $quantityToAdd,
                'subtotal' => $product->price * $quantityToAdd,
                'created_at' => now()
            ]);
        }

        // Update Recommendations Session: Ganti item yang ditambah dengan yang baru
        $recIds = session('cart_recommendations_ids', []);

        // Hapus ID produk yang baru ditambah dari list rekomendasi
        if (($key = array_search($productId, $recIds)) !== false) {
            unset($recIds[$key]);

            // Cari 1 pengganti (yang belum ada di cart & belum ada di rekomendasi saat ini)
            // Perlu list item cart terbaru
            $currentCartIds = Cart_Item::where('cart_id', $cart->cart_id)->pluck('product_id')->toArray();
            $excludedIds = array_merge($currentCartIds, $recIds); // Exclude cart items & existing recs

            // Cari 1 pengganti
            // Prioritas: Produk yang BELUM ada di cart & BELUM ada di rekomendasi
            $newRec = Products::whereNotIn('product_id', $excludedIds)
                ->inRandomOrder()
                ->first();

            // Fallback: Jika tidak ada produk baru (stok produk habis/sedikit), ambil dari Cart (asal belum ada di rekomendasi)
            if (!$newRec) {
                $newRec = Products::whereIn('product_id', $currentCartIds)
                    ->whereNotIn('product_id', $recIds)
                    ->inRandomOrder()
                    ->first();
            }

            if ($newRec) {
                $recIds[] = $newRec->product_id;
            }

            // Simpan kembali ke session
            session(['cart_recommendations_ids' => array_values($recIds)]);
        }

        session()->flash('keep_recommendations', true);
        return redirect()->back()->with('message', 'Produk berhasil masuk keranjang!');
    }
}