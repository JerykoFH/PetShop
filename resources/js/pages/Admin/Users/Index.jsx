import React, { useState, useEffect } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/layouts/AdminLayout';

export default function UserIndex({ users, roles, filters }) {
    // State untuk filter
    const [search, setSearch] = useState(filters.search || '');
    const [roleId, setRoleId] = useState(filters.role_id || '');
    const [joinMonth, setJoinMonth] = useState(filters.join_month || '');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);

    // Form Handling
    const { data, setData, put, delete: destroy, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        role_id: '',
        phone_number: '',
    });

    // Auto-search (Debounce 500ms)
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== (filters.search || '')) {
                applyFilter(search, roleId, joinMonth);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    // Apply Filter Function
    const applyFilter = (newSearch, newRoleId, newJoinMonth) => {
        router.get('/admin/users', {
            search: newSearch,
            role_id: newRoleId,
            join_month: newJoinMonth
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Handle Dropdown Changes directly
    const handleRoleChange = (e) => {
        const val = e.target.value;
        setRoleId(val);
        applyFilter(search, val, joinMonth);
    };

    const handleMonthChange = (e) => {
        const val = e.target.value;
        setJoinMonth(val);
        applyFilter(search, roleId, val);
    };

    // Format Date Helper
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    // Helper Badge Role
    const getRoleBadge = (roleName) => {
        switch (roleName?.toLowerCase()) {
            case 'admin':
                return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">Admin</span>;
            case 'owner': // assuming owner role name
                return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Owner</span>;
            case 'kasir': // assuming kasir role name
                return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Kasir</span>;
            case 'customer':
                return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Customer</span>;
            default:
                return <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">{roleName}</span>;
        }
    };

    // --- MODAL HANDLERS ---
    const openEditModal = (user) => {
        setEditingUserId(user.user_id);
        setData({
            // Ensure we handle both user_name (from view) and name (standard model)
            name: user.user_name || user.name || '',
            email: user.email || '',
            password: '', // Password empty on edit
            role_id: user.role_id || '',
            phone_number: user.phone_number || '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // EDIT MODE ONLY
        put(`/admin/users/${editingUserId}`, {
            onSuccess: () => closeModal(),
        });
    };

    const handleDelete = (userId) => {
        if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
            destroy(`/admin/users/${userId}`);
        }
    };

    return (
        <AdminLayout title="Daftar User">
            <Head title="Daftar User" />

            <div className="max-w-7xl mx-auto space-y-6">

                {/* HEADER & FILTERS */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <h1 className="text-xl font-bold text-gray-800">Daftar Pengguna</h1>

                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto items-center">
                        
                         {/* FILTER BULAN JOIN */}
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-sm">Join:</span>
                            <input
                                type="month"
                                className="border-gray-300 rounded-lg text-sm focus:ring-[#FF2E63] focus:border-[#FF2E63]"
                                value={joinMonth}
                                onChange={handleMonthChange}
                            />
                        </div>

                        {/* FILTER ROLE */}
                        <select
                            className="border-gray-300 rounded-lg text-sm focus:ring-[#FF2E63] focus:border-[#FF2E63] min-w-[150px]"
                            value={roleId}
                            onChange={handleRoleChange}
                        >
                            <option value="">-- Semua Role --</option>
                            {roles.map(role => (
                                <option key={role.role_id} value={role.role_id}>{role.role_name}</option>
                            ))}
                        </select>

                        {/* SEARCH BAR */}
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                <span className="material-symbols-outlined text-lg">search</span>
                            </span>
                            <input
                                type="text"
                                placeholder="Cari nama / email..."
                                className="pl-10 border-gray-300 rounded-lg text-sm w-full md:w-64 focus:ring-[#FF2E63] focus:border-[#FF2E63]"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                    </div>
                </div>

                {/* TABLE CARD */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold tracking-wider">
                                <tr>
                                    <th className="p-4 border-b">User</th>
                                    <th className="p-4 border-b">Role</th>
                                    <th className="p-4 border-b">Kontak</th>
                                    <th className="p-4 border-b">Status</th>
                                    <th className="p-4 border-b">Tanggal Bergabung</th>
                                    <th className="p-4 border-b text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {users.data.length > 0 ? (
                                    users.data.map((user) => (
                                        <tr key={user.user_id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    {user.profile_photo ? (
                                                        <img
                                                            src={`/storage/${user.profile_photo}`}
                                                            alt={user.user_name}
                                                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF2E63] to-purple-600 flex items-center justify-center text-white font-bold text-xs uppercase">
                                                            {(user.user_name || user.name || 'NN').substring(0, 2)}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-semibold text-gray-900">{user.user_name || user.name}</div>
                                                        <div className="text-xs text-gray-500">ID: {user.user_id}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {getRoleBadge(user.role_name)}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-col">
                                                    <span className="text-gray-600 flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-[14px]">mail</span>
                                                        {user.email}
                                                    </span>
                                                    <span className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-[14px]">call</span>
                                                        {user.phone_number || '-'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {user.status === 'active' ? (
                                                    <span className="text-green-600 font-semibold flex items-center gap-1 text-xs">
                                                        <span className="w-2 h-2 bg-green-500 rounded-full"></span> Active
                                                    </span>
                                                ) : (
                                                    <span className="text-red-500 font-semibold flex items-center gap-1 text-xs">
                                                        <span className="w-2 h-2 bg-red-500 rounded-full"></span> Inactive
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 text-gray-600">
                                                {formatDate(user.created_at)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => openEditModal(user)}
                                                        className="text-blue-600 hover:text-blue-800 p-1"
                                                        title="Edit"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">edit</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(user.user_id)}
                                                        className="text-red-600 hover:text-red-800 p-1"
                                                        title="Hapus"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">
                                            <div className="flex flex-col items-center">
                                                <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">search_off</span>
                                                User tidak ditemukan.
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    {users.links.length > 3 && (
                        <div className="p-4 border-t flex justify-between items-center bg-gray-50">
                            <div className="text-xs text-gray-500">
                                Menampilkan {users.from} - {users.to} dari {users.total} user
                            </div>
                            <div className="flex gap-1">
                                {users.links.map((link, i) => (
                                    link.url ? (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            className={`px-3 py-1 rounded text-xs border ${link.active
                                                ? 'bg-[#FF2E63] text-white border-[#FF2E63]'
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={i}
                                            className="px-3 py-1 rounded text-xs border bg-gray-100 text-gray-400 border-gray-200"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    )
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* MODAL */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                            <div className="p-6 border-b flex justify-between items-center">
                                <h2 className="text-lg font-bold text-gray-800">
                                    Edit User
                                </h2>
                                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                                    <input 
                                        type="text"
                                        className="w-full border-gray-300 rounded-lg focus:ring-[#FF2E63] focus:border-[#FF2E63] bg-gray-100"
                                        value={data.name}
                                        readOnly
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input 
                                        type="email"
                                        className="w-full border-gray-300 rounded-lg focus:ring-[#FF2E63] focus:border-[#FF2E63] bg-gray-100"
                                        value={data.email}
                                        readOnly
                                    />
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">No. Telepon</label>
                                    <input 
                                        type="text"
                                        className="w-full border-gray-300 rounded-lg focus:ring-[#FF2E63] focus:border-[#FF2E63] bg-gray-100"
                                        value={data.phone_number}
                                        readOnly
                                    />
                                </div>

                                {/* Role */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                    <select 
                                        className="w-full border-gray-300 rounded-lg focus:ring-[#FF2E63] focus:border-[#FF2E63]"
                                        value={data.role_id}
                                        onChange={e => setData('role_id', e.target.value)}
                                    >
                                        <option value="">-- Pilih Role --</option>
                                        {roles.map(role => (
                                            <option key={role.role_id} value={role.role_id}>{role.role_name}</option>
                                        ))}
                                    </select>
                                    {errors.role_id && <div className="text-red-500 text-xs mt-1">{errors.role_id}</div>}
                                </div>

                                <div className="pt-4 flex justify-end gap-3">
                                    <button 
                                        type="button" 
                                        onClick={closeModal}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                    >
                                        Batal
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="px-4 py-2 bg-[#FF2E63] text-white rounded-lg hover:bg-[#E10050] transition-colors shadow-lg shadow-pink-500/30 font-semibold"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </AdminLayout>
    );
}
