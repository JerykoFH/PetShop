<x-guest-layout>
    <div class="mb-4 text-sm text-gray-600 dark:text-gray-400">
        {{ __('Terima kasih sudah mendaftar! Kami telah mengirimkan kode OTP 6 digit ke email Anda.') }}
        <br>
        {{ __('Silakan masukkan kode tersebut di bawah ini untuk mengaktifkan akun.') }}
    </div>

    <x-auth-session-status class="mb-4" :status="session('status')" />
    
    @if ($errors->any())
        <div class="mb-4 text-sm text-red-600">
            {{ $errors->first('otp') }}
        </div>
    @endif

    <form method="POST" action="{{ route('otp.action') }}">
        @csrf

        <div>
            <x-input-label for="otp" :value="__('Kode OTP')" />
            
            <x-text-input id="otp" class="block mt-1 w-full text-center text-2xl tracking-widest" 
                            type="text" 
                            name="otp" 
                            required 
                            autofocus 
                            placeholder="xxxxxx"
                            maxlength="6" />
            
            <x-input-error :messages="$errors->get('otp')" class="mt-2" />
        </div>

        <div class="flex items-center justify-between mt-4">
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button type="submit" class="underline text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800">
                    {{ __('Ganti Email / Logout') }}
                </button>
            </form>

            <x-primary-button class="ms-3">
                {{ __('Verifikasi') }}
            </x-primary-button>
        </div>
    </form>
</x-guest-layout>