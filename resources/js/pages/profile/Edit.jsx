import React, { useState } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Alert from '@/utils/Alert';
import ImageCropper from '@/Components/ImageCropper';

export default function Edit({ mustVerifyEmail, status }) {
    const { auth, errors } = usePage().props;
    const user = auth.user;

    // --- EFFECT: SHOW ERROR NOTIFICATION ---
    React.useEffect(() => {
        if (errors?.photo) {
            Alert.error(errors.photo);
        }
    }, [errors]);

    // --- FORM 1: UPDATE INFO (Nama & Email) ---
    const formInfo = useForm({
        name: user.name,
        email: user.email,
    });

    // --- FORM 2: UPDATE PASSWORD ---
    const formPassword = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitInfo = (e) => {
        e.preventDefault();

        if (formInfo.data.name === user.name && formInfo.data.email === user.email) {
            Alert.error('Tidak ada perubahan data yang disimpan.');
            return;
        }

        formInfo.patch('/profile', {
            preserveScroll: true,
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();

        if (!formPassword.data.current_password || !formPassword.data.password || !formPassword.data.password_confirmation) {
            Alert.error('Mohon isi semua kolom password!');
            return;
        }

        formPassword.put('/password', {
            preserveScroll: true,
            onSuccess: () => formPassword.reset(),
            onError: () => {
                Alert.error('Gagal memperbarui password. Periksa input anda.');
            }
        });
    };

    // --- FORM 3: UPDATE PHOTO & CROP ---
    const [photoProcessing, setPhotoProcessing] = useState(false);
    const [cropImage, setCropImage] = useState(null); // Base64 of selected image

    // 1. Initial Selection
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validation
            if (!file.type.startsWith('image/')) {
                Alert.error('File harus berupa gambar.');
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                setCropImage(reader.result);
            };
            reader.readAsDataURL(file);
            // Reset input so same file can be selected again if cancelled
            e.target.value = null;
        }
    };

    // 2. Crop & Upload
    const handleCropComplete = (blob) => {
        setCropImage(null); // Close modal
        setPhotoProcessing(true);

        const formData = new FormData();
        // Append cropped blob as a file
        formData.append('photo', blob, 'profile_cropped.jpg');

        router.post('/profile/photo', formData, {
            preserveScroll: true,
            forceFormData: true,
            onFinish: () => setPhotoProcessing(false),
            onError: (errors) => {
                if (errors.photo) Alert.error(errors.photo);
            }
        });
    };

    const submitPhoto = (e) => {
        // Legacy handler - unused now but keeping function name if needed for reference, 
        // but we replaced usage in input onChange.
    };

    return (
        <div className="bg-[#F4F9F6] dark:bg-[#1B2E20] min-h-screen font-sans text-slate-900 dark:text-white pb-20">
            <Head>
                <title>Edit Profil - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>

            {/* NAVBAR */}
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 py-28 space-y-8">

                {/* Header Section */}
                <div className="text-center mb-10">
                    <div className="relative w-32 h-32 mx-auto mb-4 group">
                        <div className="w-full h-full rounded-full overflow-hidden shadow-lg shadow-green-500/20 bg-[#66C275] flex items-center justify-center text-[#1B2E20] text-5xl font-bold border-4 border-white dark:border-[#233626]">
                            {user.profile_photo ? (
                                <img src={`/storage/${user.profile_photo}`} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                user.name.charAt(0).toUpperCase()
                            )}

                            {/* Overlay Upload */}
                            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white">
                                <span className="material-symbols-outlined text-3xl mb-1">camera_alt</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider">Ganti</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                            </label>

                            {/* Loading State */}
                            {photoProcessing && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>
                    </div>

                    <h1 className="text-3xl font-black mb-2">Pengaturan Profil</h1>
                    <p className="text-gray-500 dark:text-gray-400">Kelola informasi akun dan keamanan anda di sini.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* === KOTAK 1: UPDATE INFO === */}
                    <div className="bg-white dark:bg-[#233626] border border-[#e2ede5] dark:border-[#2c4230] rounded-[2rem] p-8 shadow-sm h-fit">
                        <header className="mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#66C275]">badge</span>
                                Informasi Pribadi
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">Update nama dan alamat email anda.</p>
                        </header>

                        <form onSubmit={submitInfo} className="space-y-5">
                            <div>
                                <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">Nama Lengkap</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1a2e1a] focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none transition-all font-medium"
                                    value={formInfo.data.name}
                                    onChange={(e) => formInfo.setData('name', e.target.value)}
                                    autoComplete="name"
                                />
                                {formInfo.errors.name && <div className="text-red-500 text-sm mt-1 font-bold">{formInfo.errors.name}</div>}
                            </div>

                            <div>
                                <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1a2e1a] focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none transition-all font-medium"
                                    value={formInfo.data.email}
                                    onChange={(e) => formInfo.setData('email', e.target.value)}
                                    autoComplete="email"
                                />
                                {formInfo.errors.email && <div className="text-red-500 text-sm mt-1 font-bold">{formInfo.errors.email}</div>}
                            </div>

                            {/* Status Verifikasi Email (Optional) */}
                            {mustVerifyEmail && user.email_verified_at === null && (
                                <div className="p-4 bg-yellow-50 text-yellow-800 rounded-xl text-sm">
                                    <p className="font-bold">Email anda belum diverifikasi.</p>
                                    <Link
                                        href={route('verification.send')}
                                        method="post"
                                        as="button"
                                        className="underline text-sm text-gray-600 hover:text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        Klik di sini untuk kirim ulang verifikasi.
                                    </Link>
                                    {status === 'verification-link-sent' && (
                                        <div className="mt-2 font-medium text-sm text-green-600">
                                            Link verifikasi baru telah dikirim ke email anda.
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-4">
                                {formInfo.recentlySuccessful && (
                                    <p className="text-sm font-bold text-green-600 flex items-center gap-1 animate-pulse">
                                        <span className="material-symbols-outlined text-lg">check_circle</span> Tersimpan!
                                    </p>
                                )}
                                <button
                                    disabled={formInfo.processing}
                                    className="ml-auto bg-[#121f14] dark:bg-white text-white dark:text-[#121f14] px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
                                >
                                    {formInfo.processing ? 'Menyimpan...' : 'Simpan Profil'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* === KOTAK 2: UPDATE PASSWORD === */}
                    <div className="bg-white dark:bg-[#233626] border border-[#e2ede5] dark:border-[#2c4230] rounded-[2rem] p-8 shadow-sm h-fit">
                        <header className="mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#66C275]">lock</span>
                                Ganti Password
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">Pastikan menggunakan password yang aman.</p>
                        </header>

                        <form onSubmit={submitPassword} className="space-y-5">
                            {/* Hidden Username for Accessibility */}
                            <input
                                type="text"
                                autoComplete="username"
                                value={user.email}
                                readOnly
                                className="hidden"
                            />

                            <div>
                                <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">Password Sekarang</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1a2e1a] focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none transition-all font-medium"
                                    value={formPassword.data.current_password}
                                    onChange={(e) => formPassword.setData('current_password', e.target.value)}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                />
                                {formPassword.errors.current_password && <div className="text-red-500 text-sm mt-1 font-bold">{formPassword.errors.current_password}</div>}
                            </div>

                            <div>
                                <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">Password Baru</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1a2e1a] focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none transition-all font-medium"
                                    value={formPassword.data.password}
                                    onChange={(e) => formPassword.setData('password', e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="Minimal 8 karakter"
                                />
                                {formPassword.errors.password && <div className="text-red-500 text-sm mt-1 font-bold">{formPassword.errors.password}</div>}
                            </div>

                            <div>
                                <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">Konfirmasi Password</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1a2e1a] focus:ring-2 focus:ring-[#66C275] focus:border-transparent outline-none transition-all font-medium"
                                    value={formPassword.data.password_confirmation}
                                    onChange={(e) => formPassword.setData('password_confirmation', e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="Ulangi password baru"
                                />
                                {formPassword.errors.password_confirmation && <div className="text-red-500 text-sm mt-1 font-bold">{formPassword.errors.password_confirmation}</div>}
                            </div>

                            <div className="flex items-center justify-between pt-4">
                                {formPassword.recentlySuccessful && (
                                    <p className="text-sm font-bold text-green-600 flex items-center gap-1 animate-pulse">
                                        <span className="material-symbols-outlined text-lg">check_circle</span> Berhasil!
                                    </p>
                                )}
                                <button
                                    disabled={formPassword.processing}
                                    className="ml-auto bg-[#66C275] text-[#1B2E20] px-6 py-3 rounded-xl font-bold hover:bg-[#57a863] transition-all shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
                                >
                                    {formPassword.processing ? 'Memproses...' : 'Ubah Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Danger Zone (Optional - Delete Account Placeholder or similar) */}
                <div className="mt-12 opacity-80 hover:opacity-100 transition-opacity">
                    <p className="text-center text-xs text-gray-400">
                        Ingin menghapus akun permanen? <a href="#" className="text-red-500 hover:underline">Hapus Akun</a>
                    </p>
                </div>

            </main>

            {/* CROPPER MODAL */}
            {cropImage && (
                <ImageCropper
                    imageSrc={cropImage}
                    onCancel={() => setCropImage(null)}
                    onCropComplete={handleCropComplete}
                />
            )}
        </div>
    );
}