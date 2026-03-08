<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_sales");
        DB::statement("
            CREATE VIEW view_sales AS
            SELECT
                orders.order_id,
                orders.order_date,
                orders.final_amount,
                orders.shipping_cost,
                orders.total_amount,
                orders.status AS order_status,
                orders.shipping_address,
                USERS.user_id,
                USERS.name AS customer_name,
                PROMOS.promo_name,
                PAYMENTS.payment_status,
                PAYMENTS.method AS payment_method,
                PAYMENTS.paid_at,
                SHIPMENTS.status AS shipment_status,
                SHIPMENTS.tracking_number
            FROM
                orders
            LEFT JOIN
                USERS ON orders.user_id = USERS.user_id
            LEFT JOIN
                PROMOS ON orders.promo_id = PROMOS.promo_id
            LEFT JOIN
                PAYMENTS ON orders.order_id = PAYMENTS.order_id
            LEFT JOIN
                SHIPMENTS ON orders.order_id = SHIPMENTS.order_id;
                    ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_sales");
    }
};