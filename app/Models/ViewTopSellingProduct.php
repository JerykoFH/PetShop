<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewTopSellingProduct extends Model
{
    protected $table = 'view_top_selling_products';

    protected $primaryKey = 'product_id';

    public $incrementing = false;

    public $timestamps = false;
}
