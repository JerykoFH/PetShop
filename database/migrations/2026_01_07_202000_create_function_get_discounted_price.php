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

        // 2. Buat Stored Function: fn_get_discounted_price
        // Fungsi ini menghitung harga final sebuah produk berdasarkan promo aktif
        // Return: Harga Diskon (atau Harga Normal jika tak ada promo)
        
        DB::unprepared("DROP FUNCTION IF EXISTS fn_get_discounted_price");
        
        DB::unprepared("
            CREATE FUNCTION fn_get_discounted_price(p_product_id VARCHAR(50) COLLATE utf8mb4_unicode_ci) 
            RETURNS DECIMAL(12,2)
            DETERMINISTIC
            READS SQL DATA
            BEGIN
                DECLARE v_base_price DECIMAL(12,2);
                DECLARE v_discount DECIMAL(12,2);
                DECLARE v_final_price DECIMAL(12,2);
                
                -- Ambil harga dasar produk
                SELECT price INTO v_base_price FROM products WHERE product_id = p_product_id LIMIT 1;
                
                -- Default diskon 0
                SET v_discount = 0;
                
                -- Cek apakah ada promo aktif untuk produk ini
                SELECT IFNULL(MAX(pr.discount_value), 0) INTO v_discount
                FROM promo_rules pr
                JOIN promos p ON pr.promo_id = p.promo_id
                WHERE pr.product_id = p_product_id
                  AND p.active = 1
                  AND NOW() BETWEEN p.start_date AND IFNULL(p.end_date, '2099-12-31');
                  
                -- Hitung Final Price
                SET v_final_price = v_base_price - v_discount;
                
                -- Safety check: Harga tidak boleh minus
                IF v_final_price < 0 THEN
                    SET v_final_price = 0;
                END IF;
                
                RETURN v_final_price;
            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP FUNCTION IF EXISTS fn_get_discounted_price");
    }
};
