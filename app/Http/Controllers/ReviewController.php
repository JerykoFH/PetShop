<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Review;
use App\Models\Order;
use App\Models\Products;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola ulasan produk.
 */
class ReviewController extends Controller
{
    /**
     * ## Definisi Method ##
     * store($request): Menyimpan ulasan baru dari user.
     * - request: Input rating (1-5), komentar, foto, video.
     * - order: Validasi bahwa pesanan statusnya 'completed'.
     * - hasProduct: Validasi bahwa produk benar-benar dibeli dalam pesanan tersebut.
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,product_id',
            'order_id' => 'required|exists:orders,order_id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string',
            'photos' => 'nullable|array|max:3', // Max 3 Photos
            'photos.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048', // Max 2MB per photo
            'video' => 'nullable|file|mimes:mp4,mov,ogg,qt|max:10240', // Max 10MB video
        ]);

        $user = Auth::user();

        // 1. Verifikasi Order milik User dan Status Selesai
        $order = Order::where('order_id', $request->order_id)
            ->where('user_id', $user->user_id)
            ->where('status', 'completed')
            ->first();

        if (!$order) {
            return back()->withErrors(['review' => 'Pesanan tidak ditemukan atau belum selesai.']);
        }

        // 2. Cek apakah produk ada di dalam pesanan ini
        $hasProduct = $order->items()->where('product_id', $request->product_id)->exists();
        if (!$hasProduct) {
            return back()->withErrors(['product_id' => 'Produk tidak ditemukan dalam pesanan ini.']);
        }

        // 3. Cek apakah sudah pernah direview
        $existing = Review::where('order_id', $request->order_id)
            ->where('product_id', $request->product_id)
            ->exists();

        if ($existing) {
            return back()->withErrors(['review' => 'Anda sudah mengulas produk ini untuk pesanan tersebut.']);
        }

        // 4. Handle File Uploads
        $imagePaths = [];
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $photo) {
                $path = $photo->store('reviews/images', 'public');
                $imagePaths[] = '/storage/' . $path;
            }
        }

        $videoPath = null;
        if ($request->hasFile('video')) {
            $path = $request->file('video')->store('reviews/videos', 'public');
            $videoPath = '/storage/' . $path;
        }

        // 5. Simpan Review
        Review::create([
            'review_id' => (string) Str::orderedUuid(),
            'user_id' => $user->user_id,
            'product_id' => $request->product_id,
            'order_id' => $request->order_id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'images' => $imagePaths,
            'video' => $videoPath,
        ]);

        return back()->with('success', 'Ulasan berhasil dikirim!');
    }
}
