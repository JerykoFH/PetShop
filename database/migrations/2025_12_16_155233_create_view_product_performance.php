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
        DB::statement("DROP VIEW IF EXISTS product_performance_view");
        DB::statement("
            CREATE VIEW product_performance_view AS
            SELECT
                p.product_id,
                p.name,
                p.price,
                COALESCE(SUM(CASE WHEN o.status = 'completed' THEN oi.quantity ELSE 0 END), 0) AS total_sold,
                COALESCE(SUM(CASE WHEN o.status = 'completed' THEN (oi.quantity * oi.price_each) ELSE 0 END), 0) AS total_revenue
            FROM
                products p
            LEFT JOIN
                order_items oi ON p.product_id = oi.product_id
            LEFT JOIN
                orders o ON oi.order_id = o.order_id
            GROUP BY
                p.product_id,
                p.name,
                p.price
        ");
    }

    public function down(): void
    {
        // Drop view on rollback
        DB::statement("DROP VIEW IF EXISTS product_performance_view");
    }
};
