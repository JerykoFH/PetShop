<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Hapus view lama jika ada biar fresh
        DB::statement("DROP VIEW IF EXISTS view_transaction_history");

        DB::statement("
            CREATE VIEW view_transaction_history AS
            SELECT 
                o.order_id,
                o.user_id,
                o.order_date,
                o.final_amount,
                o.status AS order_status,
                
                -- Informasi Pengiriman
                ds.name AS courier_name,
                s.tracking_number,
                s.status AS shipment_status,

                -- Menggabungkan nama produk jadi satu string panjang
                GROUP_CONCAT(
                    CONCAT(pr.name, ' (', oi.quantity, ')') 
                    SEPARATOR ', '
                ) AS product_names,

                -- Total item dalam keranjang ini
                SUM(oi.quantity) as total_qty

            FROM ORDERS o
            JOIN ORDER_ITEMS oi ON o.order_id = oi.order_id
            JOIN PRODUCTS pr ON oi.product_id = pr.product_id
            LEFT JOIN SHIPMENTS s ON o.order_id = s.order_id
            LEFT JOIN DELIVERY_SERVICES ds ON s.service_id = ds.service_id
            
            GROUP BY 
                o.order_id, 
                o.user_id, 
                o.order_date, 
                o.final_amount, 
                o.status,
                ds.name,
                s.tracking_number,
                s.status
            ORDER BY o.order_date DESC
        ");
    }

    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_transaction_history");
    }
};