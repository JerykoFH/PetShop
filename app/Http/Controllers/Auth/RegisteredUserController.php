<?php

namespace App\Http\Controllers\Auth;
use App\Mail\OtpMail;
use Illuminate\Support\Facades\Mail;
use App\Models\Role;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\View\View;
use Inertia\Inertia;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): \Inertia\Response
    {
        // return view('auth.register');
        return Inertia::render('auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'phone_number' => ['required','numeric','digits_between:10,13','unique:'.User::class.',phone_number'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $otp = rand(100000, 999999);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone_number' => $request->phone_number,
            'password' => Hash::make($request->password),
            'role_id' => 4, 
            'otp_code' => $otp, 
        ]);

        Mail::to($user->email)->send(new OtpMail($otp));

        // 4. Simpan email di session sementara (biar tau siapa yg mau diverifikasi)
        session(['email_verification' => $user->email]);

        // 5. Arahkan ke halaman input OTP
        return redirect()->route('otp.verify'); 
    }
}
