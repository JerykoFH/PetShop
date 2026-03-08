<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OtpController extends Controller
{
    // Tampilkan Halaman Input
    public function show()
    {
        // return view('auth.verify-otp');
        return Inertia::render('auth/VerifyOtp');
    }

    // Proses Cek Kode
    public function verify(Request $request)
    {
        $request->validate([
            'otp' => 'required|numeric',
        ]);

        // Ambil email dari session register tadi
        $email = session('email_verification');
        
        if (!$email) {
            return redirect()->route('login')->with('error', 'Sesi habis, silakan login ulang.');
        }

        $user = User::where('email', $email)->first();

        // Cek apakah kode cocok?
        if ($user && $user->otp_code == $request->otp) {
            
            // Kode Cocok! Verifikasi user
            $user->email_verified_at = now();
            $user->otp_code = null; // Hapus OTP biar gak dipake lagi
            $user->save();

            // Login user otomatis
            Auth::login($user);

            // Hapus session email
            $request->session()->forget('email_verification');
            if ($user->role_id != 4) {
                return redirect()->route('dashboard');
            }
            return redirect()->route('home');
        }

        // Kalau kode salah
        return back()->withErrors(['otp' => 'Kode OTP salah!']);
    }
}