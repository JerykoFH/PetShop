<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Products;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        $products = Products::with('primaryImage')->get();   

        return response()->json(
            $products->map(function ($p) {
                return [
                    'id' => $p->product_id,
                    'name' => $p->name,
                    'price' => $p->price,
                    'image_url' => $p->primaryImage
                        ?  $p->primaryImage->full_url
                        : null,
                ];
            })
        );
    }

    public function show($product_id)
    {
        $product = Products::with(['primaryImage', 'categories'])
            ->where('product_id', $product_id)
            ->firstOrFail();

        return response()->json([
            'id' => $product->product_id,
            'name' => $product->name,
            'price' => $product->price,
            'description' => $product->description,
            'image_url' => $product->primaryImage
                ? asset('storage/' . $product->primaryImage->image_url)
                : null,
            'category' => $product->categories->first()?->name
        ]);
    }


    

}
