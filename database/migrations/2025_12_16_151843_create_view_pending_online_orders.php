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
        DB::statement("DROP VIEW IF EXISTS view_pending_online_orders");
        DB::statement("
            CREATE VIEW view_pending_online_orders AS
            SELECT
                orders.order_id,
                orders.order_date,
                orders.status AS order_status,
                users.user_id AS customer_id,
                users.name AS customer_name,
                users.phone_number AS customer_phone,
                orders.total_amount,
                orders.shipping_cost,
                orders.final_amount,
                COUNT(order_items.order_item_id) AS total_items,
                GROUP_CONCAT(products.name SEPARATOR ', ') AS ordered_products_summary
            FROM
                ORDERS AS orders
            JOIN
                USERS AS users ON orders.user_id = users.user_id
            LEFT JOIN
                ORDER_ITEMS AS order_items ON orders.order_id = order_items.order_id
            LEFT JOIN
                PRODUCTS AS products ON order_items.product_id = products.product_id
            WHERE
                orders.status NOT IN ('Completed', 'Cancelled', 'Refunded') -- Tentukan status 'Pending' yang sesuai
            GROUP BY
                orders.order_id, orders.order_date, orders.status, users.user_id, users.name, users.phone_number, orders.total_amount, orders.shipping_cost, orders.final_amount
            ORDER BY
                orders.order_date DESC;

        ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_pending_online_orders");
    }
};
