import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function OrderIndex({ auth, orders }) {
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [refundModalOpen, setRefundModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [selectedOrderForRefund, setSelectedOrderForRefund] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'error' });

    const showNotification = (message, type = 'error') => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: 'error' }), 3000);
    };

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        order_id: '',
        product_id: '',
        rating: 5,
        comment: '',
        photos: [],
        video: null,
    });

    const { data: refundData, setData: setRefundData, post: postRefund, processing: refundProcessing, errors: refundErrors, reset: resetRefund, clearErrors: clearRefundErrors } = useForm({
        reason_refund: '',
        refund_photos: [],
        refund_video: null
    });

    const openReview = (order, item) => {
        setSelectedItem({ order, item });
        setData({
            order_id: order.order_id,
            product_id: item.product_id,
            rating: 5,
            comment: '',
            photos: [],
            video: null,
        });
        clearErrors();
        setReviewModalOpen(true);
    };

    const submitReview = (e) => {
        e.preventDefault();
        post('/reviews', {
            onSuccess: () => {
                setReviewModalOpen(false);
                reset();
            },
            forceFormData: true,
        });
    };

    const openRefundModal = (order) => {
        setSelectedOrderForRefund(order);
        setRefundData({ reason_refund: '', refund_photos: [], refund_video: null });
        clearRefundErrors();
        setRefundModalOpen(true);
    };

    const submitRefund = (e) => {
        e.preventDefault();
        postRefund(`/orders/${selectedOrderForRefund.order_id}/refund`, {
            onSuccess: () => {
                setRefundModalOpen(false);
                resetRefund();
            },
            forceFormData: true, // Important for file upload
        });
    };

    // Helper untuk badge status refund
    const getRefundBadge = (refund) => {
        if (!refund) return null;

        switch (refund.status) {
            case 'pending': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Refund Diajukan</span>;
            case 'approved': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Refund Disetujui</span>;
            case 'rejected': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Refund Ditolak</span>;
            default: return null;
        }
    };

    // Helper untuk warna badge status
    const getStatusBadge = (status) => {
        switch (status) {
            case 'processing': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Sedang Dikemas</span>;
            case 'shipped': return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Dalam Pengiriman</span>;
            case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Selesai</span>;
            case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Dibatalkan</span>;
            case 'refunded': return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">Refund Berhasil</span>;
            default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">{status}</span>;
        }
    };

    return (
        <div className="bg-[#f6fbf7] min-h-screen font-sans text-slate-900">
            <Head>
                <title>Pesanan Saya - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 py-28 results-container">
                <h1 className="text-3xl font-bold mb-6">Pesanan Saya</h1>

                <div className="flex flex-col gap-6">
                    {orders.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded-xl shadow-sm">
                            <p className="text-gray-500">Belum ada pesanan.</p>
                            <Link href="/" className="text-[#66C275] font-bold mt-2 inline-block">Belanja Sekarang</Link>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div key={order.order_id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-4 border-b pb-4 border-gray-100">
                                    <div>
                                        <p className="text-xs text-gray-500">No. Pesanan</p>
                                        <p className="font-mono font-bold text-sm">{order.order_id}</p>
                                        <p className="text-xs text-gray-400 mt-1">{new Date(order.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                    <div className="text-right">
                                        {getStatusBadge(order.status)}
                                        {order.refund && (
                                            <div className="mt-2">
                                                {getRefundBadge(order.refund)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-3 mb-4">
                                    {order.items.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center group">
                                            <div className="flex items-center gap-3">
                                                <Link href={`/orders/${order.order_id}`} className="size-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 block hover:opacity-80 transition-opacity">
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </Link>
                                                <div>
                                                    <Link href={`/orders/${order.order_id}`} className="block hover:text-[#66C275] transition-colors">
                                                        <p className="text-sm font-bold line-clamp-2">{item.name}</p>
                                                    </Link>
                                                    <p className="text-xs text-gray-500">{item.quantity} x Rp {parseInt(item.price).toLocaleString('id-ID')}</p>
                                                </div>
                                            </div>

                                            {/* Review Button if Completed and Not Reviewed */}
                                            {order.status === 'completed' && !item.is_reviewed && (
                                                <button
                                                    onClick={() => openReview(order, item)}
                                                    className="bg-white border border-[#66C275] text-[#66C275] text-xs font-bold px-3 py-1.5 rounded-full hover:bg-[#66C275] hover:text-white transition-colors"
                                                >
                                                    Tulis Ulasan
                                                </button>
                                            )}
                                            {order.status === 'completed' && item.is_reviewed && (
                                                <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-sm">check_circle</span>
                                                    Diulas
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                                    <div>
                                        <p className="text-xs text-gray-500">Total Tagihan</p>
                                        <p className="font-bold text-lg text-[#66C275]">Rp {parseInt(order.final_amount).toLocaleString('id-ID')}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {/* Show Refund Rejection Reason if Rejected */}
                                        {order.refund && order.refund.status === 'rejected' && order.refund.rejection_reason && (
                                            <div className="w-full bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
                                                <p className="text-xs font-bold text-red-700 mb-1">Alasan Penolakan:</p>
                                                <p className="text-xs text-red-600">{order.refund.rejection_reason}</p>
                                            </div>
                                        )}

                                        {/* BUTTON: BAYAR SEKARANG (PENDING ONLY) */}
                                        {order.status === 'pending' && order.payment_url && (
                                            <a
                                                href={order.payment_url}
                                                className="bg-[#66C275] text-[#102210] px-4 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all hover:scale-105 shadow-sm flex items-center gap-1"
                                            >
                                                <span className="material-symbols-outlined text-sm">payments</span> Bayar
                                            </a>
                                        )}

                                        {/* BUTTON: DETAIL */}
                                        <Link
                                            href={`/orders/${order.order_id}`}
                                            className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 transition-all hover:scale-105 shadow-sm flex items-center gap-1"
                                        >
                                            Detail
                                        </Link>

                                        {/* Show Diterima button if shipped and (no refund OR refund rejected) */}
                                        {order.status === 'shipped' && (!order.refund || order.refund.status === 'rejected') && (
                                            <Link
                                                href={`/orders/${order.order_id}/complete`}
                                                method="post"
                                                as="button"
                                                preserveScroll
                                                className="bg-[#66C275] text-[#102210] px-4 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all hover:scale-105 shadow-sm"
                                            >
                                                Diterima
                                            </Link>
                                        )}

                                        {/* Show Refund button only if shipped and no existing refund */}
                                        {order.status === 'shipped' && !order.refund && (
                                            <button
                                                onClick={() => openRefundModal(order)}
                                                className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-600 transition-all hover:scale-105 shadow-sm"
                                            >
                                                Ajukan Refund
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>

            {/* Modal Review */}
            {reviewModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-6 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">Tulis Ulasan</h2>
                            <button onClick={() => setReviewModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                            <div className="size-16 bg-white rounded-lg overflow-hidden border">
                                <img src={selectedItem?.item.image} className="w-full h-full object-cover" alt="" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">{selectedItem?.item.name}</h3>
                                <p className="text-xs text-gray-500">{selectedItem?.order.order_id}</p>
                            </div>
                        </div>

                        <form onSubmit={submitReview} encType="multipart/form-data">
                            {/* Rating Stars */}
                            <div className="mb-6 text-center">
                                <p className="text-sm font-medium mb-3 text-gray-600">Berikan Rating</p>
                                <div className="flex justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            type="button"
                                            key={star}
                                            onClick={() => setData('rating', star)}
                                            className={`transition-transform hover:scale-110 ${star <= data.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                                        >
                                            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>grade</span>
                                        </button>
                                    ))}
                                </div>
                                {errors.rating && <p className="text-red-500 text-xs mt-1">{errors.rating}</p>}
                            </div>

                            {/* Comment */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-2">Ulasan Anda</label>
                                <textarea
                                    className="w-full border-gray-200 rounded-xl focus:ring-[#66C275] focus:border-[#66C275] min-h-[100px]"
                                    placeholder="Ceritakan pengalaman anda menggunakan produk ini..."
                                    value={data.comment}
                                    onChange={e => setData('comment', e.target.value)}
                                ></textarea>
                                {errors.comment && <p className="text-red-500 text-xs mt-1">{errors.comment}</p>}
                            </div>

                            {/* Upload Photos */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-2">Foto Barang (Max 3, Max 2MB/foto)</label>
                                <div className="flex gap-2 flex-wrap">
                                    <label className="size-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#66C275] hover:text-[#66C275] transition-colors text-gray-400">
                                        <span className="material-symbols-outlined mb-1">add_photo_alternate</span>
                                        <span className="text-[10px]">Add</span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files);
                                                if (files.length + data.photos.length > 3) {
                                                    showNotification('Maksimal 3 foto', 'error');
                                                    return;
                                                }
                                                // Check for size > 2MB
                                                const oversized = files.filter(file => file.size > 2 * 1024 * 1024);
                                                if (oversized.length > 0) {
                                                    showNotification(`Foto ${oversized[0].name} melebihi 2MB`, 'error');
                                                    return;
                                                }
                                                setData('photos', [...data.photos, ...files]);
                                            }}
                                        />
                                    </label>
                                    {data.photos.map((file, i) => (
                                        <div key={i} className="size-20 relative rounded-xl overflow-hidden border bg-gray-50 group">
                                            <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setData('photos', data.photos.filter((_, idx) => idx !== i))}
                                                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <span className="material-symbols-outlined text-[10px]">close</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                {errors.photos && <p className="text-red-500 text-xs mt-1">{errors.photos}</p>}
                            </div>

                            {/* Upload Video */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-2">Video Unboxing (Max 1, Max 10MB)</label>
                                {!data.video ? (
                                    <label className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#66C275] hover:text-[#66C275] transition-colors text-gray-400">
                                        <span className="material-symbols-outlined mb-1">videocam</span>
                                        <span className="text-xs">Upload Video (MP4)</span>
                                        <input
                                            type="file"
                                            accept="video/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    if (file.size > 10 * 1024 * 1024) {
                                                        showNotification('Video melebihi batas 10MB', 'error');
                                                        return;
                                                    }
                                                    setData('video', file);
                                                }
                                            }}
                                        />
                                    </label>
                                ) : (
                                    <div className="relative rounded-xl overflow-hidden border bg-black aspect-video flex items-center justify-center">
                                        <video src={URL.createObjectURL(data.video)} className="max-h-32" controls />
                                        <button
                                            type="button"
                                            onClick={() => setData('video', null)}
                                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 border border-white"
                                        >
                                            <span className="material-symbols-outlined text-sm">close</span>
                                        </button>
                                    </div>
                                )}
                                {errors.video && <p className="text-red-500 text-xs mt-1">{errors.video}</p>}
                            </div>

                            {errors.review && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">{errors.review}</div>}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setReviewModalOpen(false)}
                                    className="flex-1 py-3 rounded-xl font-bold bg-gray-100 hover:bg-gray-200 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 py-3 rounded-xl font-bold bg-[#66C275] text-[#102210] hover:brightness-110 shadow-lg shadow-green-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Mengirim...' : 'Kirim Ulasan'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Modal Refund */}
            {refundModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">Ajukan Refund</h2>
                            <button onClick={() => setRefundModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                            <p className="text-sm text-yellow-800">
                                <span className="font-bold">Perhatian:</span> Pastikan Anda memiliki alasan yang valid untuk mengajukan refund. Admin akan meninjau permintaan Anda.
                            </p>
                        </div>

                        <form onSubmit={submitRefund}>
                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-2">Alasan Refund</label>
                                <textarea
                                    className="w-full border-gray-200 rounded-xl focus:ring-[#66C275] focus:border-[#66C275] min-h-[120px]"
                                    placeholder="Jelaskan alasan Anda mengajukan refund..."
                                    value={refundData.reason_refund}
                                    onChange={e => setRefundData('reason_refund', e.target.value)}
                                    required
                                ></textarea>
                                {refundErrors.reason_refund && <p className="text-red-500 text-xs mt-1">{refundErrors.reason_refund}</p>}
                            </div>

                            {/* Evidence Photos */}
                            <div className="mb-4">
                                <label className="block text-sm font-bold mb-2">Foto Barang (Max 3, Max 2MB/foto)</label>
                                <div className="flex gap-2 flex-wrap">
                                    <label className="size-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#66C275] hover:text-[#66C275] transition-colors text-gray-400">
                                        <span className="material-symbols-outlined mb-1">add_photo_alternate</span>
                                        <span className="text-[10px]">Add</span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files);
                                                if (files.length + refundData.refund_photos.length > 3) {
                                                    showNotification('Maksimal hanya boleh 3 foto.', 'error');
                                                    return;
                                                }
                                                // Check size
                                                const oversized = files.filter(file => file.size > 2 * 1024 * 1024);
                                                if (oversized.length > 0) {
                                                    showNotification(`Foto ${oversized[0].name} melebihi 2MB.`, 'error');
                                                    return;
                                                }
                                                setRefundData('refund_photos', [...refundData.refund_photos, ...files]);
                                            }}
                                        />
                                    </label>
                                    {refundData.refund_photos && refundData.refund_photos.map((file, i) => (
                                        <div key={i} className="size-20 relative rounded-xl overflow-hidden border bg-gray-50 group">
                                            <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setRefundData('refund_photos', refundData.refund_photos.filter((_, idx) => idx !== i))}
                                                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <span className="material-symbols-outlined text-[10px]">close</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                {refundErrors && refundErrors['refund_photos.0'] && <p className="text-red-500 text-xs mt-1">{refundErrors['refund_photos.0']}</p>}
                                {refundErrors.refund_photos && <p className="text-red-500 text-xs mt-1">{refundErrors.refund_photos}</p>}
                            </div>

                            {/* Evidence Video */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-2">Video Unboxing (Max 1, Max 10MB)</label>
                                {!refundData.refund_video ? (
                                    <label className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#66C275] hover:text-[#66C275] transition-colors text-gray-400">
                                        <span className="material-symbols-outlined mb-1">videocam</span>
                                        <span className="text-xs">Upload Video (MP4)</span>
                                        <input
                                            type="file"
                                            accept="video/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    if (file.size > 10 * 1024 * 1024) {
                                                        showNotification('Video melebihi batas 10MB.', 'error');
                                                        return;
                                                    }
                                                    setRefundData('refund_video', file);
                                                }
                                            }}
                                        />
                                    </label>
                                ) : (
                                    <div className="relative rounded-xl overflow-hidden border bg-black aspect-video flex items-center justify-center">
                                        <video src={URL.createObjectURL(refundData.refund_video)} className="max-h-32" controls />
                                        <button
                                            type="button"
                                            onClick={() => setRefundData('refund_video', null)}
                                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 border border-white"
                                        >
                                            <span className="material-symbols-outlined text-sm">close</span>
                                        </button>
                                    </div>
                                )}
                                {refundErrors.refund_video && <p className="text-red-500 text-xs mt-1">{refundErrors.refund_video}</p>}
                            </div>

                            {refundErrors.refund && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">{refundErrors.refund}</div>}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setRefundModalOpen(false)}
                                    className="flex-1 py-3 rounded-xl font-bold bg-gray-100 hover:bg-gray-200 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={refundProcessing}
                                    className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {refundProcessing ? 'Mengirim...' : 'Ajukan Refund'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Notification Toast */}
            {notification.show && (
                <div className={`fixed top-4 right-4 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${notification.type === 'success' ? 'bg-white border-l-4 border-green-500 text-green-800' : 'bg-white border-l-4 border-red-500 text-red-800'}`}>
                    <span className={`material-symbols-outlined ${notification.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                        {notification.type === 'success' ? 'check_circle' : 'error'}
                    </span>
                    <div>
                        <p className="font-bold text-sm">{notification.type === 'success' ? 'Berhasil' : 'Peringatan'}</p>
                        <p className="text-xs">{notification.message}</p>
                    </div>
                    <button onClick={() => setNotification({ ...notification, show: false })} className="ml-4 text-gray-400 hover:text-gray-600">
                        <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                </div>
            )}
        </div>
    );
}