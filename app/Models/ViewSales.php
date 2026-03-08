<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewSale extends Model
{
    protected $table = 'view_sales';

    public $incrementing = false;
    public $timestamps = false;

    protected $guarded = [];
}
