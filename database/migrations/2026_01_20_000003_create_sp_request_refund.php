`   <?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Stored Procedure `sp_request_refund`
     * 
     * **Deskripsi:**
     * Menangani pengajuan refund secara atomik. Otomatis generate ID refund, validasi duplikat,
     * dan menyimpan bukti (evidence) yang dikirim dalam format JSON.
     * 
     * **Parameter:**
     * @param BIGINT p_user_id       ID User pengaju.
     * @param VARCHAR p_order_id     ID Order yang bermasalah.
     * @param TEXT p_reason          Alasan refund.
     * @param JSON p_evidence_json   Array JSON bukti [{file_path, file_type}].
     * 
     * **Validasi:**
     * - Order harus berstatus 'shipped'.
     * - Tidak boleh ada refund sebelumnya untuk orderID ini.
     */
    public function up(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_request_refund");

        DB::unprepared("
            CREATE PROCEDURE sp_request_refund(
                IN p_user_id BIGINT,
                IN p_order_id VARCHAR(50) COLLATE utf8mb4_unicode_ci,
                IN p_reason TEXT,
                IN p_evidence_json JSON
            )
            BEGIN
                DECLARE v_order_status VARCHAR(20) COLLATE utf8mb4_unicode_ci;
                DECLARE v_existing_count INT;
                DECLARE v_new_refund_id VARCHAR(50) COLLATE utf8mb4_unicode_ci;
                DECLARE v_last_num INT;
                
                DECLARE v_index INT DEFAULT 0;
                DECLARE v_total_items INT;
                DECLARE v_evidence_item JSON;
                DECLARE v_file_path TEXT;
                DECLARE v_file_type VARCHAR(20) COLLATE utf8mb4_unicode_ci;
                
                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    ROLLBACK;
                    RESIGNAL;
                END;

                START TRANSACTION;
                
                -- 1. Validasi Order Status
                SELECT status INTO v_order_status 
                FROM orders WHERE order_id = p_order_id AND user_id = p_user_id 
                LIMIT 1;
                
                IF v_order_status IS NULL THEN
                     SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order tidak ditemukan atau bukan milik Anda.';
                END IF;

                IF v_order_status <> 'shipped' THEN
                     SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Refund hanya dapat diajukan untuk pesanan yang sedang dikirim.';
                END IF;
                
                -- 2. Validasi Duplikat
                SELECT COUNT(*) INTO v_existing_count FROM refunds WHERE order_id = p_order_id;
                IF v_existing_count > 0 THEN
                     SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Refund sudah pernah diajukan untuk pesanan ini.';
                END IF;
                
                -- 3. Generate ID (REF-001, dst)
                -- Gunakan CAST untuk mengambil angka di belakang 'REF-'
                SELECT IFNULL(MAX(CAST(SUBSTRING(refund_id, 5) AS UNSIGNED)), 0) INTO v_last_num FROM refunds;
                SET v_new_refund_id = CONCAT('REF-', LPAD(v_last_num + 1, 3, '0'));
                
                -- 4. Insert ke Refunds
                INSERT INTO refunds (refund_id, user_id, order_id, reason_refund, status, created_at, updated_at)
                VALUES (v_new_refund_id, p_user_id, p_order_id, p_reason, 'pending', NOW(), NOW());
                
                -- 5. Insert Evidence (Looping JSON)
                SET v_total_items = JSON_LENGTH(p_evidence_json);
                WHILE v_index < v_total_items DO
                    SET v_evidence_item = JSON_EXTRACT(p_evidence_json, CONCAT('$[', v_index, ']'));
                    
                    SET v_file_path = JSON_UNQUOTE(JSON_EXTRACT(v_evidence_item, '$.file_path'));
                    SET v_file_type = JSON_UNQUOTE(JSON_EXTRACT(v_evidence_item, '$.file_type'));
                    
                    INSERT INTO refund_evidences (refund_id, file_path, file_type, created_at, updated_at)
                    VALUES (v_new_refund_id, v_file_path, v_file_type, NOW(), NOW());
                    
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
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_request_refund");
    }
};
