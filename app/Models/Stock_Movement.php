<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Stock_Movement extends Model
{
    use HasFactory;

    protected $table = 'stock_movements'; 
    protected $primaryKey = 'movement_id';
    public $incrementing = false; // Bukan auto-increment
    protected $keyType = 'string';

    // Karena di migrasi hanya ada created_at (tidak ada updated_at)
    public $timestamps = false; 

    protected $fillable = [
        'movement_id',
        'product_id',
        'user_id',
        'movement_type', // Masuk/Keluar
        'created_by',    // Nama user
        'quantity',
        'reference',     // Keterangan
        'created_at'
    ];

    // Relasi ke User
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    // Relasi ke Product
    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'product_id');
    }
}