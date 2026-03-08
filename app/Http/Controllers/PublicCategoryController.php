<?php

namespace App\Http\Controllers;

use App\Models\Categories;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Menampilkan kategori untuk user umum/customer.
 */
class PublicCategoryController extends Controller
{
    /**
     * ## Definisi Method ##
     * index(): Menampilkan daftar kategori aktif.
     * - categories: List kategori.
     */
    public function index()
    {
        $categories = Categories::where('active', 1)->get();

        return Inertia::render('Categories', [
            'categories' => $categories
        ]);
    }
}
