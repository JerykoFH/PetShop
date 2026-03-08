<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;

/**
 * ## Definisi Kelas ##
 * Mengelola profil user (Customer).
 */
class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    /**
     * ## Definisi Method ##
     * edit($request): Menampilkan form edit profil.
     */
    public function edit(Request $request): \Inertia\Response
    {
        // return view('profile.edit', [
        //     'user' => $request->user(),
        // ]);
        return Inertia::render('profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    /**
     * ## Definisi Method ##
     * update($request): Mengupdate data diri (Nama, Email).
     * - request: Data validasi profil.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit')->with('status', 'profile-updated');
    }

    /**
     * Delete the user's account.
     */
    /**
     * ## Definisi Method ##
     * destroy($request): Menghapus akun user permanen.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validateWithBag('userDeletion', [
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
    /**
     * ## Definisi Method ##
     * updateAddress($request): Mengupdate alamat pengiriman user.
     * - address: Input alamat baru.
     */
    public function updateAddress(Request $request)
    {
        $request->validate([
            'address' => 'required|string|max:255',
        ]);

        // Ubah cara memanggil user agar dikenali sebagai Model
        $user = $request->user();

        // Update data
        $user->address = $request->address;
        $user->save();

        return back()->with('success', 'Alamat pengiriman berhasil diperbarui!');
    }

    /**
     * ## Definisi Method ##
     * updateProfilePhoto($request): Mengganti foto profil user.
     * - photo: File gambar yang diupload.
     */
    public function updateProfilePhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|max:1024', // max 1MB
        ]);

        $user = $request->user();

        if ($request->hasFile('photo')) {
            // Delete old photo if exists
            if ($user->profile_photo) {
                // Assuming storage/app/public/photos path
                \Illuminate\Support\Facades\Storage::disk('public')->delete($user->profile_photo);
            }

            $path = $request->file('photo')->store('photos', 'public');
            $user->profile_photo = $path;
            $user->save();
        }

        return back()->with('success', 'Foto profil berhasil diperbarui!');
    }
}
