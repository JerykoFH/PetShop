<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory; // Tambahkan ini jika perlu
use Illuminate\Database\Eloquent\Model;

class Order_Item extends Model
{
    use HasFactory;

    // --- TAMBAHKAN BARIS INI (PENTING!) ---
    protected $table = 'order_items'; 
    // --------------------------------------

    protected $primaryKey = 'order_item_id';
    public $timestamps = false;
    
    // Karena primary key kamu String (ORDITEM-XXX), tambahkan ini biar aman:
    public $incrementing = false; 
    protected $keyType = 'string';

    protected $fillable = [
        'order_item_id', 
        'order_id',
        'product_id',
        'quantity',
        'price_each',
        'subtotal'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    public function product() // Ubah jadi singular 'product' biar rapi sesuai controller
    {
        return $this->belongsTo(Products::class, 'product_id');
    }
}