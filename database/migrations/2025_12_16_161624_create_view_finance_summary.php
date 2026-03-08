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
        DB::statement("DROP VIEW IF EXISTS view_finance_summary");
        DB::statement("
            CREATE VIEW view_finance_summary AS
            SELECT
                ORDERS.order_id,
                ORDERS.order_date,
                ORDERS.total_amount AS gross_sales_amount,       
                ORDERS.final_amount AS net_sales_amount,          
                ORDERS.shipping_cost,
                ORDERS.status AS order_status,
                PAYMENTS.payment_status,
                PAYMENTS.paid_at,
                PAYMENTS.amount AS payment_amount,
                PAYMENTS.method AS payment_method,
                REFUNDS.refund_id,
                REFUNDS.reason_refund,
                CASE WHEN REFUNDS.refund_id IS NOT NULL THEN 'Yes' ELSE 'No' END AS is_refunded,
                ORDERS.final_amount - COALESCE(PAYMENTS.amount, 0) AS payment_difference 
            FROM
                ORDERS
            LEFT JOIN
                PAYMENTS ON ORDERS.order_id = PAYMENTS.order_id
            LEFT JOIN
                REFUNDS ON ORDERS.order_id = REFUNDS.order_id;
                    ");
    }

    public function down(): void
    {
        // Menghapus View saat rollback
        DB::statement("DROP VIEW IF EXISTS view_finance_summary");
    }
};