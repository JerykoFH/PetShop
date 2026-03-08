<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RefundEvidence extends Model
{
    protected $table = 'refund_evidences';
    
    protected $fillable = [
        'refund_id',
        'file_path',
        'file_type'
    ];

    public function refund()
    {
        return $this->belongsTo(Refund::class, 'refund_id', 'refund_id');
    }
}
