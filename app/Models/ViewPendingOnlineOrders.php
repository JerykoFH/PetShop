<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewPendingOnlineOrders extends Model
{
    use HasFactory;

    protected $table = 'view_pending_online_orders';

    protected $primaryKey = 'order_id';

    public $timestamps = false;


    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id', 'user_id');
    }
}