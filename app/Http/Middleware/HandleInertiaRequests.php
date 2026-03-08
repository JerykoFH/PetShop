<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
// --- TAMBAHAN IMPORT UNTUK CART ---
use App\Models\Cart;
use App\Models\Cart_Item;
use Illuminate\Support\Facades\Auth;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // 1. FITUR LAMA: QUOTES (JANGAN DIHAPUS)
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        // 2. FITUR BARU: HITUNG CART COUNT
        $cartCount = 0;
        $user = $request->user();

        if ($user) {
            // Cari Cart Active milik User (Pakai user_id sesuai DB kamu)
            $cart = Cart::where('user_id', $user->user_id) 
                        ->where('status', 'active')
                        ->first();
            
            if ($cart) {
                // Hitung total quantity barang
                $cartCount = Cart_Item::where('cart_id', $cart->cart_id)->sum('quantity');
            }
        }

        return [
            ...parent::share($request),
            
            // Data Lama (Tetap Ada)
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            
            // Data Baru (Cart Count)
            'cartCount' => $cartCount, 
            'flash' => [
                'message' => fn () => $request->session()->get('message'), // Ini buat Cart
                'success' => fn () => $request->session()->get('success'), // Ini buat Checkout
                'error'   => fn () => $request->session()->get('error'),   // Ini buat Error
            ],
        ];
    }
}