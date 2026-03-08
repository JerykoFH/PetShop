<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Trigger `trg_log_stock_change`
     * 
     * **Deskripsi:**
     * Trigger ini berfungsi sebagai "Pencatat Otomatis" (Automatic Logger). Setiap kali jumlah stok 
     * di tabel `products` berubah, trigger ini akan membuat laporan di tabel `stock_movements`.
     * Ini menjamin data history stok selalu akurat tanpa perlu coding manual di Controller.
     * 
     * **Event Pemicu:**
     * - AFTER UPDATE on table `products`.
     * 
     * **Logika:**
     * 1. Cek apakah `stock_qty` baru beda dengan `stock_qty` lama.
     * 2. Jika beda, hitung selisihnya (`diff`).
     * 3. Tentukan tipe: 
     *    - Bertambah (+) -> type = 'in'
     *    - Berkurang (-) -> type = 'out'
     * 4. INSERT ke `stock_movements`.
     * 
     * **Variabel Pendukung (Session Variables):**
     * Trigger tidak tahu siapa yang login di Laravel. Kita pakai variabel MySQL:
     * - `@auth_user_id`: ID user yang melakukan aksi (Wajib di-set di Controller).
     * - `@stock_ref`: Catatan referensi (cth: 'Order #123' atau 'Restock').
     */
    public function up(): void
    {
        DB::unprepared("DROP TRIGGER IF EXISTS trg_log_stock_change");

        DB::unprepared("
            CREATE TRIGGER trg_log_stock_change
            AFTER UPDATE ON products
            FOR EACH ROW
            BEGIN
                DECLARE v_diff INT;
                DECLARE v_type ENUM('in', 'out');
                DECLARE v_user_id BIGINT;
                DECLARE v_ref VARCHAR(255);
                
                -- Hanya jalan jika stok berubah
                IF NEW.stock_qty <> OLD.stock_qty THEN
                    
                    -- Hitung selisih
                    IF NEW.stock_qty > OLD.stock_qty THEN
                        SET v_diff = NEW.stock_qty - OLD.stock_qty;
                        SET v_type = 'in';
                    ELSE
                        SET v_diff = OLD.stock_qty - NEW.stock_qty;
                        SET v_type = 'out';
                    END IF;
                    
                    -- Ambil info User & Ref dari Session (diset via Laravel DB::statement)
                    -- Jika null, pakai nilai default 'System'
                    SET v_user_id = @auth_user_id; 
                    SET v_ref = IFNULL(@stock_ref, 'System Update');
                    
                    -- Generate Movement ID: MOVE-YYYYMM#### (contoh: MOVE-26010001)
                    SET @move_prefix = CONCAT('MOVE-', DATE_FORMAT(NOW(), '%y%m'));
                    SET @move_seq = (
                        SELECT IFNULL(MAX(CAST(SUBSTRING(movement_id, 10) AS UNSIGNED)), 0) + 1
                        FROM stock_movements
                        WHERE movement_id LIKE CONCAT(@move_prefix, '%')
                    );
                    SET @new_move_id = CONCAT(@move_prefix, LPAD(@move_seq, 4, '0'));
                    
                    -- Catat ke history
                    INSERT INTO stock_movements (
                        movement_id, product_id, movement_type, quantity, user_id, reference, created_at
                    ) VALUES (
                        @new_move_id, NEW.product_id, v_type, v_diff, v_user_id, v_ref, NOW()
                    );
                    
                END IF;
            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP TRIGGER IF EXISTS trg_log_stock_change");
    }
};
