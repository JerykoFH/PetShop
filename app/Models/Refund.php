<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Refund extends Model
{
    protected $primaryKey = 'refund_id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = true;

    protected $fillable = [
        'refund_id',
        'user_id',
        'order_id',
        'reason_refund',
        'status',
        'rejection_reason'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function evidences()
    {
        return $this->hasMany(RefundEvidence::class, 'refund_id', 'refund_id');
    }
}
