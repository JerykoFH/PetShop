import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';
import Alert from '@/utils/Alert';

export default function ProductPerformanceIndex({ products, search: initialSearch, categories, filters }) {
    const [search, setSearch] = useState(initialSearch || '');
    const [dateFilter, setDateFilter] = useState({
        start_date: filters?.start_date || '',
        end_date: filters?.end_date || '',
        category_id: filters?.category_id || ''
    });

    // Auto-search with debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            const params = {
                search,
                ...dateFilter
            };
            router.get('/admin/product-performance', params, { preserveState: true });
        }, 100);

        return () => clearTimeout(timer);
    }, [search]);

    const handleFilterApply = (e) => {
        e.preventDefault();

        // Validasi: End Date tidak boleh lebih kecil dari Start Date
        if (dateFilter.start_date && dateFilter.end_date) {
            if (new Date(dateFilter.end_date) < new Date(dateFilter.start_date)) {
                Alert.error("Rentang Tanggal Invalid");
                return;
            }
        }

        router.get('/admin/product-performance', { search, ...dateFilter }, { preserveState: true });
    };

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(num);

    return (
        <AdminLayout title="Performa Produk">
            <Head>
                <title>Performa Produk</title>
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
            </Head>

            <div className="max-w-6xl mx-auto">

                {/* FILTER CARD (Date Range + Category) */}
                <div className="bg-white rounded-2xl shadow-sm border border-[#e2ede5] p-6 mb-6">
                    <form onSubmit={handleFilterApply} className="flex flex-col md:flex-row items-end gap-4">
                        <div className="w-full md:w-auto">
                            <label className="block text-xs font-bold text-gray-500 mb-1">Dari Tanggal</label>
                            <input
                                type="date"
                                value={dateFilter.start_date}
                                onChange={e => setDateFilter({ ...dateFilter, start_date: e.target.value })}
                                className="rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]"
                            />
                        </div>
                        <div className="w-full md:w-auto">
                            <label className="block text-xs font-bold text-gray-500 mb-1">Sampai Tanggal</label>
                            <input
                                type="date"
                                value={dateFilter.end_date}
                                onChange={e => setDateFilter({ ...dateFilter, end_date: e.target.value })}
                                className="rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]"
                            />
                        </div>
                        <div className="w-full md:w-auto">
                            <label className="block text-xs font-bold text-gray-500 mb-1">Kategori</label>
                            <select
                                value={dateFilter.category_id}
                                onChange={e => setDateFilter({ ...dateFilter, category_id: e.target.value })}
                                className="rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]"
                            >
                                <option value="">-- Semua Kategori --</option>
                                {categories?.map(cat => (
                                    <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="submit"
                            className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all"
                        >
                            <span className="material-symbols-outlined text-[18px]">filter_alt</span> Terapkan Filter
                        </button>
                    </form>
                </div>

                {/* SEARCH BAR (Auto-search) */}
                <div className="bg-white rounded-2xl shadow-sm border border-[#e2ede5] p-6 mb-6">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari produk berdasarkan nama atau SKU"
                                className="w-full rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]"
                            />
                        </div>
                    </div>
                </div>

                {/* STATS SUMMARY */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-green-50 border border-green-100 p-6 rounded-2xl">
                        <p className="text-green-600 font-bold text-sm mb-1">Total Produk</p>
                        <p className="text-3xl font-black text-[#1B2E20]">{products.length}</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl">
                        <p className="text-blue-600 font-bold text-sm mb-1">Total Terjual</p>
                        <p className="text-3xl font-black text-[#1B2E20]">
                            {products.reduce((sum, p) => sum + Number(p.total_sold || 0), 0)} <span className="text-sm font-medium text-gray-500">Unit</span>
                        </p>
                    </div>
                    <div className="bg-purple-50 border border-purple-100 p-6 rounded-2xl">
                        <p className="text-purple-600 font-bold text-sm mb-1">Total Pendapatan</p>
                        <p className="text-3xl font-black text-[#1B2E20]">{formatRupiah(products.reduce((sum, p) => sum + Number(p.total_revenue || 0), 0))}</p>
                    </div>
                </div>

                {/* PRODUCTS TABLE */}
                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">Produk</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Harga</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-center">Terjual</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Pendapatan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {products.length > 0 ? products.map((product, index) => (
                                <tr key={product.product_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                                <img
                                                    src={product.image_url}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{product.name}</p>
                                                <p className="text-xs text-gray-500 font-mono">{product.product_id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-600">{formatRupiah(product.price)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                                            {product.total_sold || 0} Unit
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-[#66C275]">{formatRupiah(product.total_revenue || 0)}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic">
                                        {search ? `Tidak ada produk dengan kata kunci "${search}".` : 'Tidak ada data produk.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </AdminLayout>
    );
}
