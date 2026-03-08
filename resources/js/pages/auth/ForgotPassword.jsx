import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F9F6] dark:bg-[#1B2E20] font-sans text-[#121f14]">
            <Head>
                <title>Lupa Password - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`body { font-family: 'Plus Jakarta Sans', sans-serif; } .material-symbols-outlined { font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="w-full max-w-md p-8 bg-white dark:bg-[#233626] rounded-[2rem] shadow-xl border border-[#e2ede5] dark:border-[#2c4230]">

                {/* LOGO & HEADER */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center size-16 rounded-full bg-[#66C275] text-[#1B2E20] mb-4 shadow-lg shadow-green-500/30">
                        <span className="material-symbols-outlined text-3xl">lock_reset</span>
                    </div>
                    <h2 className="text-2xl font-black text-[#1B2E20] dark:text-white">Lupa Password?</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                        Tenang saja! Masukkan emailmu di bawah ini dan kami akan mengirimkan link untuk mereset passwordmu.
                    </p>
                </div>

                {/* STATUS MESSAGE */}
                {status && (
                    <div className="mb-6 font-medium text-sm text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 p-4 rounded-xl text-center border border-green-200 dark:border-green-800">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    {/* EMAIL */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Email Terdaftar</label>
                        <input
                            type="email"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all placeholder:text-gray-400"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            autoFocus
                            placeholder="nama@email.com"
                        />
                        {errors.email && <div className="text-red-500 text-sm mt-1 font-medium">{errors.email}</div>}
                    </div>

                    {/* ACTIONS */}
                    <div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full justify-center py-3.5 bg-[#66C275] hover:bg-green-600 text-[#1B2E20] font-bold text-base rounded-xl shadow-lg shadow-green-500/20 active:bg-green-700 focus:ring-green-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {processing ? 'Memproses...' : 'Kirim Link Reset'}
                        </button>
                    </div>

                    {/* BACK TO LOGIN */}
                    <div className="text-center mt-6">
                        <a href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#66C275] transition-colors">
                            <span className="material-symbols-outlined text-lg">arrow_back</span>
                            Kembali ke Login
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
}
