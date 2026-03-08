<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewTrackOrder extends Model
{
    // Arahkan ke nama view di database
    public $table = "view_track_orders"; 
    
    // View tidak bisa di-insert/update manual, jadi matikan timestamps
    public $timestamps = false;
    
    // Definisikan primary key agar find($id) bekerja
    protected $primaryKey = 'order_id';
    
    // Pastikan ID tidak dianggap auto-increment oleh Eloquent (opsional tapi aman)
    public $incrementing = false;
}