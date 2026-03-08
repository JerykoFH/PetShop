<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    use HasFactory;

    // TAMBAHKAN BARIS INI:
    public $timestamps = false; 

    // Opsional: Karena primary key kamu 'role_id' (bukan 'id'), sebaiknya definisikan juga biar aman
    protected $primaryKey = 'role_id'; 

    protected $fillable = [
        'role_name'
    ];
}