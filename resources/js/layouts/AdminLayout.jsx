import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

export default function AdminLayout({ children, title }) {
    const { auth } = usePage().props;
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Ambil URL saat ini untuk penanda menu aktif
    const currentPath = window.location.pathname;

    const getInitials = (name) => name ? name.charAt(0).toUpperCase() : '?';

    // Helper: Cek apakah menu sedang aktif
    const isActive = (path) => currentPath.startsWith(path);

    return (
        <div className="flex h-screen w-full bg-[#F4F9F6] dark:bg-[#1B2E20] font-sans text-[#121f14] dark:text-[#f1f7f2] overflow-hidden">

            {/* --- SIDEBAR --- */}
            <aside className="hidden lg:flex w-64 flex-col justify-between border-r border-[#e2ede5] dark:border-[#2c4230] bg-white dark:bg-[#233626]">
                <div className="flex flex-col h-full">

                    {/* Brand Logo */}
                    <div className="flex items-center gap-3 px-6 py-6 border-b border-[#e2ede5] dark:border-[#2c4230]">
                        <div className="size-10 bg-[#66C275] rounded-full flex items-center justify-center text-[#1B2E20]">
                            <span className="material-symbols-outlined">pets</span>
                        </div>
                        <Link href="/">
                            <div>
                                <h1 className="text-lg font-bold">PawPaw

                                </h1>
                                <p className="text-xs text-gray-500">Admin Panel</p>
                            </div>
                        </Link>
                    </div>

                    {/* Menu Navigation */}
                    <nav className="flex-1 px-4 py-4 gap-2 flex flex-col">

                        <NavLink
                            href="/dashboard"
                            active={currentPath === '/dashboard'}
                            icon="dashboard"
                            label="Dashboard"
                        />

                        <NavLink
                            href="/admin/categories"
                            active={isActive('/admin/categories')}
                            icon="category"
                            label="Kategori"
                        />

                        <NavLink
                            href="/admin/products"
                            active={isActive('/admin/products')}
                            icon="inventory_2"
                            label="Produk"
                        />

                        <NavLink
                            href="/admin/stocks"
                            active={isActive('/admin/stocks')}
                            icon="history"
                            label="Pencatatan Stok"
                        />

                        <NavLink
                            href="/admin/promos"
                            active={isActive('/admin/promos')}
                            icon="local_offer"
                            label="Promo & Diskon"
                        />

                        <NavLink
                            href="/admin/product-performance"
                            active={isActive('/admin/product-performance')}
                            icon="bar_chart"
                            label="Performa Produk"
                        />

                        <NavLink
                            href="/admin/reports"
                            active={isActive('/admin/reports')}
                            icon="summarize"
                            label="Laporan"
                        />
                        <NavLink
                            href={'/admin/orders'}
                            active={isActive('/admin/orders')}
                            icon="local_shipping"
                            label="Pesanan"
                        />

                        <NavLink
                            href="/admin/refunds"
                            active={isActive('/admin/refunds')}
                            icon="currency_exchange"
                            label="Refund"
                        />

                        <NavLink
                            href="/admin/users"
                            active={isActive('/admin/users')}
                            icon="group"
                            label="Daftar User"
                        />
                    </nav>

                    {/* Logout Button */}
                    <div className="p-4 border-t border-[#e2ede5]">
                        <button
                            onClick={() => setShowLogoutModal(true)}
                            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                            <span className="material-symbols-outlined">logout</span>
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* --- MAIN CONTENT WRAPPER --- */}
            <main className="flex h-full flex-1 flex-col overflow-hidden relative">

                {/* Header (Top Bar) */}
                <header className="flex items-center justify-between border-b border-[#e2ede5] bg-white px-8 py-4 sticky top-0 z-20">
                    <h2 className="text-lg font-bold">{title || 'Admin Panel'}</h2>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold">{auth.user?.name}</p>
                            <p className="text-xs text-gray-500">Owner</p>
                        </div>
                        {auth.user?.profile_photo ? (
                            <img
                                src={`/storage/${auth.user.profile_photo}`}
                                alt={auth.user.name}
                                className="size-10 rounded-full object-cover border border-white shadow-sm"
                            />
                        ) : (
                            <div className="size-10 rounded-full bg-[#66C275] flex items-center justify-center text-[#1B2E20] font-bold">
                                {getInitials(auth.user?.name)}
                            </div>
                        )}
                    </div>
                </header>

                {/* Page Content (Dynamic) */}
                <div className="flex-1 overflow-y-auto p-8 relative">
                    {children}
                </div>

            </main>

            {/* CUSTOM LOGOUT CONFIRMATION MODAL */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-[#233626] w-full max-w-sm rounded-[2rem] p-6 shadow-2xl border border-gray-100 dark:border-gray-700 scale-100 animate-in zoom-in-95 duration-200">
                        <div className="text-center mb-6">
                            <div className="size-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="material-symbols-outlined text-3xl">logout</span>
                            </div>
                            <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Ingin Keluar?</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Apakah anda yakin ingin keluar dari panel admin?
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
        </div>
    );
}

// Komponen Kecil untuk Link Menu (Biar kodingan rapi)
function NavLink({ href, active, icon, label }) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${active
                ? 'bg-[#66C275] text-[#1B2E20] font-bold shadow-md shadow-green-500/10'
                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-[#2F4A32]'
                }`}
        >
            <span className="material-symbols-outlined">{icon}</span>
            <span className="text-sm font-medium">{label}</span>
        </Link>
    );
}