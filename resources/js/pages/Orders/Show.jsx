import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function OrderShow({ auth, order }) {

    // --- PAY WITH XENDIT ---
    const handlePayment = () => {
        if (order.payment_url) {
            window.location.href = order.payment_url;
        } else {
            alert("Link pembayaran belum tersedia.");
        }
    };

    // Helper status badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending': return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">Menunggu Pembayaran</span>;
            case 'processing': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Sedang Dikemas</span>;
            case 'shipped': return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Dalam Pengiriman</span>;
            case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Selesai</span>;
            case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Dibatalkan</span>;
            default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">{status}</span>;
        }
    };

    return (
        <div className="bg-[#f6fbf7] dark:bg-[#102210] min-h-screen font-sans text-slate-900 dark:text-white">
            <Head>
                <title>{`Detail Pesanan ${order.order_id} - PawPaw`}</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>
            <Navbar auth={auth} />

            <main className="max-w-3xl mx-auto px-4 py-28">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
                    <Link href="/orders" className="hover:text-[#66C275]">Pesanan Saya</Link>
                    <span className="material-symbols-outlined text-xs">chevron_right</span>
                    <span className="font-bold text-slate-900 dark:text-white">Detail Pesanan</span>
                </div>

                <div className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 sm:p-8 border border-neutral-100 dark:border-neutral-800 shadow-sm">
                    {/* Header: ID & Status */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 dark:border-gray-700 pb-6 mb-6 gap-4">
                        <div>
                            <h1 className="text-xl font-bold mb-1">Detail Pesanan</h1>
                            <p className="text-sm text-gray-500">Order ID: <span className="font-mono font-bold text-slate-900 dark:text-white">{order.order_id}</span></p>
                            <p className="text-xs text-gray-400 mt-1">{order.created_at}</p>
                        </div>
                        <div>{getStatusBadge(order.status)}</div>
                    </div>

                    {/* Shipping Info */}
                    <div className="mb-8 p-4 bg-gray-50 dark:bg-[#142415] rounded-xl">
                        <h2 className="text-sm font-bold mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#66C275]">location_on</span>
                            Alamat Pengiriman
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {order.shipping_address || 'Alamat tidak tersedia'}
                        </p>
                    </div>

                    {/* Order Items */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold mb-4">Produk Dibeli</h2>
                        <div className="space-y-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex gap-4 p-4 border border-gray-100 dark:border-gray-700 rounded-2xl bg-white dark:bg-[#1a2e1a]">
                                    <div className="size-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1 line-clamp-2">{item.name}</h3>
                                        <div className="flex justify-between items-end mt-2">
                                            <p className="text-xs text-gray-500">
                                                {item.quantity} x <span className="font-medium">Rp {item.price.toLocaleString('id-ID')}</span>
                                            </p>
                                            <p className="font-bold text-sm text-[#66C275]">
                                                Rp {item.subtotal.toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
                        <h2 className="text-lg font-bold mb-4">Rincian Pembayaran</h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Ongkos Kirim</span>
                                <span>Rp {parseFloat(order.shipping_cost).toLocaleString('id-ID')}</span>
                            </div>
                            {/* Diskon calculation if needed */}
                            {parseFloat(order.total_amount) > parseFloat(order.final_amount) && (
                                <div className="flex justify-between text-[#66C275]">
                                    <span>Total Diskon</span>
                                    <span>- Rp {(parseFloat(order.total_amount) - parseFloat(order.final_amount)).toLocaleString('id-ID')}</span>
                                </div>
                            )}

                            <div className="flex justify-between text-lg font-bold mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700 text-slate-900 dark:text-white">
                                <span>Total Belanja</span>
                                <span>Rp {parseFloat(order.final_amount).toLocaleString('id-ID')}</span>
                            </div>

                            {/* TOMBOL BAYAR (Hanya jika Pending & Ada Payment URL) */}
                            {order.status === 'pending' && order.payment_url && (
                                <button
                                    onClick={handlePayment}
                                    className="w-full mt-6 bg-[#66C275] hover:bg-[#57a664] text-[#102210] font-bold py-4 rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined">payments</span> Bayar Sekarang
                                </button>
                            )}

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
