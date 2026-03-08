import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
import AdminLayout from '@/layouts/AdminLayout'; 

export default function CategoryIndex({ categories }) {
    const { data: listCategories, links } = categories;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    
    // [UPDATE]: Tambah state 'active' default 1
    const [form, setForm] = useState({
        category_id: '',
        category_name: '', 
        description: '',
        active: 1 
    });

    const openModal = (category = null) => {
        if (category) {
            setIsEditMode(true);
            setForm({
                category_id: category.category_id,
                category_name: category.category_name, 
                description: category.description || '',
                active: category.active // [UPDATE]: Ambil status dari data
            });
        } else {
            setIsEditMode(false);
            setForm({ category_id: '', category_name: '', description: '', active: 1 });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditMode) {
            router.put(`/admin/categories/${form.category_id}`, form, {
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Kategori berhasil diupdate!'); },
                onError: () => Alert.error('Gagal update kategori.')
            });
        } else {
            router.post('/admin/categories', form, {
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Kategori berhasil dibuat!'); },
                onError: () => Alert.error('Gagal buat kategori.')
            });
        }
    };

    const handleDelete = (id) => {
        Alert.confirm('Hapus Kategori?', 'Jika kategori masih memiliki produk, statusnya akan diubah menjadi Non-Aktif.', () => {
            router.delete(`/admin/categories/${id}`, {
                onSuccess: () => Alert.notify('Proses berhasil!'),
                onError: () => Alert.error('Terjadi kesalahan.')
            });
        });
    };

    return (
        <AdminLayout title="Manajemen Kategori">
            <Head>
                <title>Manajemen Kategori</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="mx-auto max-w-5xl">
                <div className="flex justify-between items-center mb-6">
                    <div><h1 className="text-2xl font-bold">Daftar Kategori</h1><p className="text-gray-500">Kelola kelompok produk di tokomu.</p></div>
                    <button onClick={() => openModal()} className="bg-[#66C275] hover:bg-green-600 text-[#1B2E20] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/20 transition-all"><span className="material-symbols-outlined">add</span> Tambah Baru</button>
                </div>

                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">ID</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Nama Kategori</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Deskripsi</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-center">Jumlah Produk</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {listCategories.length > 0 ? listCategories.map((cat) => (
                                // [UPDATE]: Opacity kalau inactive
                                <tr key={cat.category_id} className={`hover:bg-gray-50 transition-colors ${cat.active == 0 ? 'bg-gray-50 opacity-75' : ''}`}>
                                    <td className="px-6 py-4 font-mono text-sm font-bold text-[#66C275]">{cat.category_id}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{cat.category_name}</span>
                                            {/* [UPDATE]: Badge Inactive */}
                                            {cat.active == 0 && <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-bold">Non-Aktif</span>}
                                        </div>
                                    </td> 
                                    <td className="px-6 py-4 text-gray-500 text-sm truncate max-w-xs">{cat.description || '-'}</td>
                                    <td className="px-6 py-4 text-center"><span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{cat.products_count} Item</span></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openModal(cat)} className="size-8 flex items-center justify-center bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"><span className="material-symbols-outlined text-lg">edit</span></button>
                                            <button onClick={() => handleDelete(cat.category_id)} className="size-8 flex items-center justify-center bg-red-100 text-red-700 rounded-lg hover:bg-red-200"><span className="material-symbols-outlined text-lg">delete</span></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500">Belum ada kategori. Tambah dulu yuk!</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex justify-center">
                    {links.map((link, k) => (
                        link.url ? (
                            <Link key={k} href={link.url} className={`px-4 py-2 mx-1 rounded-lg text-sm font-bold ${link.active ? 'bg-[#66C275] text-[#1B2E20]' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`} dangerouslySetInnerHTML={{ __html: link.label }} />
                        ) : (
                            <span key={k} className="px-4 py-2 mx-1 rounded-lg text-sm font-bold bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" dangerouslySetInnerHTML={{ __html: link.label }} />
                        )
                    ))}
                </div>
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
                        <h3 className="text-xl font-bold mb-4">{isEditMode ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">ID Kategori</label>
                                <input type="text" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value.toUpperCase()})} className={`w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] ${isEditMode ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`} placeholder="Contoh: FOOD, TOYS" required readOnly={isEditMode} />
                                {!isEditMode && <p className="text-xs text-gray-400 mt-1">ID tidak bisa diubah setelah dibuat. Gunakan huruf kapital.</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Nama Kategori</label>
                                <input type="text" value={form.category_name} onChange={e => setForm({...form, category_name: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="Contoh: Makanan Kucing" required />
                            </div>
                            
                            {isEditMode && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Status Kategori</label>
                                    <select value={form.active} onChange={e => setForm({...form, active: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]">
                                        <option value="1">Aktif</option>
                                        <option value="0">Tidak Aktif (Disembunyikan)</option>
                                    </select>
                                    {form.active == 0 && <p className="text-xs text-red-500 mt-1">Kategori ini tidak akan bisa dipilih saat menambah produk baru.</p>}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Deskripsi (Opsional)</label>
                                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="Penjelasan singkat..." rows="3" />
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