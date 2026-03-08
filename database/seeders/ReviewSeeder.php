<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class ReviewSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // 1. Pastikan ada Order Selesai Tambahan untuk bahan Review
        // Kita buat Order baru khusus data dummy review agar lebih variatif
        // Order ID: ORD-003
        // 1. Pastikan ada Order Selesai Tambahan untuk bahan Review
        // Kita buat Order baru khusus data dummy review agar lebih variatif
        // Order ID: ORD-003 -> ORD-YYMM0003
        $ym = $now->format('ym');
        $orderId3 = "ORD-{$ym}0003";

        DB::table('orders')->insert([
            'order_id' => $orderId3,
            'user_id' => 1, // Hose Owner
            'total_amount' => 295000,
            'final_amount' => 295000,
            'status' => 'completed',
            'shipping_address' => 'Jl. Contoh Review No. 88, Bandung',
            'created_at' => $now->copy()->subDays(5),
            'updated_at' => $now->copy()->subDays(2),
            'order_date' => $now->copy()->subDays(5),
        ]);

        // Item untuk ORD-003 (PRD-003: Mainan Tikus, PRD-001: Royal Canin)
        DB::table('order_items')->insert([
            [
                'order_item_id' => 'ORDITEM-003',
                'order_id' => $orderId3,
                'product_id' => 'PRD-003', // Mainan Tikus
                'price_each' => 45000,
                'quantity' => 1,
                'subtotal' => 45000,
            ],
            [
                'order_item_id' => 'ORDITEM-004',
                'order_id' => $orderId3,
                'product_id' => 'PRD-001', // Royal Canin
                'price_each' => 250000,
                'quantity' => 1,
                'subtotal' => 250000,
            ]
        ]);

        // 2. Insert Review Data
        // Prioritas Review: 
        // - Review untuk ORD-002 (Dari OrderCompleteSeeder, ID: ORD-{$ym}0002)

        $orderId2 = "ORD-{$ym}0002"; // Match OrderCompleteSeeder

        $reviews = [
            // Review untuk Whiskas (PRD-002) dari ORD-002
            [
                'review_id' => (string) Str::uuid(),
                'user_id' => 1,
                'product_id' => 'PRD-002',
                'order_id' => $orderId2,
                'rating' => 5,
                'comment' => 'Kucing saya suka sekali! Pengiriman cepat.',
                'images' => json_encode([
                    'https://placehold.co/400x400?text=Kucing+Makan',
                    'https://placehold.co/400x400?text=Whiskas+Pack'
                ]),
                'video' => null,
                'created_at' => $now->copy()->subDays(1),
                'updated_at' => $now->copy()->subDays(1),
            ],
            // Review untuk Mainan Tikus (PRD-003) dari ORD-003
            [
                'review_id' => (string) Str::uuid(),
                'user_id' => 1,
                'product_id' => 'PRD-003',
                'order_id' => $orderId3,
                'rating' => 4,
                'comment' => 'Mainannya lucu, geraknya lincah. Cuma baterai agak cepat habis. Tapi worth it!',
                'images' => json_encode([
                    'https://placehold.co/400x400?text=Tikus+Mainan',
                ]),
                'video' => null, // 'reviews/videos/dummy.mp4' jika ada
                'created_at' => $now->copy()->subDays(2),
                'updated_at' => $now->copy()->subDays(2),
            ],
            // Review untuk Royal Canin (PRD-001) dari ORD-003
            [
                'review_id' => (string) Str::uuid(),
                'user_id' => 1,
                'product_id' => 'PRD-001',
                'order_id' => $orderId3,
                'rating' => 5,
                'comment' => 'Kualitas terbaik untuk kitten. Bulu jadi halus.',
                'images' => null,
                'video' => null,
                'created_at' => $now->copy()->subDays(2),
                'updated_at' => $now->copy()->subDays(2),
            ],
        ];

        DB::table('reviews')->insert($reviews);
    }
}
