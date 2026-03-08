<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Product_Images extends Model
{
    use HasFactory;

    protected $table = 'product_images';
    protected $primaryKey = 'image_id';

    protected $fillable = [
        'product_id',
        'image_url',
        'is_primary'
    ];

    /**
     * otomatis ikut ke response JSON
     */
    protected $appends = ['full_url'];

    /**
     * accessor URL publik
     */
    public function getFullUrlAttribute()
    {
        if (!$this->image_url) {
            return null;
        }

        return Storage::url($this->image_url);
        // contoh: /storage/products/royal-canin.jpg
    }

    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'product_id');
    }
}
