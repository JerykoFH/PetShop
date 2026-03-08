<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransactionHistory extends Model
{
    //Definisi nama tabel (View)
    public $table = "view_transaction_history"; 

    // Matikan timestamps karena View tidak bisa di-update
    public $timestamps = false;

    // Biar nanti di tampilan bisa langsung pakai format tanggal (dd-mm-yyyy)
    protected $casts = [
        'order_date' => 'datetime',
    ];
}