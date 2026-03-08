<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Products extends Model
{
    use HasFactory;

    protected $primaryKey = 'product_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'product_id',
        'stock_keeping_unit',
        'name',
        'description',
        'price',
        'stock_qty',
        'active'
    ];

    // Relasi ke Kategori
    public function categories()
    {
        return $this->belongsToMany(Categories::class, 'product_categories', 'product_id', 'category_id');
    }

    // Relasi ke Gambar
    public function images()
    {
        return $this->hasMany(Product_Images::class, 'product_id', 'product_id');
    }
    
    // Helper untuk ambil gambar utama dengan mudah
    public function primaryImage()
    {
        return $this->hasOne(Product_Images::class, 'product_id', 'product_id')->where('is_primary', true);
    }

    // Relasi ke Reviews
    public function reviews()
    {
        return $this->hasMany(Review::class, 'product_id', 'product_id');
    }

    // Relasi ke Order Items (Untuk menghitung Best Selling)
    public function orderItems()
    {
        return $this->hasMany(Order_Item::class, 'product_id', 'product_id');
    }
}