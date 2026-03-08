<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Perhatikan: Kita tambahkan CHARSET & COLLATE agar cocok dengan tabel Laravel
        $procedure = "
            CREATE PROCEDURE sp_set_promo_status(
                IN p_promo_id VARCHAR(50) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
                IN p_is_active BOOLEAN,
                IN p_manager_id BIGINT
            )
            BEGIN
                UPDATE promos 
                SET 
                    active = p_is_active,
                    user_id = p_manager_id,
                    updated_at = NOW()
                WHERE promo_id = p_promo_id;
            END
        ";

        // Hapus dulu jika ada (untuk reset), lalu buat baru
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_set_promo_status");
        DB::unprepared($procedure);
    }

    public function down(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_set_promo_status");
    }
};