<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Legase Pet Shop</title>
    <script src="https://cdn.tailwindcss.com"></script> 
    {{-- @vite(['resources/css/app.css', 'resources/js/app.js']) --}}
</head>
<body class="bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans antialiased">

    <div class="relative flex items-top justify-center min-h-screen bg-gray-100 dark:bg-gray-900 sm:items-center py-4 sm:pt-0">
        
        {{-- BAGIAN NAVIGASI PINTAR --}}
        <div class="sm:fixed sm:top-0 sm:right-0 p-6 text-right z-50">
            @if (Route::has('login'))
                @auth
                    {{-- === TAMPILAN KALAU SUDAH LOGIN === --}}
                    <div class="flex items-center justify-end gap-4">
                        
                        {{-- 1. Sapa User --}}
                        <span class="text-sm text-gray-500">
                            Halo, <b>{{ Auth::user()->name }}</b>
                        </span>

                        {{-- 2. Link ke Profile (Semua user bisa akses) --}}
                        <a href="{{ route('profile.edit') }}" class="font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline focus:outline-2 focus:rounded-sm focus:outline-red-500">
                            Profile
                        </a>

                        {{-- 3. Tombol Khusus Admin (Cuma muncul kalau Role ID 1) --}}
                        {{-- Pastikan role_id di sini sesuai dengan ID Admin di database kamu --}}
                        @if(Auth::user()->role_id == 1)
                            <a href="{{ url('/dashboard') }}" class="font-semibold text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-white">
                                Dashboard Admin
                            </a>
                        @endif

                        {{-- 4. Tombol Logout --}}
                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <button type="submit" class="font-semibold text-red-600 hover:text-red-800 focus:outline-none">
                                Log Out
                            </button>
                        </form>

                    </div>
                @else
                    {{-- === TAMPILAN KALAU BELUM LOGIN (TAMU) === --}}
                    <a href="{{ route('login') }}" class="font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline focus:outline-2 focus:rounded-sm focus:outline-red-500">Log in</a>

                    @if (Route::has('register'))
                        <a href="{{ route('register') }}" class="ml-4 font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline focus:outline-2 focus:rounded-sm focus:outline-red-500">Register</a>
                    @endif
                @endauth
            @endif
        </div>

        {{-- isi dari yang awalnya --}}
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8 text-center mt-10">
            <h1 class="text-4xl font-extrabold mb-2 text-indigo-600">Legase Pet Shop 🐾</h1>
            <p class="text-lg mb-10 text-gray-600">Tempat belanja terbaik untuk anabul kamu.</p>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-left px-4 pb-10">
                
                @forelse($products as $product)
                    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                        <img src="https://placehold.co/400x300?text={{ $product->name }}" alt="{{ $product->name }}" class="w-full h-48 object-cover">
                        
                        <div class="p-6">
                            <h3 class="text-xl font-bold mb-2">{{ $product->name }}</h3>
                            <p class="text-gray-600 dark:text-gray-400 text-sm mb-4">
                                {{ Str::limit($product->description, 50) }}
                            </p>
                            <div class="flex justify-between items-center mb-4">
                                <span class="text-lg font-bold text-green-600">Rp {{ number_format($product->price, 0, ',', '.') }}</span>
                            </div>

                            @auth
                                <form action="{{ route('cart.add', $product->product_id) }}" method="POST">
                                    @csrf
                                    <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition">
                                        + Keranjang 🛒
                                    </button>
                                </form>
                            @else
                                <a href="{{ route('login') }}" class="block text-center w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded transition">
                                    Login untuk Beli 🔒
                                </a>
                            @endauth
                        </div>
                    </div>
                @empty
                    <div class="col-span-3 text-center py-10">
                        <p class="text-xl text-gray-500">Belum ada produk yang dijual nih 😅</p>
                    </div>
                @endforelse

            </div>
        </div>
    </div>
</body>
</html>