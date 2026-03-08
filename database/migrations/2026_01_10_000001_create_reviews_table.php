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
        Schema::dropIfExists('reviews');

        Schema::create('reviews', function (Blueprint $table) {
            $table->uuid('review_id')->primary(); // Use UUID for consistency with other ID types if mostly strings, but generic string(50) is fine if matched. Let's stick to string(50) as per file or UUID if I see others using it. The file used string(50).
            
            $table->unsignedBigInteger('user_id'); 
            $table->string('product_id', 50);
            $table->string('order_id', 50); 
            
            $table->integer('rating')->unsigned(); 
            $table->text('comment')->nullable();
            $table->json('images')->nullable(); // Stores array of image paths
            $table->string('video')->nullable(); // Video path
            $table->timestamps();
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->foreign('user_id')->references('user_id')->on('users')->onDelete('cascade');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->foreign('product_id')->references('product_id')->on('products')->onDelete('cascade');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->foreign('order_id')->references('order_id')->on('orders')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
