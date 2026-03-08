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
        DB::statement("DROP VIEW IF EXISTS view_active_promos");
        DB::statement("
            CREATE VIEW view_active_promos AS
            SELECT
                PROMOS.promo_id,
                PROMOS.promo_name,
                PROMOS.promo_type,
                PROMOS.start_date,
                PROMOS.end_date,
                PROMOS.active,
                PROMO_RULES.rule_id,
                PROMO_RULES.discount_value,
                PROMO_RULES.min_purchase,
                PRODUCTS.product_id,
                PRODUCTS.name AS product_name,
                PRODUCTS.stock_keeping_unit
            FROM
                PROMOS
            JOIN
                PROMO_RULES ON PROMOS.promo_id = PROMO_RULES.promo_id
            JOIN
                PRODUCTS ON PROMO_RULES.product_id = PRODUCTS.product_id
            WHERE
                PROMOS.active = TRUE
                AND PROMOS.start_date <= CURDATE() 
                AND PROMOS.end_date >= CURDATE();
        ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_active_promos");
    }
};
