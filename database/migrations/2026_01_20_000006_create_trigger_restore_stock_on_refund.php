<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Trigger `trg_restore_stock_on_refund`
     * 
     * **Deskripsi:**
     * Trigger ini mengembalikan stok produk ketika admin menyetujui refund (status berubah menjadi 'approved').
     * Stok yang dikembalikan sesuai dengan jumlah barang yang dibeli dalam order tersebut.
     * 
     * **Event Pemicu:**
     * - AFTER UPDATE on table `refunds`.
     * 
     * **Logika:**
     * 1. Cek apakah status refund berubah dari selain 'approved' menjadi 'approved'.
     * 2. Jika iya, ambil semua item dari `order_items` untuk order yang di-refund.
     * 3. Untuk setiap item, tambahkan kembali `stock_qty` di tabel `products`.
     * 4. Trigger `trg_log_stock_change` akan otomatis mencatat pengembalian stok ini.
     * 
     * **Variabel Pendukung (Session Variables):**
     * - `@auth_user_id`: ID admin yang approve refund (set di Controller).
     * - `@stock_ref`: Referensi untuk log (format: 'Refund REF-XXX Approved').
     */
    public function up(): void
    {
        DB::unprepared("DROP TRIGGER IF EXISTS trg_restore_stock_on_refund");

        DB::unprepared("
            CREATE TRIGGER trg_restore_stock_on_refund
            AFTER UPDATE ON refunds
            FOR EACH ROW
            BEGIN
                DECLARE done INT DEFAULT FALSE;
                DECLARE v_product_id VARCHAR(50) COLLATE utf8mb4_unicode_ci;
                DECLARE v_qty INT;
                
                -- Cursor untuk loop order_items dari order yang di-refund
                DECLARE item_cursor CURSOR FOR 
                    SELECT product_id, quantity 
                    FROM order_items 
                    WHERE order_id = NEW.order_id;
                    
                DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
                
                -- Hanya jalan jika status berubah menjadi 'approved'
                IF OLD.status != 'approved' AND NEW.status = 'approved' THEN
                    
                    -- Set referensi untuk audit log (digunakan oleh trg_log_stock_change)
                    SET @stock_ref = CONCAT('Refund ', NEW.refund_id, ' Approved');
                    
                    -- Loop semua item di order yang di-refund
                    OPEN item_cursor;
                    
                    read_loop: LOOP
                        FETCH item_cursor INTO v_product_id, v_qty;
                        IF done THEN
                            LEAVE read_loop;
                        END IF;
                        
                        -- Kembalikan stok produk
                        UPDATE products
                        SET stock_qty = stock_qty + v_qty,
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
        DB::unprepared("DROP TRIGGER IF EXISTS trg_restore_stock_on_refund");
    }
};
