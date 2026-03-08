<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class CartAndItemSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // CART
        DB::table('carts')->insert([
            [
                'cart_id' => 'CART-001',
                'user_id' => 1,
                'status' => 'active',
                'created_at' => $now
            ]
        ]);

        // CART ITEMS
        DB::table('cart_items')->insert([
            [
                'cart_item_id' => 1,
                'cart_id' => 'CART-001',
                'product_id' => 'PRD-001',
                'quantity' => 2,
                'subtotal' => 500000,
                'created_at' => $now
            ],
            [
                'cart_item_id' => 2,
                'cart_id' => 'CART-001',
                'product_id' => 'PRD-002',
                'quantity' => 3,
                'subtotal' => 22500,
                'created_at' => $now
            ],
        ]);
    }
}
