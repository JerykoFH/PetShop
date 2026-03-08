import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react'; 
import AdminLayout from '@/layouts/AdminLayout';
import Alert from '@/utils/Alert';

export default function ReportIndex({ orders, filters, totalRevenue }) {
    // State untuk filter tanggal
    const [dateFilter, setDateFilter] = useState({
        start_date: filters.start_date,
        end_date: filters.end_date
    });

    const handleFilter = (e) => {
        e.preventDefault();

        // Validasi: End Date tidak boleh lebih kecil dari Start Date
        if (new Date(dateFilter.end_date) < new Date(dateFilter.start_date)) {
            Alert.error("Rentang Tanggal Invalid");
            return;
        }

        router.get('/admin/reports', dateFilter, { preserveState: true });
    };

    const handlePrint = () => {
        // Buka tab baru ke route print dengan parameter tanggal
        const url = `/admin/reports/print?start_date=${dateFilter.start_date}&end_date=${dateFilter.end_date}`;
        window.open(url, '_blank');
    };

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

    const getStatusBadge = (status) => {
        switch (status) {case 'completed': return <span className="px-2 py-1 rounded-md text-xs font-bold uppercase bg-green-100 text-green-700">COMPLETED</span>;
            case 'completed': return <span className="px-2 py-1 rounded-md text-xs font-bold uppercase bg-green-100 text-green-700">COMPLETED</span>;
        }
    };

    return (
        // BUNGKUS DENGAN ADMIN LAYOUT
        <AdminLayout title="Laporan Penjualan">
            <Head>
                <title>Laporan Penjualan</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            {/* KONTEN UTAMA */}
            <div className="max-w-6xl mx-auto">

                {/* FILTER CARD */}
                <div className="bg-white rounded-2xl shadow-sm border border-[#e2ede5] p-6 mb-6">
                    <form onSubmit={handleFilter} className="flex flex-col md:flex-row items-end gap-4">
                        <div className="w-full md:w-auto">
                            <label className="block text-xs font-bold text-gray-500 mb-1">Dari Tanggal</label>
                            <input type="date" value={dateFilter.start_date} onChange={e => setDateFilter({ ...dateFilter, start_date: e.target.value })} className="rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]" required />
                        </div>
                        <div className="w-full md:w-auto">
                            <label className="block text-xs font-bold text-gray-500 mb-1">Sampai Tanggal</label>
                            <input type="date" value={dateFilter.end_date} onChange={e => setDateFilter({ ...dateFilter, end_date: e.target.value })} className="rounded-xl border-gray-200 text-sm focus:ring-[#66C275] focus:border-[#66C275]" required />
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all">
                                <span className="material-symbols-outlined text-[18px]">filter_alt</span> Terapkan Filter
                            </button>
                            <button type="button" onClick={handlePrint} className="bg-[#66C275] hover:bg-green-600 text-[#1B2E20] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-green-500/20 transition-all">
                                <span className="material-symbols-outlined text-[18px]">print</span> Cetak Laporan (PDF)
                            </button>
                        </div>
                    </form>
                </div>

                {/* SUMMARY CARD */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-green-50 border border-green-100 p-6 rounded-2xl">
                        <p className="text-green-600 font-bold text-sm mb-1">Total Omzet Periode Ini</p>
                        <p className="text-3xl font-black text-[#1B2E20]">{formatRupiah(totalRevenue)}</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl">
                        <p className="text-blue-600 font-bold text-sm mb-1">Total Transaksi</p>
                        <p className="text-3xl font-black text-[#1B2E20]">{orders.length} <span className="text-sm font-medium text-gray-500">Order</span></p>
                    </div>
                </div>

                {/* TABLE */}
                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">Tanggal</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Invoice</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Customer</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-center">Status</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {orders.length > 0 ? orders.map((order) => (
                                <tr key={order.order_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-4 font-bold font-mono text-gray-700">{order.invoice}</td>
                                    <td className="px-6 py-4">{order.user?.name || 'Guest'}</td>
                                    <td className="px-6 py-4 text-center">
                                        {getStatusBadge(order.status)}
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-[#66C275]">{formatRupiah(order.final_amount)}</td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">Tidak ada data penjualan pada tanggal yang dipilih.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </AdminLayout>
    );
}