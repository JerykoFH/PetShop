<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Promos extends Model
{
    use HasFactory;

    protected $table = 'promos';
    
    // --- 1. PENTING: KONFIGURASI PRIMARY KEY STRING ---
    protected $primaryKey = 'promo_id';  // Kasih tau PK-nya 'promo_id'
    public $incrementing = false;        // Matikan auto increment karena string
    protected $keyType = 'string';       // Tipe datanya string

    // --- 2. PENTING: IZINKAN KOLOM DISIMPAN (MASS ASSIGNMENT) ---
    protected $fillable = [
        'promo_id',
        'user_id',
        'promo_name',
        'promo_type',
        'start_date',
        'end_date',
        'active'
    ];

    // Relasi ke Rules
    public function rules()
    {
        return $this->hasMany(Promo_Rules::class, 'promo_id', 'promo_id');
    }
}