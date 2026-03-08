<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $primaryKey = 'order_id';
    protected $keyType = 'string'; // Karena ID order kamu string (ORD-XXX)
    public $incrementing = false;

    protected $fillable = [
        'order_id',
        'user_id',
        'invoice',
        'total_amount',
        'status',
        'shipping_address',
        'shipping_address',
        'payment_url'
    ];

    // Relasi ke User (Pembeli)
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    // --- TAMBAHKAN INI (Jembatan ke Barang) ---
    public function items()
    {
        // Pastikan nama Model-nya sesuai dengan file kamu (Order_Item)
        return $this->hasMany(Order_Item::class, 'order_id', 'order_id');
    }

    // Relasi ke Refund
    public function refund()
    {
        return $this->hasOne(Refund::class, 'order_id', 'order_id');
    }

    // Relasi ke Payment
    public function payment()
    {
        return $this->hasOne(Payment::class, 'order_id', 'order_id');
    }
}