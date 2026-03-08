<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DebugSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure dependencies exist or ignore FKs?
        // Let's rely on existing data or raw insert.
        // Assuming CAT-001 and SUP-001 exist from previous seeds? 
        // If not, we might fail on FK. But I just want to test TRIGGER.

        // Disable FK checks just in case
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Test Trigger Insert
        DB::table('products')->insert([
            'product_id' => 'DEBUG-001',
            'name' => 'Debug Product',
            'category_id' => 'CAT-001', // Dummy
            'supplier_id' => 'SUP-001', // Dummy
            'price' => 10000,
            'stock_qty' => 50, // Should trigger MOVE-YYMMxxxx creation
            'unit' => 'pcs',
            'description' => 'Test',
            'created_at' => now(),
            'updated_at' => now()
        ]);

        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->command->info('Product Inserted');
    }
}
