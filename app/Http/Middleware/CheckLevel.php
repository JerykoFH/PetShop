<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class CheckLevel
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Pastikan user sudah login
        if (!Auth::check()) {
            return redirect('/login');
        }

        $role = Auth::user()->role_id;

        // Izinkan semua role KECUALI 4 (Customer)
        if ($role != 4) {
            return $next($request);
        }

        // Kalau role 4 (Customer), tendang ke halaman homepage
        return redirect('/');
    }
}