<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat Role (PAKAI ANGKA SAJA: 1, 2)
        DB::table('roles')->insert([
            [
                'role_id' => 1, // <--- Ganti jadi angka 1
                'role_name' => 'Owner / Pemilik',
            ],
            [
                'role_id' => 2, // <--- Ganti jadi angka 2
                'role_name' => 'Kasir Toko',
            ],
            [
                'role_id' => 3,
                'role_name' => 'Admin Toko'
            ],
            [
                'role_id' => 4,
                'role_name' => 'Customer Toko'
            ]
        ]);

        // 2. Buat User Owner
        User::create([
            'name' => 'Hose Owner',
            'email' => 'hose@owner.com',
            'password' => Hash::make('password'),
            'role_id' => 1, // <--- Ganti jadi angka 1 (Supaya nyambung ke Role Owner di atas)
            'phone_number' => '08123456789',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $this->call([
            ProductSeeder::class,
            DeliveryServiceSeeder::class,
            PromoAndRulesSeeder::class,
            CartAndItemSeeder::class,
            OrderCompleteSeeder::class,
            StockMovementSeeder::class,
            ReviewSeeder::class,
            MassDataSeeder::class, // <--- Add this line
        ]);
    }
}