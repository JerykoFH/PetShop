import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
// IMPORT LAYOUT (Pastikan path-nya sesuai folder kamu)
import AdminLayout from '@/layouts/AdminLayout';

export default function ProductIndex({ products, categories = [], filters }) {
    const { auth } = usePage().props;
    const { data: listProducts, links } = products;

    const [search, setSearch] = useState(filters?.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    
    // [UPDATE]: Menambahkan field 'active' default 1
    const [form, setForm] = useState({
        product_id: '',
        name: '',
        description: '',
        price: '',
        stock: '', 
        category_id: '',
        active: 1, // Default aktif
        image: null, 
    });

    const getInitials = (name) => name ? name.charAt(0).toUpperCase() : '?';
    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

    const getProductImage = (prod) => {
        if (prod.images && prod.images.length > 0) {
            return `/storage/${prod.images[0].image_url}`;
        }
        return 'https://placehold.co/150?text=No+Image';
    };

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearch(query);
        router.get('/admin/products', { search: query }, {
            preserveState: true,
            replace: true,
        });
    };

    const openModal = (product = null) => {
        if (product) {
            setIsEditMode(true);
            setForm({
                product_id: product.product_id,
                name: product.name,
                description: product.description || '',
                price: product.price,
                stock: product.stock_qty, 
                category_id: product.categories?.[0]?.category_id || '',
                active: product.active, // [UPDATE]: Ambil status dari database
                image: null 
            });
        } else {
            setIsEditMode(false);
            setForm({ product_id: '', name: '', description: '', price: '', stock: '', category_id: '', active: 1, image: null });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('description', form.description);
        formData.append('price', form.price);
        formData.append('stock', form.stock);
        formData.append('category_id', form.category_id);
        formData.append('active', form.active); // [UPDATE]: Kirim status ke backend
        if (form.image) formData.append('image', form.image);

        if (isEditMode) {
            formData.append('_method', 'PUT'); 
            router.post(`/admin/products/${form.product_id}`, formData, {
                forceFormData: true,
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Produk berhasil diupdate!'); },
                onError: (err) => { console.error(err); Alert.error('Gagal update, periksa inputan.'); }
            });
        } else {
            router.post('/admin/products', formData, {
                forceFormData: true,
                onSuccess: () => { setIsModalOpen(false); Alert.notify('Produk berhasil dibuat!'); },
                onError: (err) => { console.error(err); Alert.error('Gagal buat produk, lengkapi data.'); }
            });
        }
    };

    const handleDelete = (id) => {
        Alert.confirm('Hapus Produk?', 'Produk akan dihapus permanen atau dinonaktifkan jika ada riwayat transaksi.', () => {
            router.delete(`/admin/products/${id}`, { 
                onSuccess: () => Alert.notify('Proses berhasil!') 
            });
        });
    };

    return (
        <AdminLayout title="Manajemen Produk">
            <Head>
                <title>Manajemen Produk</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="mx-auto max-w-6xl">
                
                {/* TOOLBAR */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                    <div className="relative w-full sm:w-72">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                        <input type="text" placeholder="Cari nama / SKU..." value={search} onChange={handleSearch} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] transition-all text-sm" />
                    </div>
                    <button onClick={() => openModal()} className="bg-[#66C275] hover:bg-green-600 text-[#1B2E20] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/20 transition-all"><span className="material-symbols-outlined">add</span> Tambah Produk</button>
                </div>

                {/* TABLE */}
                <div className="bg-white rounded-[1.5rem] shadow-sm border border-[#e2ede5] overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#F4F9F6] border-b border-[#e2ede5]">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-600">Info Produk (SKU)</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Kategori</th>
                                <th className="px-6 py-4 font-bold text-gray-600">Harga</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-center">Stok</th>
                                <th className="px-6 py-4 font-bold text-gray-600 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2ede5]">
                            {listProducts.length > 0 ? listProducts.map((prod) => (
                                <tr key={prod.product_id} className={`hover:bg-gray-50 transition-colors ${prod.active == 0 ? 'bg-gray-50 opacity-75' : ''}`}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 shrink-0">
                                                <img src={getProductImage(prod)} alt={prod.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-gray-800 line-clamp-1">{prod.name}</p>
                                                    {/* [UPDATE]: Badge jika Non-Aktif */}
                                                    {prod.active == 0 && <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-bold">Non-Aktif</span>}
                                                </div>
                                                <p className="text-xs text-gray-500 font-mono font-bold">{prod.stock_keeping_unit || prod.product_id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {prod.categories && prod.categories.length > 0 ? (
                                            <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-bold">{prod.categories[0].category_name}</span>
                                        ) : <span className="text-gray-400 text-xs italic">Tanpa Kategori</span>}
                                    </td>
                                    <td className="px-6 py-4 font-bold">{formatRupiah(prod.price)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${prod.stock_qty > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{prod.stock_qty} Pcs</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openModal(prod)} className="size-9 flex items-center justify-center bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors border border-yellow-200"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                                            <button onClick={() => handleDelete(prod.product_id)} className="size-9 flex items-center justify-center bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-200"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500">Tidak ada produk ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* PAGINATION */}
                <div className="mt-6 flex justify-center items-center gap-1 flex-wrap">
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
                    <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
                        <h3 className="text-xl font-bold mb-4">{isEditMode ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div><label className="block text-sm font-bold text-gray-700 mb-1">Nama Produk</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="Contoh: Whiskas Tuna" required /></div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Kategori</label>
                                    <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" required>
                                        <option value="">Pilih...</option>
                                        {categories && categories.length > 0 ? (
                                            categories.map(cat => (
                                                <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                                            ))
                                        ) : (
                                            <option disabled>Tidak ada kategori</option>
                                        )}
                                    </select>
                                </div>
                                <div><label className="block text-sm font-bold text-gray-700 mb-1">Stok (Pcs)</label><input type="number" min="0" onInput={(e) => {if(e.target.value < 0) e.target.value = 0;}} value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="0" required /></div>
                            </div>

                            {/* [UPDATE]: FIELD STATUS PRODUK */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Status Produk</label>
                                <select value={form.active} onChange={e => setForm({...form, active: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]">
                                    <option value="1">Aktif (Tampil di Katalog)</option>
                                    <option value="0">Tidak Aktif (Disembunyikan)</option>
                                </select>
                                {form.active == 0 && <p className="text-xs text-red-500 mt-1">Produk tidak akan muncul di halaman pembeli.</p>}
                            </div>

                            <div><label className="block text-sm font-bold text-gray-700 mb-1">Harga (Rp)</label><input type="number" min="0" onInput={(e) => {if(e.target.value < 0) e.target.value = 0;}} value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" placeholder="0" required /></div>
                            <div><label className="block text-sm font-bold text-gray-700 mb-1">Gambar Produk</label><input type="file" onChange={e => setForm({...form, image: e.target.files[0]})} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"/><p className="text-xs text-gray-400 mt-1">Upload gambar baru untuk mengganti yang lama.</p></div>
                            <div><label className="block text-sm font-bold text-gray-700 mb-1">Deskripsi</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275]" rows="2" placeholder="Penjelasan singkat produk..."></textarea></div>
                            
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