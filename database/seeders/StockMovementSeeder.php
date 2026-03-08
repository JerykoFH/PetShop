<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class StockMovementSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // Hapus semua record yang di-generate otomatis oleh trigger
        // Hanya simpan data manual dari seeder ini
        DB::table('stock_movements')->truncate();

        $ym = $now->format('ym');

        DB::table('stock_movements')->insert([
            [
                'movement_id' => "MOVE-{$ym}0001",
                'product_id' => 'PRD-001',
                'user_id' => 1,
                'movement_type' => 'out', // Changed from OUT to out
                'created_by' => 'System',
                'quantity' => 2,
                'reference' => "Order ORD-{$ym}0001",
                'created_at' => $now
            ],
            [
                'movement_id' => "MOVE-{$ym}0002",
                'product_id' => 'PRD-002',
                'user_id' => 1,
                'movement_type' => 'out', // Changed from OUT to out
                'created_by' => 'System',
                'quantity' => 1,
                'reference' => "Order ORD-{$ym}0001",
                'created_at' => $now
            ]
        ]);
    }
}
