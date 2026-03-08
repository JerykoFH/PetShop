<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Kita tambahkan kolom tracking_number
            // Pakai nullable() karena pas order baru dibuat, resinya pasti belum ada (null)
            $table->string('tracking_number')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Jangan lupa perintah hapusnya untuk rollback
            $table->dropColumn('tracking_number');
        });
    }
};