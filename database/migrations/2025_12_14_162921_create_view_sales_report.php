<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            CREATE OR REPLACE VIEW view_sales_report AS
            SELECT
                o.order_id,
                o.order_date,
                u.name AS customer_name,
                COUNT(oi.order_item_id) AS total_items,
                SUM(oi.subtotal) AS total_sales,
                o.status
            FROM orders o
            JOIN users u ON u.user_id = o.user_id
            JOIN order_items oi ON oi.order_id = o.order_id
            GROUP BY
                o.order_id,
                o.order_date,
                u.name,
                o.status
        ");
    }

    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_sales_report");
    }
};
