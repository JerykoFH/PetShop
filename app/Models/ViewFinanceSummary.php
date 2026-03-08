<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ViewFinanceSummary extends Model
{
    use HasFactory;

    protected $table = 'view_finance_summary';

    public $incrementing = false;

    protected $primaryKey = 'order_id';

    public $timestamps = false;

    protected $guarded = [];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }
}