import React, { useState, useEffect } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import ProductCard from '@/Components/ProductCard';

export default function Index({ auth, initialProducts, categories, filters }) {

    // Mengambil data array produk dari 'initialProducts.data' (untuk pagination)
    const products = initialProducts?.data || [];

    const safeCategories = Array.isArray(categories) ? categories : [];

    // [PERBAIKAN ERROR DISINI]
    // Memastikan filters dianggap object hanya jika dia ada DAN bukan Array.
    // Ini mencegah error "Uncaught TypeError" saat filters dikirim sebagai [] dari Laravel.
    const safeFilters = (filters && !Array.isArray(filters)) ? filters : {};

    const { auth: pageAuth } = usePage().props || {};
    const currentUser = auth || pageAuth || {};

    // 2. STATE
    // Sekarang safeFilters.sort aman diakses meskipun filters awalnya kosong
    const [search, setSearch] = useState(safeFilters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(safeFilters.category || '');
    const [sort, setSort] = useState(safeFilters.sort || 'newest');

    // 3. DEBOUNCE SEARCH
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== (safeFilters.search || '')) {
                router.get('/products',
                    { search, category: selectedCategory, sort },
                    { preserveState: true, preserveScroll: true }
                );
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    // 4. HANDLERS
    const handleFilter = (key, value) => {
        const newFilters = { search, category: selectedCategory, sort, [key]: value };
        if (key === 'category') setSelectedCategory(value);
        if (key === 'sort') setSort(value);

        router.get('/products', newFilters, { preserveState: true, preserveScroll: true });
    };

    return (
        <div className="bg-[#f6fbf7] dark:bg-[#102210] min-h-screen font-sans text-slate-900 dark:text-white">
            <Head>
                <title>Katalog Produk - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>

            <Navbar />

            <main className="max-w-7xl mx-auto px-4 py-28">
                {/* Header & Filters */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold mb-2">Semua Produk</h1>
                        <p className="text-gray-500 text-sm">Temukan kebutuhan hewan peliharaan terbaikmu.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto bg-white dark:bg-[#1a2e1a] p-3 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                        {/* Search */}
                        <div className="relative flex-grow sm:w-64">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari produk..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none text-sm transition-all"
                            />
                            <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-lg">search</span>
                        </div>

                        {/* Category */}
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => handleFilter('category', e.target.value)}
                                className="appearance-none w-full sm:w-40 pl-4 pr-10 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-[#66C275] outline-none text-sm font-medium cursor-pointer"
                            >
                                <option value="">Semua Kategori</option>
                                {safeCategories.map(cat => (
                                    <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                                ))}
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-2.5 text-gray-500 pointer-events-none text-lg">category</span>
                        </div>

                        {/* Sort */}
                        <div className="relative">
                            <select
                                value={sort}
                                onChange={(e) => handleFilter('sort', e.target.value)}
                                className="appearance-none w-full sm:w-48 pl-4 pr-10 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-[#66C275] outline-none text-sm font-medium cursor-pointer"
                            >
                                <option value="newest">Terbaru</option>
                                <option value="best_selling">Paling Laku</option>
                                <option value="price_asc">Harga Terendah</option>
                                <option value="price_high">Harga Tertinggi</option>
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-2.5 text-gray-500 pointer-events-none text-lg">sort</span>
                        </div>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {products.length > 0 ? (
                        products.map((product) => (
                            <ProductCard key={product.id || product.product_id} product={product} />
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <span className="material-symbols-outlined text-6xl text-gray-300 mb-4 block">search_off</span>
                            <p className="text-gray-500 font-medium">Tidak ada produk ditemukan.</p>
                            <button onClick={() => handleFilter('search', '')} className="mt-4 text-[#66C275] font-bold hover:underline">Reset Filter</button>
                        </div>
                    )}
                </div>

                <div className="mt-10 flex justify-center">
                    {initialProducts.links && initialProducts.links.length > 3 && (
                        <div className="flex flex-wrap gap-2 justify-center">
                            {initialProducts.links.map((link, k) => (
                                <Link
                                    key={k}
                                    href={link.url || '#'}
                                    disabled={!link.url}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${link.active
                                        ? 'bg-[#66C275] text-white border-[#66C275]'
                                        : 'bg-white dark:bg-[#1a2e1a] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                        } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
}