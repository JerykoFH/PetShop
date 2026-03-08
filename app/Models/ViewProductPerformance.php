<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewProductPerformance extends Model
{
    use HasFactory;

    protected $table = 'VIEW_PRODUCT_PERFORMANCE';

    public $incrementing = false;

    protected $primaryKey = 'product_id';

    public $timestamps = false;

    protected $guarded = [];

    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'product_id');
    }

}
