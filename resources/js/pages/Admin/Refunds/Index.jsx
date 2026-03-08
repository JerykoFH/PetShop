import React, { useState } from 'react';
import { Head, router, useForm, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminRefundIndex({ auth, refunds, currentStatus }) {
    const [selectedRefund, setSelectedRefund] = useState(null);
    const [actionType, setActionType] = useState(null); // 'approve' or 'reject'

    const { data, setData, post, processing, reset, errors } = useForm({
        rejection_reason: '',
    });

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0
    }).format(num);

    const handleFilter = (status) => {
        router.get('/admin/refunds', { status: status }, {
            preserveState: true,
            replace: true
        });
    };

    const getFilterClass = (statusName) => {
        const activeClass = "bg-blue-600 text-white shadow-md";
        const inactiveClass = "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50";
        return `px-4 py-2 rounded-full text-sm font-bold transition-all ${currentStatus === statusName ? activeClass : inactiveClass}`;
    };

    const handleApproveClick = (refund) => {
        setSelectedRefund(refund);
        setActionType('approve');
    };

    const submitApproval = () => {
        post(`/admin/refunds/${selectedRefund.refund_id}/approve`, {
            onSuccess: () => {
                setSelectedRefund(null);
            }
        });
    };

    const handleRejectClick = (refund) => {
        setSelectedRefund(refund);
        setActionType('reject');
        setData('rejection_reason', '');
    };

    const submitRejection = (e) => {
        e.preventDefault();
        post(`/admin/refunds/${selectedRefund.refund_id}/reject`, {
            onSuccess: () => {
                setSelectedRefund(null);
                reset();
            }
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Pending</span>;
            case 'approved': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Disetujui</span>;
            case 'rejected': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Ditolak</span>;
            default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">{status}</span>;
        }
    };

    return (
        <AdminLayout user={auth.user}>
            <Head>
                <title>Manajemen Refund</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <div>
                            <h1 className="text-2xl font-extrabold text-gray-900">Manajemen Refund</h1>
                            <p className="text-sm text-gray-500">Kelola permintaan refund dari pelanggan.</p>
                        </div>

                        <div className="flex gap-2 bg-gray-100 p-1 rounded-full">
                            <button onClick={() => handleFilter('all')} className={getFilterClass('all')}>
                                Semua
                            </button>
                            <button onClick={() => handleFilter('pending')} className={getFilterClass('pending')}>
                                Pending
                            </button>
                            <button onClick={() => handleFilter('approved')} className={getFilterClass('approved')}>
                                Disetujui
                            </button>
                            <button onClick={() => handleFilter('rejected')} className={getFilterClass('rejected')}>
                                Ditolak
                            </button>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-xl border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-6 py-4">Refund ID</th>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Bukti</th>
                                        <th className="px-6 py-4">Total</th>
                                        <th className="px-6 py-4">Alasan</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {refunds.data && refunds.data.length > 0 ? (
                                        refunds.data.map((refund) => (
                                            <tr key={refund.refund_id} className="bg-white border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-mono font-medium text-gray-900">
                                                    {refund.refund_id}
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs">
                                                    {refund.order?.order_id || '-'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-gray-800">{refund.user?.name || 'Unknown'}</div>
                                                    <div className="text-xs text-gray-500">{refund.user?.email || '-'}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2 overflow-hidden p-1">
                                                        {refund.evidences && refund.evidences.length > 0 ? (
                                                            refund.evidences.map((evidence, idx) => (
                                                                evidence.file_type === 'photo' ? (
                                                                    <a
                                                                        key={evidence.id}
                                                                        href={`/storage/${evidence.file_path}`}
                                                                        target="_blank"
                                                                        className="relative inline-block h-12 w-12 rounded-lg ring-2 ring-white hover:z-10 hover:scale-110 transition-transform cursor-zoom-in shadow-sm bg-gray-100"
                                                                        title="Lihat Foto"
                                                                    >
                                                                        <img src={`/storage/${evidence.file_path}`} className="h-full w-full object-cover rounded-lg" alt="Bukti" />
                                                                    </a>
                                                                ) : (
                                                                    <a
                                                                        key={evidence.id}
                                                                        href={`/storage/${evidence.file_path}`}
                                                                        target="_blank"
                                                                        className="relative inline-block h-12 w-12 rounded-lg ring-2 ring-white bg-gray-900 flex items-center justify-center hover:z-10 hover:scale-110 transition-transform shadow-sm"
                                                                        title="Lihat Video"
                                                                    >
                                                                        <span className="material-symbols-outlined text-white text-xl">play_circle</span>
                                                                    </a>
                                                                )
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-gray-400 italic"> - </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-gray-900">
                                                    {formatRupiah(refund.order?.final_amount || 0)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="max-w-xs truncate text-xs" title={refund.reason_refund}>
                                                        {refund.reason_refund}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(refund.status)}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {refund.status === 'pending' ? (
                                                        <div className="flex gap-2 justify-end">
                                                            <button
                                                                onClick={() => handleApproveClick(refund)}
                                                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm"
                                                            >
                                                                Setuju
                                                            </button>
                                                            <button
                                                                onClick={() => handleRejectClick(refund)}
                                                                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm"
                                                            >
                                                                Tolak
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs italic">Selesai diproses</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="8" className="px-6 py-10 text-center text-gray-500">
                                            Tidak ada permintaan refund dengan status "{currentStatus}".
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {refunds.links && refunds.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                                <div className="text-sm text-gray-500">
                                    Menampilkan <span className="font-semibold text-gray-700">{refunds.from || 0}</span> sampai <span className="font-semibold text-gray-700">{refunds.to || 0}</span> dari <span className="font-semibold text-gray-700">{refunds.total || 0}</span> refund
                                </div>
                                <div className="flex gap-1">
                                    {refunds.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            preserveState
                                            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${link.active
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : link.url
                                                    ? 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Rejection */}
            {selectedRefund && actionType === 'reject' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900">Tolak Refund</h3>
                            <button onClick={() => setSelectedRefund(null)} className="text-gray-400 hover:text-red-500 transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        <form onSubmit={submitRejection}>
                            <div className="p-6 space-y-4">
                                <div className="bg-red-50 p-5 rounded-xl border border-red-100">
                                    <p className="text-sm font-bold text-red-900 mb-3 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-sm">info</span> Detail Refund
                                    </p>
                                    <div className="text-xs text-red-800 space-y-1.5">
                                        <div className="grid grid-cols-3 border-b border-red-100 pb-1.5">
                                            <span className="font-semibold">Order ID</span>
                                            <span className="col-span-2 font-mono">: {selectedRefund.order?.order_id}</span>
                                        </div>
                                        <div className="grid grid-cols-3 border-b border-red-100 pb-1.5">
                                            <span className="font-semibold">Customer</span>
                                            <span className="col-span-2">: {selectedRefund.user?.name}</span>
                                        </div>
                                        <div className="grid grid-cols-3 border-b border-red-100 pb-1.5">
                                            <span className="font-semibold">Alasan Refund</span>
                                            <span className="col-span-2">: {selectedRefund.reason_refund}</span>
                                        </div>
                                    </div>

                                    {/* Evidence Removed from here as per user request */}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-800 mb-2">Alasan Penolakan</label>
                                    <textarea
                                        value={data.rejection_reason}
                                        onChange={e => setData('rejection_reason', e.target.value)}
                                        className="w-full rounded-xl border-gray-300 focus:border-red-500 focus:ring-red-500 min-h-[100px] text-sm p-3"
                                        placeholder="Jelaskan alasan penolakan refund secara detail..."
                                        required
                                    ></textarea>
                                    <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-xs">visibility</span>
                                        Alasan ini akan dilihat oleh pelanggan
                                    </p>
                                    {errors.rejection_reason && <p className="text-red-500 text-xs mt-1 font-medium">{errors.rejection_reason}</p>}
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSelectedRefund(null)}
                                    className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-600 bg-white border border-gray-300 hover:bg-gray-100 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200 transition-all disabled:opacity-50 hover:-translate-y-1"
                                >
                                    {processing ? 'Memproses...' : 'Tolak Refund'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Approval */}
            {selectedRefund && actionType === 'approve' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900">Konfirmasi Persetujuan Refund</h3>
                            <button onClick={() => setSelectedRefund(null)} className="text-gray-400 hover:text-green-500 transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="bg-green-50 p-5 rounded-xl border border-green-100">
                                <p className="text-sm font-bold text-green-900 mb-3 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm">info</span> Detail Refund
                                </p>
                                <div className="text-xs text-green-800 space-y-1.5">
                                    <div className="grid grid-cols-3 border-b border-green-100 pb-1.5">
                                        <span className="font-semibold">Refund ID</span>
                                        <span className="col-span-2 font-mono">: {selectedRefund.refund_id}</span>
                                    </div>
                                    <div className="grid grid-cols-3 border-b border-green-100 pb-1.5">
                                        <span className="font-semibold">Order ID</span>
                                        <span className="col-span-2 font-mono">: {selectedRefund.order?.order_id}</span>
                                    </div>
                                    <div className="grid grid-cols-3 border-b border-green-100 pb-1.5">
                                        <span className="font-semibold">Customer</span>
                                        <span className="col-span-2">: {selectedRefund.user?.name}</span>
                                    </div>
                                    <div className="grid grid-cols-3 border-b border-green-100 pb-1.5">
                                        <span className="font-semibold">Total</span>
                                        <span className="col-span-2 font-bold">: {formatRupiah(selectedRefund.order?.final_amount || 0)}</span>
                                    </div>
                                    <div className="grid grid-cols-3 border-b border-green-100 pb-1.5">
                                        <span className="font-semibold">Alasan Refund</span>
                                        <span className="col-span-2">: {selectedRefund.reason_refund}</span>
                                    </div>
                                </div>

                                {/* Evidence Removed from here as per user request */}
                            </div>

                            <div className="bg-yellow-50 p-5 rounded-xl border border-yellow-200 shadow-sm">
                                <p className="text-sm font-bold text-yellow-900 mb-2 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-yellow-600 text-sm">warning</span> Perhatian
                                </p>
                                <p className="text-xs text-yellow-800 mb-2">
                                    Dengan menyetujui refund ini, sistem akan otomatis:
                                </p>
                                <ul className="text-xs text-yellow-800 list-disc list-inside space-y-1.5 ml-1">
                                    <li>Mengembalikan stok produk ke inventory</li>
                                    <li>Mengubah status pembayaran menjadi <strong>"Refunded"</strong></li>
                                    <li>Mengubah status pesanan menjadi <strong>"Refunded"</strong></li>
                                </ul>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setSelectedRefund(null)}
                                className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-600 bg-white border border-gray-300 hover:bg-gray-100 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submitApproval}
                                disabled={processing}
                                className="px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200 transition-all disabled:opacity-50 hover:-translate-y-1"
                            >
                                {processing ? 'Memproses...' : 'Setujui Refund'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
