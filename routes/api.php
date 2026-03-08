<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;

Route::get('/test', function () {
    return response()->json(['status' => 'API OK']);
});

Route::get('/products', [ProductController::class, 'index']);


Route::get('/products/{id}', [ProductController::class, 'show']);
