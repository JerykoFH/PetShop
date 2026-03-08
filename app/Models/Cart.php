<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cart extends Model
{
    use HasFactory;

    protected $primaryKey = 'cart_id';    
    public $incrementing = false; 
    protected $keyType = 'string';

    protected $fillable = ['cart_id', 'user_id', 'status', 'created_at'];

    public function items()
    {
        // Relasi ke Cart_Item
        // Parameter: (Model Tujuan, Foreign Key di Tujuan, Local Key di Sini)
        return $this->hasMany(Cart_Item::class, 'cart_id', 'cart_id');
    }
}