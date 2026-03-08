import React, { useState } from 'react';
import { Head, Link, usePage, router, useForm } from '@inertiajs/react';
import Alert from '@/utils/Alert';
// IMPORT LAYOUT (Pastikan path sesuai, folder 'layouts' huruf kecil)
import AdminLayout from '@/layouts/AdminLayout';

export default function Dashboard({ totalUsers, users, topProducts, pendingOrders, summary, lowStocks, deliveryServices }) {

    const { auth } = usePage().props;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Form untuk Proses Resi
    const { data, setData, post, processing, reset, transform } = useForm({
        service_id: deliveryServices?.length > 0 ? deliveryServices[0].service_id : '',
        resi_code: '',
    });

    const handleOpenDetail = (order) => {
        setSelectedOrder(order);

        // Reset form dengan default courier 
        setData({
            service_id: deliveryServices?.length > 0 ? deliveryServices[0].service_id : '',
            resi_code: ''
        });

        setIsModalOpen(true);
    };

    const handleUpdateStatus = (orderId, newStatus) => {
        if (newStatus === 'shipped') {
            // Logic input Resi (Sama dengan AdminOrderIndex)
            transform((data) => ({
                service_id: data.service_id,
                tracking_number: data.resi_code,
                status: newStatus
            }));

            const url = `/admin/orders/${orderId}/ship`;

            post(url, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                    Alert.notify('Pengiriman berhasil diproses!');
                },
                onError: (errors) => {
                    // validation error handled by Inertia usually
                    if (errors.service_id) Alert.error(errors.service_id);
                    if (errors.tracking_number) Alert.error(errors.tracking_number);
                }
            });
        } else {
            // Old Logic for other statuses (e.g. completed)
            // But Dashboard usually only processes 'processing' -> 'shipped'.
            // If we keep existing logic for fallback:
            const title = 'Selesaikan Pesanan?';
            const text = "Pastikan barang sudah diterima customer.";

            Alert.confirm(title, text, () => {
                router.put(`/admin/orders/${orderId}`, { status: newStatus }, {
                    preserveScroll: true,
                    onSuccess: () => {
                        setIsModalOpen(false);
                        Alert.notify('Status berhasil diperbarui!');
                    },
                    onError: (errors) => Alert.error('Gagal memperbarui status.')
                });
            });
        }
    };

    const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);

    const stats = [
        { title: 'Total Pendapatan', value: formatRupiah(summary?.revenue || 0), icon: 'payments', color: 'text-green-600', bg: 'bg-green-50' },
        { title: 'Pesanan Pending', value: `${summary?.pending || 0} Order`, icon: 'pending_actions', color: 'text-orange-600', bg: 'bg-orange-50' },
        { title: 'Total Produk', value: `${summary?.products || 0} Item`, icon: 'inventory_2', color: 'text-blue-600', bg: 'bg-blue-50' },
        { title: 'Total Customer', value: `${totalUsers} Orang`, icon: 'group', color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    return (
        // BUNGKUS DENGAN ADMIN LAYOUT
        // Title di sini akan muncul di Header atas
        <AdminLayout title="Overview">
            <Head>
                <title>Dashboard Admin - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            {/* KONTEN UTAMA (Langsung isinya saja) */}
            <div className="mx-auto max-w-7xl flex flex-col gap-8">

                {/* Greeting Section */}
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold">Halo, Bos {auth.user?.name}! 👋</h2>
                        <p className="text-gray-500">Berikut ringkasan performa toko hari ini.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="flex flex-col gap-1 rounded-[1.5rem] bg-white dark:bg-[#233626] p-6 shadow-sm border border-[#e2ede5] dark:border-[#2c4230]">
                            <div className={`w-fit p-3 rounded-xl ${stat.bg} ${stat.color} mb-2`}><span className="material-symbols-outlined">{stat.icon}</span></div>
                            <p className="text-gray-500 text-sm font-medium">{stat.title}</p>
                            <p className="text-2xl font-black">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* WARNING & SALES SPLIT */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* KOLOM KIRI (2/3): Produk Terlaris & Pesanan */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        {/* Produk Terlaris */}
                        <div className="bg-white dark:bg-[#233626] border border-[#e2ede5] rounded-[1.5rem] shadow-sm p-6">
                            <h3 className="text-lg font-bold flex items-center gap-2 mb-6"><span className="material-symbols-outlined text-yellow-500">local_fire_department</span>Produk Terlaris</h3>
                            <div className="space-y-4">
                                {topProducts.length > 0 ? topProducts.map((prod, i) => (
                                    <Link key={i} href={`/products/${prod.product_id}`} className="flex justify-between items-center p-3 rounded-xl bg-[#F4F9F6] dark:bg-[#1B2E20]/50 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all hover:scale-[1.02] group cursor-pointer">
                                        <div className="flex gap-3 items-center overflow-hidden">
                                            <span className="size-8 shrink-0 rounded-full bg-white dark:bg-[#2F4A32] flex items-center justify-center font-bold text-sm border dark:border-gray-600 shadow-sm group-hover:scale-110 transition-transform">{i + 1}</span>

                                            <div className="size-10 bg-white shrink-0 rounded-lg border border-gray-100 dark:border-gray-600 overflow-hidden group-hover:shadow-md transition-shadow">
                                                <img src={prod.image || 'https://placehold.co/100?text=Produk'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="font-bold text-sm truncate group-hover:text-[#66C275] transition-colors">{prod.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{prod.sold} Terjual</p>
                                            </div>
                                        </div>
                                        <span className="font-bold text-sm text-[#66C275] whitespace-nowrap ml-2">{formatRupiah(prod.revenue)}</span>
                                    </Link>
                                )) : <p className="text-gray-400 italic text-sm text-center py-4">Belum ada data penjualan.</p>}
                            </div>
                        </div>

                        {/* Pesanan Perlu Diproses */}
                        <div className="bg-white dark:bg-[#233626] border border-[#e2ede5] rounded-[1.5rem] shadow-sm p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold flex items-center gap-2"><span className="material-symbols-outlined text-orange-500">pending_actions</span>Pesanan Perlu Diproses</h3>
                                {pendingOrders?.length > 0 && <span className="text-xs font-bold bg-orange-100 text-orange-600 px-2 py-1 rounded-full">{pendingOrders.length} Baru</span>}
                            </div>
                            <div className="space-y-4">
                                {pendingOrders && pendingOrders.length > 0 ? (
                                    pendingOrders.map((order, i) => (
                                        <div key={i} className="flex items-center justify-between border-b border-[#e2ede5] pb-3 last:border-0">
                                            <div>
                                                <p className="font-bold text-sm">{order.invoice} - {order.customer_name}</p>
                                                <div className="flex gap-2 items-center"><p className="text-xs text-gray-500">{order.time_ago}</p><span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-yellow-100 text-yellow-700">{order.status}</span></div>
                                            </div>
                                            <div className="text-right flex flex-col items-end gap-1">
                                                <p className="font-bold text-sm text-[#66C275]">{formatRupiah(order.total_amount)}</p>
                                                <button onClick={() => handleOpenDetail(order)} className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg transition shadow-sm flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">visibility</span> Detail</button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-4 text-gray-500 text-sm">Tidak ada pesanan baru. Aman! ☕</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* KOLOM KANAN (1/3): Notifikasi Stok Menipis (BARU) */}
                    <div className="bg-white dark:bg-[#233626] border border-[#e2ede5] rounded-[1.5rem] shadow-sm p-6 h-fit">
                        <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-red-600">
                            <span className="material-symbols-outlined animate-pulse">warning</span> Stok Menipis
                        </h3>
                        <p className="text-xs text-gray-500 mb-4">Segera lakukan restock untuk barang berikut:</p>

                        <div className="space-y-3">
                            {lowStocks && lowStocks.length > 0 ? (
                                lowStocks.map((prod, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-red-50 border border-red-100">
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-red-800 line-clamp-1">{prod.name}</p>
                                            <p className="text-xs text-red-500 font-mono">{prod.product_id}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-xl font-black text-red-600">{prod.stock_qty}</span>
                                            <p className="text-[10px] font-bold text-red-400">Pcs</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 text-center">
                                    <span className="material-symbols-outlined text-4xl text-green-200 mb-2">check_circle</span>
                                    <p className="font-bold text-gray-600">Stok Aman!</p>
                                    <p className="text-xs text-gray-400">Semua produk &gt; 5 pcs.</p>
                                </div>
                            )}
                        </div>

                        {lowStocks && lowStocks.length > 0 && (
                            <Link href="/admin/stocks" className="mt-6 flex w-full justify-center items-center gap-2 bg-red-600 text-white py-2 rounded-xl text-sm font-bold hover:bg-red-700 transition shadow-lg shadow-red-500/20">
                                <span className="material-symbols-outlined text-sm">add_shopping_cart</span> Restock Sekarang
                            </Link>
                        )}
                    </div>

                </div>
            </div>

            {/* MODAL DETAIL (Tetap di dalam layout) */}
            {isModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white dark:bg-[#1a2e1a] w-full max-w-2xl rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                            <div><h3 className="text-xl font-bold flex items-center gap-2">Detail Pesanan</h3><p className="text-sm text-gray-500 font-mono mt-1">ID: {selectedOrder.order_id}</p></div>
                            <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <div className="flex flex-col gap-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                            <div className="bg-[#F4F9F6] p-4 rounded-xl border border-[#e2ede5]">
                                <h4 className="font-bold text-sm mb-2 text-[#66C275]">Informasi Pengiriman</h4>
                                <p className="font-bold text-sm">{selectedOrder.customer_name}</p>
                                <p className="text-sm text-gray-600 mt-1">{selectedOrder.shipping_address}</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-sm mb-3">Barang yang Dibeli ({selectedOrder.items?.length} Item)</h4>
                                <div className="space-y-3">
                                    {selectedOrder.items?.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl">
                                            <div className="flex gap-3 items-center">
                                                <div className="size-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200"><img src={item.image || 'https://placehold.co/100?text=No+Image'} className="w-full h-full object-cover" alt={item.name} /></div>
                                                <div><p className="font-bold text-sm">{item.name}</p><p className="text-xs text-gray-500">{item.quantity} x {formatRupiah(item.price)}</p></div>
                                            </div>
                                            <p className="font-bold text-sm">{formatRupiah(item.price * item.quantity)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* INPUT RESI & KURIR (Hanya jika Processing) */}
                            {selectedOrder.status === 'processing' && (
                                <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-3">
                                    <h4 className="font-bold text-sm text-blue-800 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                                        Proses Pengiriman
                                    </h4>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Pilih Jasa Kurir</label>
                                        <select
                                            value={data.service_id}
                                            onChange={e => setData('service_id', e.target.value)}
                                            className="w-full rounded-xl border-blue-200 focus:border-blue-500 focus:ring-blue-500 text-sm bg-white"
                                        >
                                            {deliveryServices?.map((service) => (
                                                <option key={service.service_id} value={service.service_id}>
                                                    {service.name} - {service.service_type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Nomor Resi</label>
                                        <input
                                            type="text"
                                            value={data.resi_code}
                                            onChange={e => setData('resi_code', e.target.value)}
                                            className="w-full rounded-xl border-blue-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                                            placeholder="Contoh: JP1234567890"
                                        />
                                    </div>
                                </div>
                            )}

                        </div>
                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                            <div><p className="text-xs text-gray-500">Total Tagihan</p><p className="text-xl font-black text-[#66C275]">{formatRupiah(selectedOrder.total_amount)}</p></div>
                            <div className="flex gap-3">
                                <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-full font-bold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">Tutup</button>
                                {selectedOrder.status === 'processing' && (
                                    <button onClick={() => handleUpdateStatus(selectedOrder.order_id, 'shipped')} className="px-5 py-2.5 rounded-full font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all"><span className="material-symbols-outlined text-[18px]">local_shipping</span> Kirim Barang Sekarang</button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}