<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewUserList extends Model
{
    // Arahkan ke nama view yang tadi dibuat di migration
    public $table = "view_user_list";

    // Karena ini View, matikan fitur timestamps (created_at/updated_at otomatis)
    public $timestamps = false;

    // Primary key (biasanya id dari tabel utama)
    protected $primaryKey = 'user_id';

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
