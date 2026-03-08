<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {

        // 1. Drop Tables 
        // Kita juga harus drop trigger dulu kalau ada dependensi, tapi drop table biasanya aman
        Schema::dropIfExists('stock_movements');

        // 2. Buat Tabel Sesuai ERD: movement_id sebagai Primary Key (STRING)
        Schema::create('stock_movements', function (Blueprint $table) {
            // Primary Key: movement_id (String, Manual)
            $table->string('movement_id', 50)->primary();

            $table->string('product_id', 50);
            $table->foreignId('user_id')->nullable();

            $table->string('movement_type', 50)->nullable();
            $table->string('created_by')->nullable();
            $table->integer('quantity');
            $table->string('reference')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });


        // 3. Update Trigger 
        // Karena movement_id sekarang manual (bukan auto-generated), 
        // Trigger HARUS generate movement_id sendiri

        DB::unprepared("DROP TRIGGER IF EXISTS trg_log_new_product");
        DB::unprepared("
            CREATE TRIGGER trg_log_new_product
            AFTER INSERT ON products
            FOR EACH ROW
            BEGIN
                DECLARE v_last_id VARCHAR(50);
                DECLARE v_next_num INT DEFAULT 1;
                DECLARE v_new_id VARCHAR(50);
                DECLARE v_ym VARCHAR(4);
                
                SET v_ym = DATE_FORMAT(NOW(), '%y%m');

                IF NEW.stock_qty > 0 THEN
                    -- Generate ID: MOVE-YYMMxxxx
                    -- Force collation for LIKE comparison
                    SET v_last_id = (
                        SELECT movement_id 
                        FROM stock_movements 
                        WHERE movement_id LIKE CONCAT('MOVE-', v_ym, '%') COLLATE utf8mb4_unicode_ci
                        ORDER BY LENGTH(movement_id) DESC, movement_id DESC 
                        LIMIT 1
                    );

                    IF v_last_id IS NOT NULL THEN
                         -- Use IFNULL to prevent NULL propagation
                         SET v_next_num = IFNULL(CAST(SUBSTRING(v_last_id, 10) AS UNSIGNED), 0) + 1;
                    END IF;
                    
                    SET v_new_id = CONCAT('MOVE-', v_ym, LPAD(v_next_num, 4, '0'));

                    INSERT INTO stock_movements (
                        movement_id, product_id, user_id, movement_type, 
                        created_by, quantity, reference, created_at
                    )
                    VALUES (
                        v_new_id,
                        NEW.product_id, 
                        @auth_user_id, 
                        'in', 
                        IFNULL(@auth_user_name, 'System / Initial'), 
                        NEW.stock_qty, 
                        'Initial Stock', 
                        NOW()
                    );
                END IF;
            END
        ");

        /*
         * TRIGGER INI SUDAH DIPINDAHKAN KE: 2026_01_20_000002_create_trigger_log_stock_change.php
         * JANGAN AKTIFKAN LAGI UNTUK MENGHINDARI DUPLIKASI!
         */
        // DB::unprepared("DROP TRIGGER IF EXISTS trg_log_stock_change");
        // DB::unprepared("
        //     CREATE TRIGGER trg_log_stock_change
        //     AFTER UPDATE ON products
        //     FOR EACH ROW
        //     BEGIN
        //         DECLARE v_qty_diff INT;
        //         DECLARE v_type VARCHAR(10);
        //         DECLARE v_last_id VARCHAR(50);
        //         DECLARE v_next_num INT DEFAULT 1;
        //         DECLARE v_new_id VARCHAR(50);
        //         DECLARE v_ym VARCHAR(4);
        //         
        //         SET v_ym = DATE_FORMAT(NOW(), '%y%m');
        //         
        //         IF OLD.stock_qty <> NEW.stock_qty THEN
        //             SET v_qty_diff = NEW.stock_qty - OLD.stock_qty;
        //             
        //             IF v_qty_diff > 0 THEN
        //                 SET v_type = 'in';
        //             ELSE
        //                 SET v_type = 'out';
        //                 SET v_qty_diff = ABS(v_qty_diff);
        //             END IF;
        //
        //             -- Generate ID: MOVE-YYMMxxxx
        //             -- Force collation for LIKE comparison
        //             SET v_last_id = (
        //                 SELECT movement_id 
        //                 FROM stock_movements 
        //                 WHERE movement_id LIKE CONCAT('MOVE-', v_ym, '%') COLLATE utf8mb4_unicode_ci
        //                 ORDER BY LENGTH(movement_id) DESC, movement_id DESC 
        //                 LIMIT 1
        //             );
        //
        //             IF v_last_id IS NOT NULL THEN
        //                 SET v_next_num = IFNULL(CAST(SUBSTRING(v_last_id, 10) AS UNSIGNED), 0) + 1;
        //             END IF;
        //             
        //             SET v_new_id = CONCAT('MOVE-', v_ym, LPAD(v_next_num, 4, '0'));
        //
        //             INSERT INTO stock_movements (
        //                 movement_id, product_id, user_id, movement_type, 
        //                 created_by, quantity, reference, created_at
        //             )
        //             VALUES (
        //                 v_new_id,
        //                 NEW.product_id, 
        //                 @auth_user_id,
        //                 v_type, 
        //                 @auth_user_name,
        //                 v_qty_diff, 
        //                 IFNULL(@stock_ref, 'Stock Update'),
        //                 NOW()
        //             );
        //         END IF;
        //     END
        // ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop trigger dan table
        DB::unprepared("DROP TRIGGER IF EXISTS trg_log_stock_change");
        DB::unprepared("DROP TRIGGER IF EXISTS trg_log_new_product");
        Schema::dropIfExists('stock_movements');
    }
};
