<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * ## KAMUS DATA: Stored Procedure `sp_get_product_performance`
     * 
     * **Deskripsi:**
     * Menghasilkan laporan analitik penjualan produk. Menggabungkan logika filtering dinamis
     * (berdasarkan tanggal, kategori, dan pencarian) ke dalam satu prosedur.
     * 
     * **Parameter:**
     * @param DATE p_start_date      Tanggal awal filter (opsional/NULL).
     * @param DATE p_end_date        Tanggal akhir filter (opsional/NULL).
     * @param INT p_category_id      ID Kategori (opsional/NULL).
     * @param VARCHAR p_search       Keyword pencarian nama/ID produk (opsional/NULL).
     * 
     * **Logic:**
     * - Jika p_start_date/p_end_date diisi, hitung total sold & revenue hanya dari Order di range tsb.
     * - Jika NULL, hitung dari semua history (menggunakan View atau tabel utama).
     */
    public function up(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_get_product_performance");

        DB::unprepared("
            CREATE PROCEDURE sp_get_product_performance(
                IN p_start_date DATE,
                IN p_end_date DATE,
                IN p_category_id INT,
                IN p_search VARCHAR(255) COLLATE utf8mb4_unicode_ci
            )
            BEGIN
                -- Jika search kosong, jadikan NULL agar query lebih bersih di logic IFNULL
                IF p_search = '' THEN SET p_search = NULL; END IF;

                -- Query Utama
                SELECT 
                    p.product_id,
                    p.name,
                    p.price,
                    -- Logika Total Sold: Jika tanggal difilter, hitung dari subquery filtered_oi
                    IFNULL(SUM(filtered_oi.quantity), 0) as total_sold,
                    IFNULL(SUM(filtered_oi.quantity * filtered_oi.price_each), 0) as total_revenue
                FROM products p
                
                -- JOIN ke Order Items yang sudah difilter Tanggal & Status
                LEFT JOIN (
                    SELECT oi.product_id, oi.quantity, oi.price_each
                    FROM order_items oi
                    JOIN orders o ON oi.order_id = o.order_id
                    WHERE o.status = 'completed'
                    AND (p_start_date IS NULL OR DATE(o.created_at) >= p_start_date)
                    AND (p_end_date IS NULL OR DATE(o.created_at) <= p_end_date)
                ) AS filtered_oi ON p.product_id = filtered_oi.product_id
                
                -- JOIN ke Kategori (hanya jika filter kategori aktif)
                -- Kita gunakan LEFT JOIN dan WHERE untuk filter
                LEFT JOIN product_categories pc ON p.product_id = pc.product_id
                
                WHERE 1=1
                -- Filter Kategori
                AND (p_category_id IS NULL OR pc.category_id = p_category_id)
                -- Filter Pencarian
                AND (p_search IS NULL OR (p.name LIKE CONCAT('%', p_search, '%') OR p.product_id LIKE CONCAT('%', p_search, '%')))
                
                GROUP BY p.product_id, p.name, p.price
                ORDER BY total_sold DESC;

            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared("DROP PROCEDURE IF EXISTS sp_get_product_performance");
    }
};
