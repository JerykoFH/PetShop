import React, { useState } from 'react';
import { Head, useForm, router, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Alert from '@/utils/Alert'; // Import Alert

// Terima props 'currentStatus' dan 'deliveryServices' dari Controller
export default function AdminOrderIndex({ auth, orders, currentStatus, deliveryServices }) {
    const [selectedOrder, setSelectedOrder] = useState(null);

    const { data, setData, post, processing, reset, transform } = useForm({
        service_id: deliveryServices.length > 0 ? deliveryServices[0].service_id : '',
        resi_code: '',
    });

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0
    }).format(num);

    // --- LOGIC FILTER (BARU) ---
    const handleFilter = (status) => {
        // Kita suruh Inertia buka URL dengan parameter status
        // Contoh: /admin/orders?status=processing
        router.get('/admin/orders', { status: status }, {
            preserveState: true, // Biar state gak ilang
            replace: true        // Biar gak menuhin history browser
        });
    };

    const handleShipClick = (order) => {
        setSelectedOrder(order);
        setData({
            service_id: deliveryServices.length > 0 ? deliveryServices[0].service_id : '',
            resi_code: ''
        });
    };

    const handleUpdateStatus = (orderId, newStatus) => {
        transform((data) => ({
            service_id: data.service_id,
            tracking_number: data.resi_code,
            status: newStatus
        }));

        const url = `/admin/orders/${orderId}/ship`;

        post(url, {
            onSuccess: () => {
                setSelectedOrder(null);
                reset();
                Alert.notify('Pengiriman berhasil diproses!');
            },
            onError: (errors) => {
                // validation error handled by Inertia usually, but alert ok
                if(errors.service_id) Alert.error(errors.service_id);
                if(errors.tracking_number) Alert.error(errors.tracking_number);
                console.error(errors);
            }
        });
    };

    // Helper untuk style tombol filter
    const getFilterClass = (statusName) => {
        const activeClass = "bg-blue-600 text-white shadow-md";
        const inactiveClass = "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50";
        // Cek apakah status ini yang lagi dipilih
        return `px-4 py-2 rounded-full text-sm font-bold transition-all ${currentStatus === statusName ? activeClass : inactiveClass}`;
    };

    return (
        <AdminLayout user={auth.user}>
            <Head>
                <title>Manajemen Pesanan</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <div>
                            <h1 className="text-2xl font-extrabold text-gray-900">Pesanan Masuk</h1>
                            <p className="text-sm text-gray-500">Kelola pengiriman dan update status pesanan.</p>
                        </div>

                        {/* --- TOMBOL FILTER (BARU) --- */}
                        <div className="flex gap-2 bg-gray-100 p-1 rounded-full">
                            <button onClick={() => handleFilter('all')} className={getFilterClass('all')}>
                                Semua
                            </button>
                            <button onClick={() => handleFilter('processing')} className={getFilterClass('processing')}>
                                Perlu Proses
                            </button>
                            <button onClick={() => handleFilter('shipped')} className={getFilterClass('shipped')}>
                                Dikirim
                            </button>
                            <button onClick={() => handleFilter('completed')} className={getFilterClass('completed')}>
                                Selesai
                            </button>
                            <Link href="/admin/refunds" className="px-4 py-2 rounded-full text-sm font-bold transition-all bg-white text-gray-600 border border-gray-200 hover:bg-gray-50">
                                Refund
                            </Link>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-xl border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Total</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Resi</th>
                                        <th className="px-6 py-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.data && orders.data.length > 0 ? (
                                        orders.data.map((order) => (
                                            <tr key={order.order_id} className="bg-white border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-mono font-medium text-gray-900">
                                                    {order.order_id}
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        {new Date(order.created_at).toLocaleDateString('id-ID')}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-gray-800">{order.user?.name || 'Guest'}</div>
                                                    <div className="text-xs text-gray-500 truncate max-w-[200px]">
                                                        {order.shipping_address}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-gray-900">
                                                    {formatRupiah(order.final_amount)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border 
                                                        ${order.status === 'processing' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                                            order.status === 'shipped' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                                                order.status === 'completed' ? 'bg-green-100 text-green-800 border-green-200' :
                                                                    order.status === 'refunded' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                                                                        'bg-gray-100 text-gray-800'}`}>
                                                        {order.status.toUpperCase()}
                                                    </span>
                                                    {order.refund && (
                                                        <div className="mt-1">
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${order.refund.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                                order.refund.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                                    'bg-red-100 text-red-700'
                                                                }`}>
                                                                Refund: {order.refund.status}
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-gray-600">
                                                    {order.tracking_number || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {order.status === 'processing' ? (
                                                        <button
                                                            onClick={() => handleShipClick(order)}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-2 ml-auto"
                                                        >
                                                            <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                                                            Proses
                                                        </button>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs italic">Selesai/Dikirim</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                                            Tidak ada pesanan dengan status "{currentStatus}".
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination */}
                        <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                            {orders.links && orders.links.length > 3 && (
                                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <div className="text-sm text-gray-700">
                                        Menampilkan <span className="font-medium">{orders.from}</span> sampai <span className="font-medium">{orders.to}</span> dari <span className="font-medium">{orders.total}</span> hasil
                                    </div>
                                    <div className="flex z-0 inline-flex shadow-sm rounded-md -space-x-px" aria-label="Pagination">
                                        {orders.links.map((link, k) => {
                                            let label = link.label;
                                            if (label.includes('&laquo; Previous')) label = 'Sebelumnya';
                                            if (label.includes('Next &raquo;')) label = 'Selanjutnya';
                                            
                                            const className = `relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                link.active
                                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''} ${
                                                k === 0 ? 'rounded-l-md' : ''
                                            } ${
                                                k === orders.links.length - 1 ? 'rounded-r-md' : ''
                                            }`;

                                            if (link.url === null) {
                                                return (
                                                    <div
                                                        key={k}
                                                        dangerouslySetInnerHTML={{ __html: label }}
                                                        className={className}
                                                    />
                                                );
                                            }

                                            return (
                                                <Link
                                                    key={k}
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{ __html: label }}
                                                    className={className}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DETAIL */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}></div>
                    <div className="relative bg-white dark:bg-[#1a2e1a] w-full max-w-2xl rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                            <div><h3 className="text-xl font-bold flex items-center gap-2">Detail Pesanan</h3><p className="text-sm text-gray-500 font-mono mt-1">ID: {selectedOrder.order_id}</p></div>
                            <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-full hover:bg-gray-100"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <div className="flex flex-col gap-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                            <div className="bg-[#F4F9F6] p-4 rounded-xl border border-[#e2ede5]">
                                <h4 className="font-bold text-sm mb-2 text-[#66C275]">Informasi Pengiriman</h4>
                                <p className="font-bold text-sm">{selectedOrder.user?.name || selectedOrder.customer_name || 'Guest'}</p>
                                <p className="text-sm text-gray-600 mt-1">{selectedOrder.shipping_address}</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-sm mb-3">Barang yang Dibeli ({selectedOrder.items?.length || 0} Item)</h4>
                                <div className="space-y-3">
                                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                                        selectedOrder.items.map((item, idx) => (
                                            <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl">
                                                <div className="flex gap-3 items-center">
                                                    <div className="size-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                                        <img 
                                                            src={item.product?.primary_image?.full_url || 'https://placehold.co/100?text=No+Image'} 
                                                            className="w-full h-full object-cover" 
                                                            alt={item.product?.name || 'Product'} 
                                                        />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm">{item.product?.name || 'Unknown Product'}</p>
                                                        <p className="text-xs text-gray-500">{item.quantity} x {formatRupiah(item.price_each)}</p>
                                                    </div>
                                                </div>
                                                <p className="font-bold text-sm">{formatRupiah(item.price_each * item.quantity)}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">Data item tidak tersedia.</p>
                                    )}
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
                            <div><p className="text-xs text-gray-500">Total Tagihan</p><p className="text-xl font-black text-[#66C275]">{formatRupiah(selectedOrder.final_amount)}</p></div>
                            <div className="flex gap-3">
                                <button onClick={() => setSelectedOrder(null)} className="px-5 py-2.5 rounded-full font-bold text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">Tutup</button>
                                {selectedOrder.status === 'processing' && (
                                    <button onClick={() => handleUpdateStatus(selectedOrder.order_id, 'shipped')} disabled={processing} className="px-5 py-2.5 rounded-full font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all disabled:opacity-50"><span className="material-symbols-outlined text-[18px]">local_shipping</span> {processing ? 'Memproses...' : 'Kirim Barang Sekarang'}</button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}