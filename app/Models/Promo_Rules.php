<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Promo_Rules extends Model
{
    use HasFactory;

    protected $table = 'promo_rules';
    protected $primaryKey = 'rule_id'; // Kalau ini integer auto-increment, biarkan default

    // --- PENTING: IZINKAN KOLOM DISIMPAN ---
    protected $fillable = [
        'promo_id',
        'product_id',
        'min_qty',
        'min_purchase',
        'discount_value'
    ];

    public function promo()
    {
        return $this->belongsTo(Promos::class, 'promo_id', 'promo_id');
    }
}