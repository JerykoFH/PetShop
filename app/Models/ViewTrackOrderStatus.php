<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewTrackOrderStatus extends Model
{
    use HasFactory;


    protected $table = 'view_track_order_status';


    public $incrementing = false;


    protected $primaryKey = 'status_history_id';


    public $timestamps = false;


    protected $guarded = [];


    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }


    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }


}