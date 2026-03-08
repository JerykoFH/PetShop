import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
// Import Layout
import AdminLayout from '@/layouts/AdminLayout';

export default function StockIndex({ movements, products }) {
    const { data: logs, links } = movements;

    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [form, setForm] = useState({
        product_id: '',
        type: 'in',
        quantity: '',
        reference: ''
    });

    // 1. Cari data produk yang sedang dipilih
    const selectedProduct = products.find(p => p.product_id === form.product_id);

    // 2. LOGIKA VALIDASI STOK (Realtime Check)
    const isStockInsufficient =
        form.type === 'out' &&
        selectedProduct &&
        (parseInt(form.quantity) || 0) > selectedProduct.stock_qty;

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isStockInsufficient) {
            Alert.error('Stok tidak cukup!');
            return;
        }

        router.post('/admin/stocks', form, {
            onSuccess: () => {
                setIsModalOpen(false);
                setForm({ product_id: '', type: 'in', quantity: '', reference: '' });
                Alert.notify('Stok berhasil dicatat!');
            },
            onError: (err) => {
                console.error(err);
                Alert.error('Gagal update stok, cek inputan.');
            }
        });
    };

    return (
        // BUNGKUS DENGAN LAYOUT
        <AdminLayout title="Riwayat Stok">
            <Head>
                <title>Riwayat Stok</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            {/* KONTEN UTAMA */}
            <div className="p-8 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div><h1 className="text-2xl font-bold">Riwayat Masuk/Keluar</h1><p className="text-gray-500">Catat penambahan stok baru atau barang rusak/hilang.</p></div>
                    <button onClick={() => setIsModalOpen(true)} className="bg-[#66C275] hover:bg-green-600 text-[#1B2E20] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/20 transition-all"><span className="material-symbols-outlined">edit_note</span> Catat Stok</button>
                </div>

                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">ID & Tanggal</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Produk</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Tipe</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-center">Jumlah</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Referensi</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Oleh</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {logs.length > 0 ? logs.map((log) => (
                                <tr key={log.movement_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-[#66C275]">{log.movement_id}</p>
                                        <p className="text-xs text-gray-500">{new Date(log.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-bold">{log.product?.name || 'Produk dihapus'}</p>
                                        <p className="text-xs text-gray-400 font-mono">{log.product_id}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        {log.movement_type === 'in' && <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Masuk (In)</span>}
                                        {log.movement_type === 'out' && <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">Keluar (Out)</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center font-bold text-base">{log.movement_type === 'in' ? '+' : '-'}{log.quantity}</td>
                                    <td className="px-6 py-4 text-sm">
                                        {log.reference && log.reference.startsWith('Order #') ? (
                                            <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{log.reference}</span>
                                        ) : (
                                            <span className="text-gray-600 italic">{log.reference || '-'}</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-xs"><div className="flex flex-col"><span className="font-bold">{log.user?.name || log.created_by || 'System'}</span><span className="text-gray-400">ID: {log.user_id || '-'}</span></div></td>
                                </tr>
                            )) : (
                                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">Belum ada riwayat pergerakan stok.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-6 flex justify-center items-center gap-1 flex-wrap">
                    {links.map((link, k) => (
                        link.url ? (
                            <Link
                                key={k}
                                href={link.url}
                                preserveScroll
                                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border 
                                    ${link.active
                                        ? 'bg-[#66C275] text-[#1B2E20] border-[#66C275]'
                                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                                    }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={k}
                                className="px-3 py-2 rounded-lg text-xs font-bold bg-gray-50 text-gray-300 border border-transparent cursor-not-allowed"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        )
                    ))}
                </div>
            </div>

            {/* MODAL INPUT STOK */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
                        <h3 className="text-xl font-bold mb-4">Catat Stok Manual</h3>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Pilih Produk</label>
                                <select value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" required>
                                    <option value="">-- Pilih --</option>
                                    {products.map(prod => (
                                        <option key={prod.product_id} value={prod.product_id}>{prod.name}</option>
                                    ))}
                                </select>
                                {selectedProduct && (
                                    <p className="text-xs text-gray-500 mt-1">Stok saat ini: <span className={`font-bold ${selectedProduct.stock_qty <= 0 ? 'text-red-500' : 'text-[#66C275]'}`}>{selectedProduct.stock_qty} pcs</span></p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Jenis Pergerakan</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button type="button" onClick={() => setForm({ ...form, type: 'in' })} className={`py-2 rounded-lg font-bold border ${form.type === 'in' ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-gray-200 text-gray-500'}`}>Stok Masuk (In)</button>
                                    <button type="button" onClick={() => setForm({ ...form, type: 'out' })} className={`py-2 rounded-lg font-bold border ${form.type === 'out' ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-gray-200 text-gray-500'}`}>Stok Keluar (Out)</button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Jumlah (Pcs)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={form.quantity}
                                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                                    className={`w-full rounded-xl border focus:ring-2 transition-all ${isStockInsufficient ? 'border-red-500 focus:border-red-500 focus:ring-red-200 bg-red-50' : 'border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]'}`}
                                    placeholder="Contoh: 10"
                                    required
                                />

                                {/* PESAN PERINGATAN (Merah) */}
                                {isStockInsufficient && (
                                    <div className="flex items-center gap-2 mt-2 text-red-600 text-xs font-bold ">
                                        <p>Stok tidak cukup (Sisa: {selectedProduct.stock_qty})</p>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Keterangan / Referensi</label>
                                <textarea value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" rows="2" placeholder="Contoh: Barang datang PO-001 / Barang rusak"></textarea>
                            </div>

                            <div className="flex justify-end gap-3 mt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200">Batal</button>
                                <button
                                    type="submit"
                                    // DISABLED TOMBOL JIKA STOK KURANG
                                    disabled={isStockInsufficient}
                                    className={`px-5 py-2.5 rounded-xl font-bold text-[#1B2E20] transition-all shadow-lg ${isStockInsufficient ? 'bg-gray-300 cursor-not-allowed shadow-none text-gray-500' : 'bg-[#66C275] hover:bg-green-600 shadow-green-500/20'}`}
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}