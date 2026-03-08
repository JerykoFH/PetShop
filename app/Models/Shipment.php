<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Shipment extends Model
{
    protected $primaryKey = 'shipment_id';
    public $incrementing = false; // PK is String
    protected $keyType = 'string';

    protected $fillable = [
        'shipment_id',
        'order_id',
        'service_id',
        'delivered_time',
        'notes',
        'tracking_number',
        'pickup_time',
        'shipping_cost',
        'status' // Ensure status is fillable
    ];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    public function service()
    {
        return $this->belongsTo(Delivery_Service::class, 'service_id');
    }
}
