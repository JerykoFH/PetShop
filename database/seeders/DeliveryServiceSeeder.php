<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DeliveryServiceSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        DB::table('delivery_services')->insert([
            [
                'service_id' => 'SVC-001',
                'name' => 'JNE',
                'service_type' => 'Reguler',
                'status' => 'active',
                'created_at' => $now
            ],
            [
                'service_id' => 'SVC-002',
                'name' => 'SiCepat',
                'service_type' => 'Express',
                'status' => 'active',
                'created_at' => $now
            ],
            [
                'service_id' => 'SVC-003',
                'name' => 'J&T',
                'service_type' => 'Economy',
                'status' => 'active',
                'created_at' => $now
            ],
        ]);
    }
}
