<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Trigger `trg_deduct_stock_on_ship`
     * 
     * **Deskripsi:**
     * Trigger ini mengurangi stok produk HANYA ketika admin mengirim pesanan (status berubah menjadi 'shipped').
     * Stok TIDAK dikurangi saat checkout, sehingga stok tetap tersedia untuk pembeli lain sampai barang benar-benar dikirim.
     * 
     * **Event Pemicu:**
     * - AFTER UPDATE on table `orders`.
     * 
     * **Logika:**
     * 1. Cek apakah status order berubah dari selain 'shipped' menjadi 'shipped'.
     * 2. Jika iya, ambil semua item dari `order_items` untuk order tersebut.
     * 3. Untuk setiap item, kurangi `stock_qty` di tabel `products`.
     * 4. Trigger `trg_log_stock_change` akan otomatis mencatat perubahan stok ini.
     * 
     * **Variabel Pendukung (Session Variables):**
     * - `@auth_user_id`: ID admin yang mengubah status (set di Controller).
     * - `@stock_ref`: Referensi untuk log (format: 'Order ORD-XXX Shipped').
     */
    public function up(): void
    {
        DB::unprepared("DROP TRIGGER IF EXISTS trg_deduct_stock_on_ship");

        DB::unprepared("
            CREATE TRIGGER trg_deduct_stock_on_ship
            AFTER UPDATE ON orders
            FOR EACH ROW
            BEGIN
                DECLARE done INT DEFAULT FALSE;
                DECLARE v_product_id VARCHAR(50) COLLATE utf8mb4_unicode_ci;
                DECLARE v_qty INT;
                
                -- Cursor untuk loop order_items
                DECLARE item_cursor CURSOR FOR 
                    SELECT product_id, quantity 
                    FROM order_items 
                    WHERE order_id = NEW.order_id;
                    
                DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
                
                -- Hanya jalan jika status berubah menjadi 'shipped'
                IF OLD.status != 'shipped' AND NEW.status = 'shipped' THEN
                    
                    -- Set referensi untuk audit log (digunakan oleh trg_log_stock_change)
                    SET @stock_ref = CONCAT('Order ', NEW.order_id, ' Shipped');
                    
                    -- Loop semua item di order ini
                    OPEN item_cursor;
                    
                    read_loop: LOOP
                        FETCH item_cursor INTO v_product_id, v_qty;
                        IF done THEN
                            LEAVE read_loop;
                        END IF;
                        
                        -- Kurangi stok produk
                        UPDATE products
                        SET stock_qty = stock_qty - v_qty,
                            updated_at = NOW()
                        WHERE product_id = v_product_id;
                        
                    END LOOP;
                    
                    CLOSE item_cursor;
                    
                END IF;
            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP TRIGGER IF EXISTS trg_deduct_stock_on_ship");
    }
};
