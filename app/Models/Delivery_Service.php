<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Delivery_Service extends Model
{
    protected $table = 'delivery_services';
    protected $primaryKey = 'service_id';
    public $incrementing = false;
    protected $keyType = 'string';


    protected $fillable = ['name', 'service_type', 'status'];
}
