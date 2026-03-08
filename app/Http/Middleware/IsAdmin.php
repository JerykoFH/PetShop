<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class IsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!Auth::check()) {
            return redirect('/login');
        }
        if (Auth::user()->role_id == 4) {
            return redirect('/')->with('error', 'Halaman ini khusus pegawai!');
        }
        return $next($request);
    }
}