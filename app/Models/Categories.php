<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Categories extends Model
{
    use HasFactory;

    protected $primaryKey = 'category_id';
    public $incrementing = false; // Karena ID-nya string (FOOD, CAT-001)
    protected $keyType = 'string';

    // Hapus '$timestamps = false' karena di database kamu ada kolom created_at/updated_at
    // Jika kamu paksa false, kolom itu tidak akan terisi otomatis.
    
    protected $fillable = [
        'category_id',   
        'category_name', 
        'description',
        'active'
    ];

    // Relasi Many-to-Many (Sesuai kode kamu)
    public function products()
    {
        return $this->belongsToMany(Products::class, 'product_categories', 'category_id', 'product_id');
    }
}