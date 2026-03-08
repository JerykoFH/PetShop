<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class MassDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = \Faker\Factory::create('id_ID');

        // 1. CREATE DUMMY USERS (CUSTOMERS)
        $userIds = [];
        for ($i = 0; $i < 5; $i++) {
            $userId = DB::table('users')->insertGetId([
                'name' => $faker->name,
                'email' => $faker->unique()->safeEmail,
                'password' => Hash::make('password'),
                'role_id' => 4, // Customer
                'phone_number' => $faker->phoneNumber,
                'status' => 'active',
                'email_verified_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $userIds[] = $userId;
        }
        // Tambahkan user existing (Hose Owner)
        $userIds[] = 1;

        // 2. GET ALL PRODUCTS
        $products = DB::table('products')->get();
        if ($products->isEmpty()) {
            $this->command->info('No products found. Skipping mass order seeding.');
            return;
        }

        // 3. GENERATE BULK ORDERS (Last 6 Months)
        $statuses = ['pending', 'processing', 'shipped', 'completed', 'cancelled'];

        // Mulai dari ID 10 biar aman (0001-0009 sudah dipakai seeder lain misal)
        // Tapi user minta reset per bulan: ORD-25010001. Jadi kita track per bulan.
        $counters = []; // Key: 'ym' (2501), Value: int (count)

        // Tracking Stock Movement Counter juga
        $moveCounters = [];

        $totalOrders = 300;

        // Kita generate dulu array of Order Dates biar bisa di-sort kalau mau Sequential.
        // Tapi karena 'random date', ID nya mungkin loncat tanggal jika pakai satu loop.
        // Best approach: Generate object dulu, sort by date, baru assign ID.

        $ordersData = [];
        for ($i = 0; $i < $totalOrders; $i++) {
            $ordersData[] = [
                'date' => Carbon::now()->subDays(rand(0, 180)), // 6 bulan terakhir
                'rand' => rand(1, 100),
                'user' => $userIds[array_rand($userIds)]
            ];
        }

        // Sort by Date ASC (biar ID-nya urut tanggal 0001 pasti tanggal awal)
        usort($ordersData, function ($a, $b) {
            return $a['date'] <=> $b['date'];
        });

        foreach ($ordersData as $data) {
            $orderDate = $data['date'];
            $ym = $orderDate->format('ym');

            // Init counters
            if (!isset($counters[$ym]))
                $counters[$ym] = 0;
            if (!isset($moveCounters[$ym]))
                $moveCounters[$ym] = 0;

            // Increment Order Counter (Start from 10 to avoid conflict with manual seeders if same month)
            // Manual seeder use 0001, 0002... 0003. So we start at 10 safety.
            $counters[$ym]++;
            $seq = str_pad($counters[$ym] + 10, 4, '0', STR_PAD_LEFT);

            $orderId = "ORD-{$ym}{$seq}";

            $rand = $data['rand'];
            if ($rand <= 70)
                $status = 'completed';
            elseif ($rand <= 80)
                $status = 'shipped';
            elseif ($rand <= 90)
                $status = 'processing';
            elseif ($rand <= 95)
                $status = 'pending';
            else
                $status = 'cancelled';

            $user = $data['user'];

            // Generate Tracking Number for Shipped/Completed
            $trackingNumber = null;
            if (in_array($status, ['shipped', 'completed'])) {
                // Example: JNE1234567890
                $trackingNumber = strtoupper(Str::random(3)) . rand(100000000, 999999999);
            }

            // Create Order Logic
            $selectedProducts = $products->random(rand(1, 4));
            $totalAmount = 0;

            // Insert Order
            DB::table('orders')->insert([
                'order_id' => $orderId,
                'user_id' => $user,
                'total_amount' => 0, // Update later
                'final_amount' => 0, // Update later
                'shipping_cost' => 15000,
                'status' => $status,
                'shipping_address' => $faker->address,
                'tracking_number' => $trackingNumber, // <--- Added: Insert Tracking Number to Orders
                'created_at' => $orderDate,
                'updated_at' => $orderDate,
                'order_date' => $orderDate
            ]);

            // Insert Order Items
            foreach ($selectedProducts as $prod) {
                $qty = rand(1, 3);
                $subtotal = $prod->price * $qty;
                $totalAmount += $subtotal;

                DB::table('order_items')->insert([
                    'order_item_id' => 'ORDITEM-' . $orderId . '-' . $prod->product_id,
                    'order_id' => $orderId,
                    'product_id' => $prod->product_id,
                    'price_each' => $prod->price,
                    'quantity' => $qty,
                    'subtotal' => $subtotal,
                ]);

                // Stock Movement (Out)
                if ($status !== 'cancelled' && $status !== 'pending') {
                    $moveCounters[$ym]++;
                    $moveSeq = str_pad($moveCounters[$ym] + 10, 4, '0', STR_PAD_LEFT);
                    $moveId = "MOVE-{$ym}{$moveSeq}";

                    DB::table('stock_movements')->insert([
                        'movement_id' => $moveId,
                        'product_id' => $prod->product_id,
                        'user_id' => $userIds[array_rand($userIds)],
                        'movement_type' => 'out',
                        'created_by' => 'System',
                        'quantity' => $qty,
                        'reference' => 'Order ' . $orderId,
                        'created_at' => $orderDate,
                    ]);
                }
            }

            // Update Order Totals
            $finalAmount = $totalAmount + 15000; // + Shipping
            DB::table('orders')->where('order_id', $orderId)->update([
                'total_amount' => $totalAmount,
                'final_amount' => $finalAmount
            ]);

            // Insert Shipment (If applicable)
            if ($trackingNumber) {
                DB::table('shipments')->insert([
                    'shipment_id' => str_replace('ORD-', 'SHIP-', $orderId),
                    'order_id' => $orderId,
                    'service_id' => $faker->randomElement(['SVC-001', 'SVC-002', 'SVC-003']),
                    'tracking_number' => $trackingNumber,
                    'pickup_time' => $orderDate->copy()->addDay(),
                    'delivered_time' => $status === 'completed' ? $orderDate->copy()->addDays(3) : null,
                    'notes' => 'Generated by MassDataSeeder',
                    'status' => $status === 'completed' ? 'delivered' : 'in_transit',
                    'shipping_cost' => 15000,
                    'created_at' => $orderDate,
                ]);
            }

            // Insert Payment (Except Pending/Cancelled)
            if (in_array($status, ['processing', 'shipped', 'completed'])) {
                DB::table('payments')->insert([
                    'payment_id' => str_replace('ORD-', 'PAY-', $orderId),
                    'order_id' => $orderId,
                    'amount' => $finalAmount,
                    'method' => $faker->randomElement(['Transfer Bank', 'E-Wallet', 'Credit Card']),
                    'payment_status' => 'paid',
                    'paid_at' => $orderDate->copy()->addMinutes(rand(5, 60)),
                    'created_at' => $orderDate,
                    'updated_at' => $orderDate
                ]);
            }

            // Insert Reviews (Only Completed, 60% chance)
            if ($status === 'completed' && rand(1, 100) <= 60) {
                $reviewedProduct = $selectedProducts->random();
                DB::table('reviews')->insert([
                    'review_id' => Str::uuid(),
                    'user_id' => $user,
                    'product_id' => $reviewedProduct->product_id,
                    'order_id' => $orderId,
                    'rating' => rand(3, 5), // Mostly good ratings
                    'comment' => $faker->sentence(rand(5, 12)),
                    'created_at' => $orderDate->copy()->addDays(rand(2, 7)), // Review after delivery
                    'updated_at' => $orderDate->copy()->addDays(rand(2, 7)),
                ]);
            }
        }
    }
}
