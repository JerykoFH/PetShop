<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewActivePromos extends Model
{
    use HasFactory;

    protected $table = 'view_active_promos';


    public $incrementing = false;


    protected $primaryKey = 'rule_id';


    public $timestamps = false;


    protected $guarded = [];


    public function promo()
    {
        return $this->belongsTo(Promos::class, 'promo_id', 'promo_id');
    }


    public function product()
    {
        return $this->belongsTo(Products::class, 'product_id', 'product_id');
    }


}