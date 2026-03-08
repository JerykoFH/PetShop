<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ==========================================
        // 1. AREA KATALOG (PK = STRING)
        // ==========================================

        // 3. CATEGORIES
        Schema::create('categories', function (Blueprint $table) {
            // PK String (Contoh: "CAT-FOOD")
            $table->string('category_id', 50)->primary(); 
            $table->string('category_name', 200);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // 4. PRODUCTS
        Schema::create('products', function (Blueprint $table) {
            // PK String (Contoh: "PRCT-001")
            $table->string('product_id', 50)->primary(); 
            
            // SKU boleh dihapus kalau product_id sudah jadi kode unik, 
            // tapi kalau mau disimpan juga boleh.
            $table->string('stock_keeping_unit', 100)->unique()->nullable(); 
            
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2)->default(0.00);
            $table->integer('stock_qty')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        // 5. PRODUCT_IMAGES
        Schema::create('product_images', function (Blueprint $table) {
            $table->id('image_id'); // Gambar biarkan ID angka saja biar gampang
            
            // Relasi ke Product (Harus String)
            $table->string('product_id', 50);
            $table->foreign('product_id')->references('product_id')->on('products')->cascadeOnDelete();
            
            $table->string('image_url', 1000);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        // 6. PRODUCT_CATEGORIES (Pivot)
        Schema::create('product_categories', function (Blueprint $table) {
            // Kunci Tamu String semua
            $table->string('product_id', 50);
            $table->foreign('product_id')->references('product_id')->on('products')->cascadeOnDelete();
            
            $table->string('category_id', 50);
            $table->foreign('category_id')->references('category_id')->on('categories')->cascadeOnDelete();
            
            $table->primary(['product_id', 'category_id']);
        });

        // 7. DELIVERY_SERVICES
        Schema::create('delivery_services', function (Blueprint $table) {
            // PK String (Contoh: "JNE-REG")
            $table->string('service_id', 50)->primary();
            $table->string('name');
            $table->string('service_type', 100)->nullable();
            $table->string('status', 50)->default('active');
            $table->timestamps();
        });

        // ==========================================
        // 2. AREA PROMO (Relasi ke User = Angka)
        // ==========================================

        // 8. PROMOS
        Schema::create('promos', function (Blueprint $table) {
            // PK String (Contoh: "PRM-DES-25")
            $table->string('promo_id', 50)->primary();

            // Relasi ke User (INGAT: User tetap Angka/ForeignId)
            $table->foreignId('user_id')->nullable()->constrained('users', 'user_id')->nullOnDelete(); 
            
            $table->string('promo_name');
            $table->string('promo_type', 100)->nullable();
            $table->boolean('active')->default(true);
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->timestamps();
        });

        // 9. PROMO_RULES
        Schema::create('promo_rules', function (Blueprint $table) {
            $table->id('rule_id'); 
            
            // Relasi ke Promo (String)
            $table->string('promo_id', 50);
            $table->foreign('promo_id')->references('promo_id')->on('promos')->cascadeOnDelete();
            
            // --- BAGIAN INI YANG DIUBAH ---
            // Tambahkan ->nullable() agar bisa bernilai NULL untuk promo global
            $table->string('product_id', 50)->nullable(); 
            // -----------------------------

            $table->foreign('product_id')->references('product_id')->on('products')->cascadeOnDelete();
            
            $table->decimal('min_purchase', 12, 2)->default(0.00);
            $table->decimal('discount_value', 12, 2)->default(0.00);
            $table->timestamps();
        });

        // ==========================================
        // 3. AREA KERANJANG
        // ==========================================

        // 10. CART
        Schema::create('carts', function (Blueprint $table) { 
            // PK String (Contoh: "CRT-USER1-001")
            $table->string('cart_id', 50)->primary();
            
            // Relasi ke User (Angka)
            $table->foreignId('user_id')->constrained('users', 'user_id')->cascadeOnDelete();
            
            $table->string('promo_id', 50)->nullable(); 
            
            $table->foreign('promo_id')->references('promo_id')->on('promos')->nullOnDelete();
            // ---------------------

            $table->string('status', 50)->default('active');
            $table->timestamps();
        });

        // 11. CART_ITEM
        Schema::create('cart_items', function (Blueprint $table) { // Saya ganti plural 'cart_items'
            $table->id('cart_item_id'); // Item ID angka saja
            
            // Relasi ke Cart (String)
            $table->string('cart_id', 50);
            $table->foreign('cart_id')->references('cart_id')->on('carts')->cascadeOnDelete();
            
            // Relasi ke Product (String)
            $table->string('product_id', 50);
            $table->foreign('product_id')->references('product_id')->on('products')->onDelete('restrict');
            
            $table->integer('quantity')->default(1);
            $table->decimal('subtotal', 12, 2);
            $table->timestamp('created_at')->useCurrent();
        });

        // ==========================================
        // 4. AREA TRANSAKSI (ORDERS)
        // ==========================================

        // 12. ORDERS
        Schema::create('orders', function (Blueprint $table) {
            // PK String (Contoh: "INV/2025/XII/001")
            $table->string('order_id', 50)->primary();
            
            // Relasi ke Promo (String)
            $table->string('promo_id', 50)->nullable();
            $table->foreign('promo_id')->references('promo_id')->on('promos')->nullOnDelete();
            
            // Relasi ke User (Angka - KARENA USER ID ANGKA)
            $table->foreignId('user_id')->constrained('users', 'user_id')->onDelete('restrict');
            
            $table->decimal('total_amount', 12, 2)->default(0.00);
            $table->decimal('final_amount', 12, 2)->default(0.00);
            $table->decimal('shipping_cost', 12, 2)->default(0.00);
            $table->timestamp('order_date')->useCurrent();
            $table->string('status', 100)->default('pending');
            $table->text('shipping_address')->nullable();
            $table->timestamps();
        });

        // 13. ORDER_ITEMS
        Schema::create('order_items', function (Blueprint $table) {
            $table->string('order_item_id', 50)->primary();
            
            // Relasi ke Order (String)
            $table->string('order_id', 50);
            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
            
            // Relasi ke Product (String)
            $table->string('product_id', 50);
            $table->foreign('product_id')->references('product_id')->on('products')->onDelete('restrict');
            
            $table->decimal('price_each', 12, 2);
            $table->integer('quantity')->default(1);
            $table->decimal('subtotal', 12, 2);
        });

        // 14. PAYMENTS
        Schema::create('payments', function (Blueprint $table) {
            // PK String (Contoh: "PAY-001")
            $table->string('payment_id', 50)->primary();
            
            // Relasi ke Order (String)
            $table->string('order_id', 50);
            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
            
            $table->decimal('amount', 12, 2);
            $table->string('method', 100)->nullable();
            $table->string('payment_status', 100)->nullable();
            $table->string('transaction_ref')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });

        // 15. REFUND
        Schema::create('refunds', function (Blueprint $table) {
            // PK String
            $table->string('refund_id', 50)->primary();
            
            // Relasi User (Angka)
            $table->foreignId('user_id')->nullable()->constrained('users', 'user_id')->nullOnDelete();
            
            // Relasi Order (String)
            $table->string('order_id', 50);
            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete(); // Hapus unique jika 1 order bisa refund berkali2 (parsial)
            
            $table->text('reason_refund')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->nullable();
        });

        // 16. SHIPMENTS
        Schema::create('shipments', function (Blueprint $table) {
            // PK String (Contoh: "SHP-001")
            $table->string('shipment_id', 50)->primary();
            
            // Relasi Order (String)
            $table->string('order_id', 50);
            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
            
            // Relasi Service (String)
            $table->string('service_id', 50)->nullable();
            $table->foreign('service_id')->references('service_id')->on('delivery_services')->nullOnDelete();
            
            $table->string('tracking_number')->nullable();
            $table->timestamp('pickup_time')->nullable();
            $table->timestamp('delivered_time')->nullable();
            $table->text('notes')->nullable();
            $table->string('status', 100)->default('pending');
            $table->decimal('shipping_cost', 12, 2)->default(0.00);
            $table->timestamps();
        });

        // 17. ORDER_STATUS_HISTORY
        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id('status_history_id'); // History ID angka saja
            
            // Relasi Order (String)
            $table->string('order_id', 50);
            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
            
            // Relasi User (Angka)
            $table->foreignId('user_id')->nullable()->constrained('users', 'user_id')->nullOnDelete();
            
            $table->string('old_status', 100)->nullable();
            $table->string('new_status', 100)->nullable();
            $table->timestamp('changed_at')->useCurrent();
            
            // Changed By User (Angka)
            $table->foreignId('changed_by')->nullable()->constrained('users', 'user_id')->nullOnDelete();
        });

        // 18. STOCK MOVEMENTS
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->string('movement_id', 50)->primary();
            
            // Relasi Product (String)
            $table->string('product_id', 50);
            $table->foreign('product_id')->references('product_id')->on('products')->cascadeOnDelete();
            
            // Relasi User (Angka)
            $table->foreignId('user_id')->nullable()->constrained('users', 'user_id')->nullOnDelete();
            
            $table->string('movement_type', 50)->nullable(); 
            $table->string('created_by')->nullable();
            $table->integer('quantity');
            $table->string('reference')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        // Drop tables in reverse order
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('order_status_histories');
        Schema::dropIfExists('shipments');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
        Schema::dropIfExists('promo_rules');
        Schema::dropIfExists('promos');
        Schema::dropIfExists('delivery_services');
        Schema::dropIfExists('product_categories');
        Schema::dropIfExists('product_images');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};