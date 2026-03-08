<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductPerformance extends Model
{
    // Map to the view
    protected $table = 'product_performance_view';
    
    // View is read-only
    public $timestamps = false;
    protected $primaryKey = 'product_id';
    public $incrementing = false;
    protected $keyType = 'string';

    // Relationship to product imagess
    // Same as in Products model
    public function primaryImage()
    {
        return $this->hasOne(Product_Images::class, 'product_id', 'product_id')
                    ->where('is_primary', true);
    }
}
