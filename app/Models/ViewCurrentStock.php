<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewCurrentStock extends Model
{
    // 1. Arahkan ke nama View yang kita buat di migration
    public $table = 'view_current_stocks';

    // 2. Definisikan Primary Key (berdasarkan group by product_id)
    protected $primaryKey = 'product_id';

    // 3. Matikan fitur timestamps (View tidak bisa di-update timestamp-nya)
    public $timestamps = false;

    // 4. PK bukan auto-increment di level View
    public $incrementing = false;

    // 5. Set Read-Only (Safety)
    protected $guarded = ['*'];

    // Optional: Casting tipe data agar output JSON/API lebih rapi
    protected $casts = [
        'stock_qty' => 'integer',
        'product_id' => 'string',
    ];
}