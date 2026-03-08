<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    
    public function up(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_top_selling_products");
        DB::statement("
            CREATE VIEW view_top_selling_products AS
            SELECT
                products.product_id,
                products.name AS product_name,
                SUM(order_items.quantity) AS total_sold,
                SUM(order_items.subtotal) AS total_revenue
            FROM order_items
            JOIN products 
                ON products.product_id = order_items.product_id
            JOIN orders 
                ON orders.order_id = order_items.order_id
            WHERE orders.status IN ('paid', 'completed')
            GROUP BY products.product_id, products.name
            ORDER BY total_sold DESC;
        ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_top_selling_products");
    }
};
