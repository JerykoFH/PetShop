<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OrderCompleteSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // ============================
        // ORDERS
        // ============================
        // Asumsi run seeder di bulan Januari 2026 (atau ambil current month)
        $ym = $now->format('ym');

        DB::table('orders')->insert([
            [
                'order_id' => "ORD-{$ym}0001",
                'promo_id' => 'HOSE50',
                'user_id' => 1,
                'total_amount' => 525000,
                'final_amount' => 475000,
                'shipping_cost' => 20000,
                'order_date' => $now,
                'status' => 'shipped',
                'shipping_address' => 'Jl. Mawar No. 123, Bandung',
                'created_at' => $now
            ],
            [
                'order_id' => "ORD-{$ym}0002",
                'promo_id' => null,
                'user_id' => 1,
                'total_amount' => 525000,
                'final_amount' => 500000,
                'shipping_cost' => 20000,
                'order_date' => $now,
                'status' => 'completed',
                'shipping_address' => 'Jl. Mawar No. 123, Bandung',
                'created_at' => $now
            ]
        ]);

        // ============================
        // ORDER ITEMS
        // ============================
        DB::table('order_items')->insert([
            [
                'order_item_id' => 'ORDITEM-001',
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'product_id' => 'PRD-001',
                'price_each' => 250000,
                'quantity' => 2,
                'subtotal' => 500000,
            ],
            [
                'order_item_id' => 'ORDITEM-002',
                'order_id' => "ORD-{$ym}0002", // Reference updated
                'product_id' => 'PRD-002',
                'price_each' => 7500,
                'quantity' => 1,
                'subtotal' => 7500,
            ],
        ]);

        // ============================
        // PAYMENTS
        // ============================
        DB::table('payments')->insert([
            [
                'payment_id' => 'PAY-001',
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'amount' => 475000,
                'method' => 'Transfer Bank',
                'payment_status' => 'paid',
                'transaction_ref' => 'TRX-928371',
                'paid_at' => $now,
                'created_at' => $now
            ]
        ]);

        // ============================
        // SHIPMENTS
        // ============================
        DB::table('shipments')->insert([
            [
                'shipment_id' => 'SHIP-001',
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'service_id' => 'SVC-002',
                'tracking_number' => 'SC123456789ID',
                'pickup_time' => $now,
                'delivered_time' => null,
                'notes' => 'Paket di-pickup kurir',
                'status' => 'in_transit',
                'shipping_cost' => 20000,
                'created_at' => $now
            ]
        ]);

        // ============================
        // ORDER STATUS HISTORY
        // ============================
        DB::table('order_status_histories')->insert([
            [
                'status_history_id' => 1,
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'user_id' => 1,
                'old_status' => 'pending',
                'new_status' => 'processing',
                'changed_at' => $now->copy()->subHours(2),
                'changed_by' => 1
            ],
            [
                'status_history_id' => 2,
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'user_id' => 1,
                'old_status' => 'processing',
                'new_status' => 'shipped',
                'changed_at' => $now,
                'changed_by' => 1
            ]
        ]);

        // ============================
        // REFUND
        // ============================
        DB::table('refunds')->insert([
            [
                'refund_id' => 'REF-001',
                'user_id' => 1,
                'order_id' => "ORD-{$ym}0001", // Reference updated
                'reason_refund' => 'Barang tidak sesuai',
                'created_at' => $now
            ]
        ]);
    }
}