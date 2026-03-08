<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Cart;
use App\Models\Cart_Item;
use App\Models\Order;
use App\Models\Order_Item;
use App\Models\Payment;
use App\Models\Promos;
use App\Models\Products;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use App\Mail\OrderPlaced;
use Xendit\Configuration;
use Xendit\Invoice\InvoiceApi;
use Xendit\Invoice\CreateInvoiceRequest;

/**
 * ## Definisi Kelas ##
 * Mengelola proses checkout dan pembuatan pesanan.
 */
class CheckoutController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan halaman checkout (ringkasan pembelian).
     * - request: Input mode ('direct' atau reguler dari cart).
     * - cartItems: Item yang akan dibayar.
     * - summary: Ringkasan biaya (subtotal, diskon, tax).
     * - availablePromos: Promo yang relevan.
     * - productDiscountTotal: Total diskon dari produk (coret harga).
     * - voucherDiscount: Total diskon dari voucher tambahan.
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        // --- SKENARIO 1: BELI LANGSUNG (DIRECT BUY) ---
        if ($request->mode == 'direct' && $request->product_id) {

            // Fetch product (removed fn_get_discounted_price to avoid auto-applying promos without code)
            $product = Products::with('primaryImage')
                ->where('product_id', $request->product_id)
                ->firstOrFail();

            $qty = $request->quantity ?? 1;

            $imagePath = $product->primaryImage
                ? asset('storage/' . $product->primaryImage->image_url)
                : 'https://placehold.co/200?text=Produk';

            // Buat Virtual Cart Item with discount info
            $cartItems = collect([
                (object) [
                    'id' => $product->product_id,
                    'product_id' => $product->product_id,
                    'name' => $product->name,
                    'price' => (float) $product->price,
                    // Force final_price to be same as price (No Auto Discount)
                    'final_price' => (float) $product->price,
                    'has_discount' => false,
                    'quantity' => (int) $qty,
                    'image' => $imagePath,
                    'total' => $qty * $product->price
                ]
            ]);

            $subtotal = $cartItems->sum('total'); // Gross Subtotal

            // Disable product discount fallback
            $productDiscount = 0;

            // Fetch available promos: GLOBAL (product_id NULL) + PRODUCT-SPECIFIC
            $availablePromos = Promos::where('active', 1)
                ->whereDate('start_date', '<=', now())
                ->whereDate('end_date', '>=', now())
                ->whereHas('rules', function ($query) use ($product) {
                    // Get promos that are either global OR specific to this product
                    $query->where(function ($q) use ($product) {
                        $q->whereNull('product_id')  // Global promo
                            ->orWhere('product_id', $product->product_id); // Product-specific
                    });
                })
                ->with('rules')
                ->get()
                ->map(function ($promo) use ($product) {
                    // Get the rule for this specific product, or the global rule
                    $rule = $promo->rules
                        ->where('product_id', $product->product_id)
                        ->first();

                    // If no specific rule, use the global rule (product_id = NULL)
                    if (!$rule) {
                        $rule = $promo->rules->whereNull('product_id')->first();
                    }

                    $isGlobal = $rule && is_null($rule->product_id);
                    $productIds = $promo->rules->pluck('product_id')->filter()->values()->toArray();

                    return [
                        'code' => $promo->promo_id,
                        'name' => $promo->promo_name,
                        'min_purchase' => $rule ? $rule->min_purchase : 0,
                        'discount_value' => $rule ? $rule->discount_value : 0,
                        'is_global' => $isGlobal,
                        'product_ids' => $productIds,
                    ];
                });

            // Get promo from session (for direct checkout)
            $promoIdApplied = session('direct_checkout_promo');
            $voucherDiscount = 0;
            $discountSource = 'product'; // Default: use product discount
            $voucherProductIds = [];
            $voucherIsGlobal = false;

            if ($promoIdApplied) {
                $appliedPromo = $availablePromos->firstWhere('code', $promoIdApplied);
                // Flat discount: apply once per product, not per quantity
                $originalSubtotal = $product->price * $qty;
                if ($appliedPromo && $originalSubtotal >= $appliedPromo['min_purchase']) {
                    $voucherDiscount = $appliedPromo['discount_value']; // FLAT discount
                }
            }

            // LOGIC: If user SELECTED a voucher, use voucher (user's choice)
            // If NO voucher selected, use product discount automatically
            if ($promoIdApplied && $voucherDiscount > 0) {
                // User explicitly chose a voucher → use it (even if smaller than product discount)
                $discount = $voucherDiscount;
                $discountSource = 'voucher';
                // Recalculate subtotal using original price when voucher is applied
                $subtotal = $product->price * $qty;

                $appliedPromo = $availablePromos->firstWhere('code', $promoIdApplied);
                if ($appliedPromo) {
                    $voucherProductIds = $appliedPromo['product_ids'] ?? [];
                    $voucherIsGlobal = $appliedPromo['is_global'] ?? false;
                }
            } else {
                // No voucher selected → use product discount automatically
                $discount = $productDiscount;
                $discountSource = 'product';
            }

            return Inertia::render('Checkout', [
                'cartItems' => $cartItems,
                'summary' => [
                    'subtotal' => $subtotal,
                    'discount' => $discount,
                    'tax' => 0,
                ],
                'availablePromos' => $availablePromos,
                'appliedPromo' => $promoIdApplied,
                'discountSource' => $discountSource, // NEW: Tell frontend which discount is active
                'productDiscount' => $productDiscount, // NEW: For comparison in frontend
                'voucherDiscount' => $voucherDiscount, // NEW: For comparison in frontend
                'voucherProductIds' => $voucherProductIds,
                'voucherIsGlobal' => $voucherIsGlobal,
                'user' => $user,
                'isDirect' => true,
                'directProductId' => $product->product_id,
                'directQuantity' => $qty
            ]);
        }

        // --- SKENARIO 2: NORMAL CHECKOUT (DARI CART) ---
        $cart = Cart::with(['items.product.primaryImage'])
            ->where('user_id', $user->user_id)
            ->where('status', 'active')
            ->first();

        // [MODIFIKASI] Filter by Selected Items (From Cart Page)
        $selectedItemsStr = $request->selected_items;
        if ($selectedItemsStr) {
            $selectedIds = explode(',', $selectedItemsStr);
            // Filter items collection for display/calculation
            $cart->setRelation('items', $cart->items->whereIn('cart_item_id', $selectedIds));
        }

        if (!$cart || $cart->items->count() == 0) {
            return redirect('/')->with('error', 'Keranjang kamu kosong, belanja dulu yuk!');
        }

        $cartItems = $cart->items->map(function ($item) {
            // Fetch final price for each product
            $productWithPrice = Products::select('*')
                ->selectRaw('fn_get_discounted_price(product_id) as final_price')
                ->where('product_id', $item->product_id)
                ->first();

            $imagePath = $item->product->primaryImage
                ? asset('storage/' . $item->product->primaryImage->image_url)
                : 'https://placehold.co/200?text=Produk';

            return [
                'id' => $item->cart_item_id,
                'product_id' => $item->product_id,
                'name' => $item->product->name,
                'price' => (float) $item->product->price,
                'final_price' => (float) $productWithPrice->final_price,
                'has_discount' => $item->product->price > $productWithPrice->final_price,
                'quantity' => (int) $item->quantity,
                'image' => $imagePath,
                'total' => $item->quantity * $item->product->price
            ];
        });

        // Get product IDs in cart
        $productIdsInCart = $cartItems->pluck('product_id')->unique()->toArray();

        // Calculate subtotal with original prices (for min_purchase check)
        $originalSubtotal = $cartItems->sum(fn($item) => $item['price'] * $item['quantity']);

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
            $uniqueProductsWithDiscount = $cartItems
                ->filter(fn($item) => $item['has_discount'] && $item['final_price'] > 0)
                ->unique('product_id');

            foreach ($uniqueProductsWithDiscount as $item) {
                $discountPerProduct = $item['price'] - $item['final_price'];
                $productDiscountTotal += $discountPerProduct;
            }
        }

        // Calculate subtotal with discounted prices for display
        $subtotal = $originalSubtotal - $productDiscountTotal;

        // Filter Promo: GLOBAL + applicable to ANY product in cart
        // IMPORTANT: Only show promos that meet min_purchase requirement
        // For product-specific promos: check if that product's subtotal meets min_purchase
        // For global promos: check if cart total meets min_purchase
        $availablePromos = Promos::where('active', 1)
            ->whereDate('start_date', '<=', now())
            ->whereDate('end_date', '>=', now())
            ->whereHas('rules', function ($query) use ($productIdsInCart) {
                $query->where(function ($q) use ($productIdsInCart) {
                    $q->whereNull('product_id')
                        ->orWhereIn('product_id', $productIdsInCart);
                });
            })
            ->with('rules')
            ->get()
            ->map(function ($promo) {
                $rule = $promo->rules->whereNull('product_id')->first();
                $isGlobal = $rule !== null;

                if (!$rule) {
                    $rule = $promo->rules->first();
                }

                $productIds = $promo->rules->pluck('product_id')->filter()->values()->toArray();

                return [
                    'code' => $promo->promo_id,
                    'name' => $promo->promo_name,
                    'min_purchase' => $rule ? $rule->min_purchase : 0,
                    'discount_value' => $rule ? $rule->discount_value : 0,
                    'is_global' => $isGlobal,
                    'product_ids' => $productIds,
                ];
            })
            ->filter(function ($promo) use ($originalSubtotal, $cartItems) {
                // FILTER: Check min_purchase based on promo type
                if ($promo['is_global']) {
                    // Global promo: check total cart
                    return $originalSubtotal >= $promo['min_purchase'];
                } else {
                    // Product-specific promo: check subtotal of covered products only
                    $coveredProductsSubtotal = $cartItems
                        ->filter(fn($item) => in_array($item['product_id'], $promo['product_ids']))
                        ->sum(fn($item) => $item['price'] * $item['quantity']);

                    return $coveredProductsSubtotal >= $promo['min_purchase'];
                }
            })
            ->values(); // Re-index array after filter

        // Handle Voucher Discount - MANUAL SELECTION OR AUTO STACK
        $voucherDiscount = 0;
        $discountSource = 'product';
        $promoCode = $cart->promo_id;
        $appliedPromoCodes = [];
        $voucherProductIds = []; // Initialize empty
        $voucherIsGlobal = false; // Initialize false

        // Check if user manually selected a specific voucher
        if ($promoCode && $promoCode !== 'AUTO') {
            // User selected a SPECIFIC voucher - use only that one
            $appliedPromo = $availablePromos->firstWhere('code', $promoCode);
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
            $discount = $voucherDiscount;
            $discountSource = 'voucher';
            $subtotal = $originalSubtotal;

            // Combine all applied promo codes for display
            $promoCode = implode(', ', $appliedPromoCodes);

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
            $discount = $productDiscountTotal;
            $discountSource = 'product';
        }

        return Inertia::render('Checkout', [
            'cartItems' => $cartItems,
            'summary' => [
                'subtotal' => $subtotal,
                'discount' => $discount,
                'tax' => 0,
            ],
            'availablePromos' => $availablePromos,
            'appliedPromo' => $promoCode,
            'discountSource' => $discountSource,
            'productDiscount' => $productDiscountTotal,
            'voucherDiscount' => $voucherDiscount,
            'voucherProductIds' => $voucherProductIds,
            'voucherIsGlobal' => $voucherIsGlobal,
            'user' => $user,
            'isDirect' => false,
            'directQuantity' => null,
            'selectedItemsStr' => $selectedItemsStr ?? null
        ]);
    }

    /**
     * ## Definisi Method ##
     * store($request): Memproses pembuatan order baru dan payment gateway.
     * - newOrderId: ID Order baru (ORD-XXX).
     * - paymentUrl: URL Invoice Xendit yang digenerate.
     * - cartFull: Data keranjang user (untuk diambil itemnya saat checkout).
     * - request: Data alamat pengiriman, opsi pengiriman, dll.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        // DB::beginTransaction(); // Transaksi ditangani oleh Stored Procedure

        try {
            // Generate Order ID
            $lastOrder = Order::latest('created_at')->first();
            $nextIdNumber = $lastOrder ? intval(substr($lastOrder->order_id, 4)) + 1 : 1;
            $newOrderId = 'ORD-' . str_pad($nextIdNumber, 3, '0', STR_PAD_LEFT);
            while (Order::where('order_id', $newOrderId)->exists()) {
                $nextIdNumber++;
                $newOrderId = 'ORD-' . str_pad($nextIdNumber, 3, '0', STR_PAD_LEFT);
            }

            $cart = null;
            $promoId = null;

            if (!$request->is_direct) {
                $cart = Cart::where('user_id', $user->user_id)->where('status', 'active')->first();
                if (!$cart)
                    return redirect()->back();
                $promoId = $cart->promo_id;
            } else {
                // For direct checkout, get promo from session
                $promoId = session('direct_checkout_promo');
                // Clear session after using
                session()->forget('direct_checkout_promo');
            }

            // --- PREPARE ITEMS DATA FOR SP ---
            $itemsPayload = [];
            $itemsToProcess = collect([]); // Placeholder for cart cleanup logic

            if ($request->is_direct) {
                // 1. VALIDASI STOK (Defensif - Race Condition Check)
                $product = Products::where('product_id', $request->direct_product_id)->firstOrFail();
                if ($product->stock_qty < $request->direct_quantity) {
                    throw new \Exception("Stok produk '{$product->name}' tidak mencukupi. Sisa: {$product->stock_qty}");
                }

                $itemsPayload[] = [
                    'product_id' => $product->product_id,
                    'quantity' => (int) $request->direct_quantity,
                    'price' => (float) $product->price, // Harga satuan normal
                    'subtotal' => (float) ($product->price * $request->direct_quantity)
                ];

            } else {
                // Cart Checkout Validation & Preparation
                $cartFull = Cart::with('items.product')->where('user_id', $user->user_id)->first();
                $itemsToProcess = $cartFull->items;

                if ($request->selected_items) {
                    $selectedIds = explode(',', $request->selected_items);
                    $itemsToProcess = $itemsToProcess->whereIn('cart_item_id', $selectedIds);
                }

                foreach ($itemsToProcess as $item) {
                    $prod = Products::where('product_id', $item->product_id)->first();
                    if (!$prod || $prod->stock_qty < $item->quantity) {
                        throw new \Exception("Stok produk '{$item->product->name}' tidak mencukupi untuk jumlah yang diminta.");
                    }

                    $itemsPayload[] = [
                        'product_id' => $item->product_id,
                        'quantity' => (int) $item->quantity,
                        'price' => (float) $item->product->price,
                        'subtotal' => (float) ($item->quantity * $item->product->price)
                    ];
                }
            }

            // --- XENDIT INVOICE CREATION ---
            Configuration::setXenditKey(config('xendit.secret_key'));

            $grossAmount = max(1, (int) $request->total_amount);

            $params = [
                'external_id' => $newOrderId,
                'amount' => $grossAmount,
                'description' => 'Pembayaran Pesanan ' . $newOrderId,
                'invoice_duration' => 86400, // 24 hours
                'customer' => [
                    'given_names' => $user->name,
                    'email' => $user->email,
                    'mobile_number' => $user->phone_number ?? null,
                ],
                'success_redirect_url' => route('orders.payment_success', $newOrderId),
                'failure_redirect_url' => route('orders.index'),
                'currency' => 'IDR',
                'items' => [] // Optional: Add items details if needed
            ];

            // Create Invoice
            $apiInstance = new InvoiceApi();
            $create_invoice_request = new CreateInvoiceRequest($params);
            $createInvoice = $apiInstance->createInvoice($create_invoice_request);
            $paymentUrl = $createInvoice['invoice_url'];

            // --- CALL STORED PROCEDURE ---
            // Set User ID for Audit Trail (used by Triggers inside SP if any, or next triggers)
            // Trigger trg_log_stock_change relies on @auth_user_id
            DB::statement("SET @auth_user_id = ?", [$user->user_id]);
            DB::statement("SET @stock_ref = ?", ["Order " . $newOrderId]);

            $jsonItems = json_encode($itemsPayload);

            // Mapping Parameter SP:
            // p_order_id, p_user_id, p_gross_amount, p_shipping_cost, p_final_amount, 
            // p_shipping_address, p_payment_url, p_items_json, p_promo_id
            DB::select('CALL sp_create_order(?, ?, ?, ?, ?, ?, ?, ?, ?)', [
                $newOrderId,
                $user->user_id,
                $request->subtotal_awal, // p_gross_amount (Subtotal before discount/shipping)
                $request->shipping_cost,
                $request->total_amount,  // p_final_amount (Total Bayar)
                $request->address,
                $paymentUrl,
                $jsonItems,
                $promoId
            ]);

            // --- CLEANUP CART (Post-SP) ---
            // SP berhasil commit, sekarang kita bersihkan cart.
            if (!$request->is_direct && $cart) {
                if ($request->selected_items) {
                    $selectedIds = explode(',', $request->selected_items);
                    Cart_Item::whereIn('cart_item_id', $selectedIds)->delete();

                    // Jika cart kosong, reset promo
                    if (Cart_Item::where('cart_id', $cart->cart_id)->count() == 0) {
                        $cart->update(['promo_id' => null]);
                    }
                } else {
                    Cart_Item::where('cart_id', $cart->cart_id)->delete();
                    $cart->update(['promo_id' => null]);
                }
            }

            // DB Commit handled by SP
            // DB::commit();

            // Kirim Email Order Placed
            try {
                // Kita perlu fetch object order karena mailable butuh model Order
                $order = \App\Models\Order::with('items.product')->where('order_id', $newOrderId)->first();

                if ($order && $user->email) {
                    \Illuminate\Support\Facades\Mail::to($user->email)->send(new \App\Mail\OrderPlaced($order));
                }
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Email error: ' . $e->getMessage());
            }

            // Redirect ke Halaman Invoice Xendit (User harus melihat Xendit dulu)
            // Setelah dari Xendit (Success/Fail/Back), akan diarahkan ke orders.index sesuai config invoice
            return Inertia::location($paymentUrl);

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    // Apply promo to session for direct checkout
    /**
     * ## Definisi Method ##
     * applyPromoToSession($request): Menyimpan kode promo ke session (khusus Direct Buy).
     * - request: Kode promo.
     */
    public function applyPromoToSession(Request $request)
    {
        if ($request->promo_code) {
            session(['direct_checkout_promo' => $request->promo_code]);
        } else {
            session()->forget('direct_checkout_promo');
        }

        return redirect()->back();
    }
}