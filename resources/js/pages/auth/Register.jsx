import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone_number: '', 
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F9F6] dark:bg-[#1B2E20] font-sans text-[#121f14] py-10">
            <Head>
                <title>Register - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`body { font-family: 'Plus Jakarta Sans', sans-serif; } .material-symbols-outlined { font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="w-full max-w-md p-8 bg-white dark:bg-[#233626] rounded-[2rem] shadow-xl border border-[#e2ede5] dark:border-[#2c4230]">
                
                {/* LOGO & HEADER */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center size-16 rounded-full bg-[#66C275] text-[#1B2E20] mb-4 shadow-lg shadow-green-500/30">
                        <span className="material-symbols-outlined text-3xl">person_add</span>
                    </div>
                    <h2 className="text-2xl font-black text-[#1B2E20] dark:text-white">Daftar Akun Baru</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gabung PawPaw untuk mulai belanja.</p>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    
                    {/* NAMA */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Nama Lengkap</label>
                        <input
                            type="text"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            autoFocus
                            autoComplete="name"
                            placeholder="Contoh: Valentino Hose"
                        />
                        {errors.name && <div className="text-red-500 text-sm mt-1 font-medium">{errors.name}</div>}
                    </div>

                    {/* NOMOR TELEPON */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Nomor Telepon</label>
                        <input
                            type="tel"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.phone_number}
                            onChange={(e) => setData('phone_number', e.target.value)}
                            autoComplete="tel"
                            placeholder="08xxxxxxxxxx"
                        />
                        {errors.phone_number && <div className="text-red-500 text-sm mt-1 font-medium">{errors.phone_number}</div>}
                    </div>

                    {/* EMAIL */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Email</label>
                        <input
                            type="email"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            autoComplete="username"
                            placeholder="nama@email.com"
                        />
                        {errors.email && <div className="text-red-500 text-sm mt-1 font-medium">{errors.email}</div>}
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            autoComplete="new-password"
                            placeholder="Minimal 8 karakter"
                        />
                        {errors.password && <div className="text-red-500 text-sm mt-1 font-medium">{errors.password}</div>}
                    </div>

                    {/* CONFIRM PASSWORD */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Konfirmasi Password</label>
                        <input
                            type="password"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            autoComplete="new-password"
                            placeholder="Ketik ulang password"
                        />
                        {errors.password_confirmation && <div className="text-red-500 text-sm mt-1 font-medium">{errors.password_confirmation}</div>}
                    </div>

                    {/* BUTTON */}
                    <div className="pt-4">
                        <button
                            disabled={processing}
                            className="w-full justify-center py-3.5 bg-[#66C275] hover:bg-green-600 text-[#1B2E20] font-bold text-base rounded-xl shadow-lg shadow-green-500/20 active:bg-green-700 focus:ring-green-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {processing ? 'Mendaftar...' : 'Daftar Sekarang'}
                        </button>
                    </div>

                    {/* LOGIN LINK */}
                    <div className="text-center mt-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Sudah punya akun?{' '}
                            <Link href="/login" className="font-bold text-[#66C275] hover:underline hover:text-green-700 transition-colors">
                                Login Disini
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}