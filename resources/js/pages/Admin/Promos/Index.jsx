import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
import AdminLayout from '@/layouts/AdminLayout';

// TERIMA PROPS 'products' DARI CONTROLLER
export default function PromoIndex({ promos, products }) {
    const { data: listPromos, links } = promos;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    const [form, setForm] = useState({
        id: '',
        promo_name: '',
        promo_code: '',
        start_date: '',
        end_date: '',
        discount_value: '',
        min_purchase: '',
        product_id: 'GLOBAL' // Default ke GLOBAL
    });

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

    const openModal = (promo = null) => {
        if (promo) {
            setIsEditMode(true);
            const rule = promo.rules && promo.rules.length > 0 ? promo.rules[0] : {};

            setForm({
                id: promo.promo_id,
                promo_name: promo.promo_name,
                promo_code: promo.promo_code,
                start_date: promo.start_date,
                end_date: promo.end_date,
                discount_value: rule.discount_value || 0,
                min_purchase: rule.min_purchase || 0,
                // Jika null di database, set ke 'GLOBAL' di form. Jika ada ID, pakai ID-nya.
                product_id: rule.product_id ? rule.product_id : 'GLOBAL'
            });
        } else {
            setIsEditMode(false);
            setForm({
                id: '', promo_name: '', promo_code: '', start_date: '', end_date: '',
                discount_value: '', min_purchase: '', product_id: 'GLOBAL'
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Kirim data form (termasuk product_id yang isinya 'GLOBAL' atau ID Produk)
        if (isEditMode) {
            router.put(`/admin/promos/${form.id}`, form, {
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Promo diupdate!'); },
                onError: (err) => Alert.error('Gagal update, cek inputan.')
            });
        } else {
            router.post('/admin/promos', form, {
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Promo dibuat!'); },
                onError: (err) => Alert.error('Gagal buat, cek inputan.')
            });
        }
    };

    const handleDelete = (id) => {
        Alert.confirm('Hapus Promo?', 'Data akan dihapus permanen.', () => {
            router.delete(`/admin/promos/${id}`, { onSuccess: () => Alert.notify('Promo dihapus!') });
        });
    };

    const handleToggleStatus = (promo) => {
        const newStatus = promo.active ? 0 : 1;
        router.patch(`/admin/promos/${promo.promo_id}/status`, { active: newStatus }, {
            preserveScroll: true,
            onSuccess: () => Alert.notify(`Promo ${newStatus ? 'diaktifkan' : 'dinonaktifkan'}!`),
            onError: (err) => Alert.error('Gagal update status.')
        });
    };

    return (
        <AdminLayout title="Kelola Promo">
            <Head>
                <title>Manajemen Admin</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div><h1 className="text-2xl font-bold">Daftar Promo</h1><p className="text-gray-500">Kelola kode diskon toko atau produk spesifik.</p></div>
                    <button onClick={() => openModal()} className="bg-[#66C275] hover:bg-green-600 text-[#1B2E20] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/20 transition-all"><span className="material-symbols-outlined">add</span> Tambah Promo</button>
                </div>

                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">Kode & Target</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Periode</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Diskon</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Min. Belanja</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Status</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {listPromos.length > 0 ? listPromos.map((promo) => {
                                const rule = promo.rules && promo.rules.length > 0 ? promo.rules[0] : {};
                                return (
                                    <tr key={promo.promo_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs">{promo.promo_code || promo.promo_id}</span>
                                                {/* Badge Target Produk */}
                                                {rule.product_id ? (
                                                    <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded font-bold border border-orange-200">Spesifik: {rule.product_id}</span>
                                                ) : (
                                                    <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold border border-purple-200">Global (Semua)</span>
                                                )}
                                            </div>
                                            <p className="font-bold text-gray-800 mt-1">{promo.promo_name}</p>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600">
                                            <div>{promo.start_date}</div>
                                            <div className="text-gray-400">s/d</div>
                                            <div>{promo.end_date}</div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-[#66C275]">{formatRupiah(rule.discount_value || 0)}</td>
                                        <td className="px-6 py-4">{formatRupiah(rule.min_purchase || 0)}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleToggleStatus(promo)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#66C275] focus:ring-offset-2 ${promo.active ? 'bg-[#66C275]' : 'bg-gray-300'
                                                    }`}
                                            >
                                                <span
                                                    className={`${promo.active ? 'translate-x-6' : 'translate-x-1'
                                                        } inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow`}
                                                />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => openModal(promo)} className="size-8 flex items-center justify-center bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"><span className="material-symbols-outlined text-lg">edit</span></button>
                                                <button onClick={() => handleDelete(promo.promo_id)} className="size-8 flex items-center justify-center bg-red-100 text-red-700 rounded-lg hover:bg-red-200"><span className="material-symbols-outlined text-lg">delete</span></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }) : (
                                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500">Belum ada promo.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL FORM */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
                        <h3 className="text-xl font-bold mb-4">{isEditMode ? 'Edit Promo' : 'Buat Promo Baru'}</h3>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                            {/* --- PILIH TARGET PRODUK --- */}
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <label className="block text-xs font-bold text-blue-800 mb-1">Target Promo</label>
                                <select
                                    value={form.product_id}
                                    onChange={e => setForm({ ...form, product_id: e.target.value })}
                                    className="w-full rounded-xl border-blue-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                                >
                                    <option value="GLOBAL">🔵 Berlaku untuk SEMUA PRODUK (Global)</option>
                                    <option disabled>----------------------------------------</option>
                                    {products.map(prod => (
                                        <option key={prod.product_id} value={prod.product_id}>📦 {prod.name}</option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-blue-600 mt-1">Pilih "Semua Produk" untuk promo toko (misal: 12.12).</p>
                            </div>
                            {/* --------------------------- */}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Kode Promo</label>
                                    <input type="text" value={form.promo_code} onChange={e => setForm({ ...form, promo_code: e.target.value.toUpperCase() })} disabled={isEditMode} className={`w-full rounded-xl border-gray-200 font-mono uppercase focus:border-[#66C275] focus:ring-[#66C275] ${isEditMode ? 'bg-gray-100 text-gray-400' : ''}`} placeholder="SALE1212" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Nama Promo</label>
                                    <input type="text" value={form.promo_name} onChange={e => setForm({ ...form, promo_name: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="Promo Spesial" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Diskon (Rp)</label>
                                    <input type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="10000" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Min. Belanja (Rp)</label>
                                    <input type="number" value={form.min_purchase} onChange={e => setForm({ ...form, min_purchase: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="0" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Mulai</label>
                                    <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Selesai</label>
                                    <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" required />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200">Batal</button>
                                <button type="submit" className="px-5 py-2.5 rounded-xl font-bold text-[#1B2E20] bg-[#66C275] hover:bg-green-600 shadow-lg shadow-green-500/20">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}