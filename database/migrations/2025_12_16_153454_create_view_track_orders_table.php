<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("
            CREATE OR REPLACE VIEW view_track_orders AS
            SELECT
                o.order_id,
                o.created_at AS order_date,
                u.name AS customer_name,
                u.phone_number AS customer_phone,
                o.final_amount,
                o.status AS order_status,
                s.status AS shipment_status,
                ds.name AS courier_service,
                s.tracking_number,
                s.notes AS shipment_notes
            FROM ORDERS o
            LEFT JOIN USERS u ON o.user_id = u.user_id 
            LEFT JOIN SHIPMENTS s ON o.order_id = s.order_id
            LEFT JOIN DELIVERY_SERVICES ds ON s.service_id = ds.service_id
            ORDER BY o.created_at DESC
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_track_orders");
    }
};