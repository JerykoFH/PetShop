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
            CREATE OR REPLACE VIEW view_current_stocks AS
            SELECT 
                p.product_id,
                p.name AS product_name,
                p.stock_qty,
                p.stock_keeping_unit AS sku,
                -- Menggabungkan nama kategori dipisah koma (Misal: 'Food, Accessories')
                GROUP_CONCAT(c.category_name SEPARATOR ', ') AS categories 
            FROM products p
            LEFT JOIN product_categories pc ON p.product_id = pc.product_id
            LEFT JOIN categories c ON pc.category_id = c.category_id
            GROUP BY 
                p.product_id, 
                p.name, 
                p.stock_qty, 
                p.stock_keeping_unit
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_current_stocks");
    }
};