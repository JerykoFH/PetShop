<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cart_Item extends Model
{
    use HasFactory;

    protected $table = 'cart_items'; 
    public $timestamps = false; // Matikan updated_at

    // --- PERBAIKAN UTAMA DISINI ---
    // Kasih tahu Laravel kalau Primary Key tabel ini adalah 'cart_item_id'
    protected $primaryKey = 'cart_item_id'; 
    // ------------------------------

    protected $fillable = ['cart_id', 'product_id', 'quantity', 'subtotal', 'created_at'];

    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'product_id');
    }
}