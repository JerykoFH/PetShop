import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

export default function Navbar({ products = [], showSearch = false }) {
    const { auth, cartCount = 0 } = usePage().props;
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Search State
    const [search, setSearch] = useState("");
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);

    // Filter Logic for Dropdown
    const handleSearch = (keyword) => {
        setSearch(keyword);
        if (keyword.trim().length < 2) {
            setShowSearchDropdown(false);
            return;
        }
        setShowSearchDropdown(true);
    };

    const filteredProducts = search.length >= 2 && Array.isArray(products)
        ? products.filter(product =>
            product.name.toLowerCase().includes(search.toLowerCase())
        )
        : [];

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            setShowSearchDropdown(false);
            router.get('/products', { search });
        }
    };

    // Close Dropdowns on Scroll or Click Outside
    useEffect(() => {
        const handleScroll = () => {
            if (isDropdownOpen) setIsDropdownOpen(false);
        };
        const handleGlobalClick = (e) => {
            if (e.target.closest('#search-container')) return;
            if (e.target.closest('#profile-dropdown')) return;

            setShowSearchDropdown(false);
            setIsDropdownOpen(false);
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('click', handleGlobalClick);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('click', handleGlobalClick);
        };
    }, [isDropdownOpen]);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    return (
        <>
            <nav className="fixed top-0 left-0 w-full z-50 border-b border-[#e2ede5] dark:border-[#2c4230] bg-[#F4F9F6]/80 dark:bg-[#1B2E20]/80 backdrop-blur-md transition-all duration-300">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20 gap-4">

                        {/* 1. LOGO */}
                        <Link href="/" className="flex items-center gap-3 min-w-fit hover:opacity-80 transition">
                            <div className="size-10 bg-[#66C275] rounded-full flex items-center justify-center text-[#1B2E20]">
                                <span className="material-symbols-outlined">pets</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight hidden sm:block text-slate-900 dark:text-white">PawPaw</span>
                        </Link>

                        {/* 2. SEARCH BAR (Only if requested) */}
                        {showSearch && (
                            <div className="hidden md:flex flex-1 max-w-xl mx-8">
                                <div
                                    id="search-container"
                                    className="relative w-full group"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                                        <span className="material-symbols-outlined">search</span>
                                    </div>

                                    <input
                                        type="text"
                                        placeholder="Cari makanan kucing, mainan, dll..."
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-full bg-white dark:bg-[#253829] border-transparent text-sm focus:ring-2 focus:ring-[#66C275] focus:border-transparent dark:text-white"
                                        value={search}
                                        onChange={(e) => handleSearch(e.target.value)}
                                        onKeyDown={handleSearchSubmit}
                                    />

                                    {/* DROPDOWN HASIL SEARCH */}
                                    {showSearchDropdown && search.length >= 2 && filteredProducts.length > 0 && (
                                        <div className="absolute top-full mt-2 w-full bg-white dark:bg-[#253829] rounded-2xl shadow-lg z-50 overflow-hidden border border-gray-100 dark:border-gray-700">
                                            {filteredProducts.map(product => (
                                                <Link
                                                    key={product.product_id || product.id}
                                                    href={`/products/${product.product_id || product.id}`}
                                                    className="flex items-center gap-3 px-4 py-3 hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] transition-colors"
                                                >
                                                    <img
                                                        src={product.image_url || 'https://placehold.co/40'}
                                                        className="w-10 h-10 rounded-lg object-cover"
                                                        alt={product.name}
                                                    />
                                                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                                        {product.name}
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 3. MENU KANAN */}
                        <div className="flex items-center gap-4 sm:gap-6">
                            <nav className="hidden lg:flex gap-6 text-sm font-semibold text-slate-700 dark:text-gray-300">
                                <Link className="hover:text-[#66C275] transition-colors" href="/">Beranda</Link>
                                <Link className="hover:text-[#66C275] transition-colors" href="/products">Produk</Link>
                            </nav>

                            <div className="flex items-center gap-2">

                                {/* --- CART ICON DENGAN BADGE DINAMIS --- */}
                                <Link
                                    href="/cart"
                                    className="p-2 rounded-full hover:bg-[#66C275]/20 transition-colors relative hidden sm:block"
                                >
                                    <span className="material-symbols-outlined text-2xl text-slate-700 dark:text-white">shopping_cart</span>

                                    {/* HANYA MUNCUL JIKA JUMLAH ITEM > 0 */}
                                    {cartCount > 0 && (
                                        <span className="absolute top-0 right-0 size-4 bg-[#66C275] text-[#1B2E20] text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-[#F4F9F6] dark:border-[#1B2E20]">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>

                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleDropdown();
                                        }}
                                        className="p-2 rounded-full hover:bg-[#66C275]/20 transition-colors flex items-center gap-2 focus:outline-none"
                                    >
                                        {auth?.user ? (
                                            auth.user.profile_photo ? (
                                                <img
                                                    src={`/storage/${auth.user.profile_photo}`}
                                                    alt={auth.user.name}
                                                    className="size-8 rounded-full object-cover border border-white dark:border-gray-600 shadow-sm"
                                                />
                                            ) : (
                                                <div className="size-8 rounded-full bg-[#66C275] flex items-center justify-center text-[#1B2E20] font-bold shadow-sm">
                                                    {auth.user.name.charAt(0).toUpperCase()}
                                                </div>
                                            )
                                        ) : (
                                            <span className="material-symbols-outlined text-2xl text-slate-700 dark:text-white">account_circle</span>
                                        )}
                                    </button>

                                    {/* DROPDOWN MENU */}
                                    {isDropdownOpen && (
                                        <div
                                            id="profile-dropdown"
                                            className="absolute right-0 z-50 mt-2 w-56 rounded-2xl shadow-xl bg-white dark:bg-[#253829] ring-1 ring-black ring-opacity-5 py-2 animate-fade-in-down border border-gray-100 dark:border-gray-700"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {auth?.user ? (
                                                <>
                                                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 mb-1">
                                                        <p className="text-xs text-gray-400">Halo, Kak!</p>
                                                        <p className="text-sm font-bold truncate text-[#121f14] dark:text-white">{auth.user.name}</p>
                                                    </div>

                                                    <Link href="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] hover:text-[#66C275] transition-colors">
                                                        <span className="material-symbols-outlined text-lg">person</span> Edit Profile
                                                    </Link>

                                                    <Link href="/orders" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] hover:text-[#66C275] transition-colors">
                                                        <span className="material-symbols-outlined text-lg">receipt_long</span> Pesanan Saya
                                                    </Link>

                                                    {auth.user.role_id !== 4 && (
                                                        <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#66C275] font-semibold hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] transition-colors">
                                                            <span className="material-symbols-outlined text-lg">dashboard</span> Admin Panel
                                                        </Link>
                                                    )}

                                                    <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>

                                                    <button
                                                        onClick={() => {
                                                            setIsDropdownOpen(false); // tutup dropdown dulu
                                                            setShowLogoutModal(true);
                                                        }}
                                                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-left transition-colors"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">logout</span> Keluar
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 mb-1">
                                                        <p className="text-sm font-bold text-center text-slate-800 dark:text-white">Selamat Datang!</p>
                                                    </div>
                                                    <Link href="/login" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] hover:text-[#66C275] transition-colors">
                                                        <span className="material-symbols-outlined text-lg">login</span> Masuk (Login)
                                                    </Link>
                                                    <Link href="/register" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-[#F4F9F6] dark:hover:bg-[#2F4A32] hover:text-[#66C275] transition-colors">
                                                        <span className="material-symbols-outlined text-lg">app_registration</span> Daftar Baru
                                                    </Link>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* LOGOUT CONFIRMATION MODAL */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowLogoutModal(false)}>
                    <div className="bg-white dark:bg-[#233626] w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border border-gray-100 dark:border-gray-700 scale-100 animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center mb-6">
                            <div className="size-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="material-symbols-outlined text-3xl">logout</span>
                            </div>
                            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Ingin Keluar?</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Apakah anda yakin ingin keluar dari akun ini?
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => {
                                    setShowLogoutModal(false);
                                    router.post('/logout');
                                }}
                                className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all hover:scale-[1.02]"
                            >
                                Ya, Keluar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}