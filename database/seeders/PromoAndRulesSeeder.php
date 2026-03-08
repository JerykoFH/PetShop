<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PromoAndRulesSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // 1. PROMOS (Kode Unik & Tipe Flat)
        DB::table('promos')->insert([
            [
                'promo_id' => 'HOSE50', // Kode Unik 1
                'user_id' => 1,
                'promo_name' => 'Diskon Spesial Hose',
                'promo_type' => 'flat', // Ubah jadi Flat
                'active' => 1,
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
                'created_at' => $now
            ],
            [
                'promo_id' => 'MIAW20', // Kode Unik 2
                'user_id' => 1,
                'promo_name' => 'Promo Pecinta Kucing',
                'promo_type' => 'flat',
                'active' => 1,
                'start_date' => '2026-01-05',
                'end_date' => '2026-06-01',
                'created_at' => $now
            ],
            [
                'promo_id' => 'AWALTAHUN', // Kode Unik 3
                'user_id' => 1,
                'promo_name' => 'Flash Sale Awal Tahun',
                'promo_type' => 'flat',
                'active' => 1,
                'start_date' => '2026-01-01',
                'end_date' => '2026-02-01',
                'created_at' => $now
            ]
        ]);

        // 2. PROMO RULES (Nilai Diskon dalam Rupiah)
        // Pastikan product_id 'PRD-001' dll sudah ada di tabel products kamu ya!
        DB::table('promo_rules')->insert([
            [
                'rule_id' => 1,
                'promo_id' => 'HOSE50',
                'product_id' => 'PRD-001', // Sesuaikan dengan ID produk di database kamu
                'min_purchase' => 100000, // Belanja min 100rb
                'discount_value' => 50000, // Potongan 50rb
                'created_at' => $now
            ],
            [
                'rule_id' => 2,
                'promo_id' => 'MIAW20',
                'product_id' => 'PRD-002',
                'min_purchase' => 50000, // Belanja min 50rb
                'discount_value' => 20000, // Potongan 20rb
                'created_at' => $now
            ],
            [
                'rule_id' => 3,
                'promo_id' => 'AWALTAHUN',
                'product_id' => 'PRD-001',
                'min_purchase' => 0,     // Tanpa minimum pembelian
                'discount_value' => 10000, // Potongan 10rb
                'created_at' => $now
            ],
        ]);
    }
}