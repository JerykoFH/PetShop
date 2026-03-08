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
        Schema::create('refund_evidences', function (Blueprint $table) {
            $table->id();
            // Refund ID string type string(50) to match refunds table
            $table->string('refund_id', 50);
            $table->foreign('refund_id')->references('refund_id')->on('refunds')->cascadeOnDelete();
            
            $table->string('file_path');
            $table->enum('file_type', ['photo', 'video']); // photo or video
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('refund_evidences');
    }
};
