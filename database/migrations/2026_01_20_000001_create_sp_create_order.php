<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Stored Procedure `sp_create_order`
     * 
     * **Deskripsi:**
     * Prosedur ini menangani pembuatan pesanan baru secara transaksional. Semua proses (simpan order, 
     * simpan item, dan potong stok) dilakukan sekaligus. Jika satu gagal, semua batal.
     * 
     * **Parameter Input:**
     * @param VARCHAR  p_order_id        ID Unik Pesanan (format: ORD-XXX).
     * @param BIGINT   p_user_id         ID User yang membeli.
     * @param DECIMAL  p_total_amount    Biaya pengiriman.
     * @param DECIMAL  p_final_amount    Total tagihan akhir.
     * @param TEXT     p_shipping_address Alamat lengkap pengiriman.
     * @param TEXT     p_payment_url     Link invoice (Xendit).
     * @param JSON     p_items_json      Array JSON item belanja [{product_id, quantity, price, subtotal}].
     * @param CHAR     p_promo_id        Kode Promo (opsional, bisa NULL).
     * 
     * **Aksi Database:**
     * 1. INSERT ke tabel `orders`.
     * 2. LOOP data JSON `p_items_json`.
     * 3. INSERT ke tabel `order_items` untuk setiap item.
     * 4. UPDATE tabel `products`, kurangi `stock_qty`.
     */
    public function up(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_create_order");

        DB::unprepared("
            CREATE PROCEDURE sp_create_order(
                IN p_order_id VARCHAR(50) COLLATE utf8mb4_unicode_ci,
                IN p_user_id BIGINT,
                IN p_gross_amount DECIMAL(12,2),
                IN p_shipping_cost DECIMAL(12,2),
                IN p_final_amount DECIMAL(12,2),
                IN p_shipping_address TEXT,
                IN p_payment_url TEXT,
                IN p_items_json JSON,
                IN p_promo_id VARCHAR(50) COLLATE utf8mb4_unicode_ci
            )
            BEGIN
                DECLARE v_index INT DEFAULT 0;
                DECLARE v_total_items INT;
                DECLARE v_item_data JSON;
                
                DECLARE v_product_id VARCHAR(50) COLLATE utf8mb4_unicode_ci;
                DECLARE v_qty INT;
                DECLARE v_price DECIMAL(12,2);
                DECLARE v_subtotal DECIMAL(12,2);
                DECLARE v_order_item_id VARCHAR(50) COLLATE utf8mb4_unicode_ci;
                
                -- Error Handler: Rollback jika ada error SQL
                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    ROLLBACK;
                    RESIGNAL; -- Lempar error ke aplikasi (Laravel)
                END;

                START TRANSACTION;
                
                -- 1. Simpan Header Pesanan
                INSERT INTO orders (
                    order_id, user_id, promo_id, total_amount, shipping_cost, 
                    final_amount, status, shipping_address, payment_url, 
                    order_date, created_at, updated_at
                ) VALUES (
                    p_order_id, p_user_id, p_promo_id, p_gross_amount, p_shipping_cost,
                    p_final_amount, 'pending', p_shipping_address, p_payment_url,
                    NOW(), NOW(), NOW()
                );
                
                -- 2. Proses Item (Looping JSON)
                SET v_total_items = JSON_LENGTH(p_items_json);
                
                WHILE v_index < v_total_items DO
                    -- Ambil object ke-i dari array JSON
                    SET v_item_data = JSON_EXTRACT(p_items_json, CONCAT('$[', v_index, ']'));
                    
                    -- Parsing value dari JSON
                    SET v_product_id = JSON_UNQUOTE(JSON_EXTRACT(v_item_data, '$.product_id'));
                    SET v_qty = JSON_EXTRACT(v_item_data, '$.quantity');
                    SET v_price = JSON_EXTRACT(v_item_data, '$.price');
                    SET v_subtotal = JSON_EXTRACT(v_item_data, '$.subtotal');
                    
                    -- Generate ID Item: ORD-001-01, ORD-001-02, dst (dengan lpad manual)
                    SET v_order_item_id = CONCAT(p_order_id, '-', LPAD(v_index + 1, 2, '0'));
                    
                    -- Simpan Item
                    INSERT INTO order_items (
                        order_item_id, order_id, product_id, quantity, price_each, subtotal
                    ) VALUES (
                        v_order_item_id, p_order_id, v_product_id, v_qty, v_price, v_subtotal
                    );
                    
                    SET v_index = v_index + 1;
                END WHILE;
                
                COMMIT;
            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_create_order");
    }
};
