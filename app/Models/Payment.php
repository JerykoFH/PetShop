<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $primaryKey = 'payment_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'amount',
        'method',
        'payment_status',
        'paid_at',
        'transaction_ref'
    ];
    
    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }
}
