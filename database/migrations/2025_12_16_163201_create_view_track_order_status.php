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
        DB::statement("DROP VIEW IF EXISTS view_track_order_status");
        DB::statement("
            CREATE VIEW view_track_order_status AS
            SELECT
                ORDER_STATUS_HISTORIES.status_history_id,
                ORDER_STATUS_HISTORIES.order_id,
                ORDERS.order_date,
                ORDERS.final_amount,
                ORDERS.status AS current_order_status, -- Status pesanan terakhir dari tabel ORDERS
                ORDER_STATUS_HISTORIES.old_status,
                ORDER_STATUS_HISTORIES.new_status,
                ORDER_STATUS_HISTORIES.changed_at,
                ORDER_STATUS_HISTORIES.changed_by,
                USERS.name AS changed_by_user,
                SHIPMENTS.tracking_number,
                SHIPMENTS.status AS shipment_status,
                DELIVERY_SERVICES.name AS courier_service_name
            FROM
                ORDER_STATUS_HISTORIES
            JOIN
                ORDERS ON ORDER_STATUS_HISTORIES.order_id = ORDERS.order_id
            LEFT JOIN
                USERS ON ORDER_STATUS_HISTORIES.user_id = USERS.user_id
            LEFT JOIN
                SHIPMENTS ON ORDERS.order_id = SHIPMENTS.order_id
            LEFT JOIN
                DELIVERY_SERVICES ON SHIPMENTS.service_id = DELIVERY_SERVICES.service_id
            ORDER BY
                ORDER_STATUS_HISTORIES.order_id, ORDER_STATUS_HISTORIES.changed_at DESC;
        ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_track_order_status");
    }
};
