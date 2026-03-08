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
        // Hapus trigger lama jika ada (Best Practice untuk menghindari error 'already exists')
        DB::unprepared('DROP TRIGGER IF EXISTS update_order_status_after_payment');

        $sql = "
        CREATE TRIGGER update_order_status_after_payment
        AFTER UPDATE ON PAYMENTS
        FOR EACH ROW
        BEGIN
            IF NEW.payment_status = 'paid' AND OLD.payment_status != 'paid' THEN
            
                UPDATE ORDERS 
                SET status = 'processing',
                    updated_at = NOW() 
                WHERE order_id = NEW.order_id;
                
            END IF;
        END
        ";

        DB::unprepared($sql);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared('DROP TRIGGER IF EXISTS update_order_status_after_payment');
    }
};