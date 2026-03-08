import React, { useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Alert from '@/Utils/Alert';

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    // Alert Error jika login gagal
    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            Alert.error('Email atau Password salah, coba lagi ya!');
        }
    }, [errors]);

    const submit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F9F6] dark:bg-[#1B2E20] font-sans text-[#121f14]">
            <Head>
                <title>Login - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`body { font-family: 'Plus Jakarta Sans', sans-serif; } .material-symbols-outlined { font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24; }`}</style>
            </Head>

            <div className="w-full max-w-md p-8 bg-white dark:bg-[#233626] rounded-[2rem] shadow-xl border border-[#e2ede5] dark:border-[#2c4230]">

                {/* LOGO & HEADER */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center size-16 rounded-full bg-[#66C275] text-[#1B2E20] mb-4 shadow-lg shadow-green-500/30">
                        <span className="material-symbols-outlined text-3xl">pets</span>
                    </div>
                    <h2 className="text-2xl font-black text-[#1B2E20] dark:text-white">Login</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Masuk untuk berbelanja.</p>
                </div>

                {status && <div className="mb-4 font-medium text-sm text-green-600 bg-green-100 p-3 rounded-lg text-center">{status}</div>}

                <form onSubmit={submit} className="space-y-5">
                    {/* EMAIL */}
                    <div>
                        <label className="block font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">Email</label>
                        <input
                            type="email"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            autoFocus
                            autoComplete="username"
                            placeholder="nama@email.com"
                        />
                        {errors.email && <div className="text-red-500 text-sm mt-1 font-medium">{errors.email}</div>}
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="block font-bold text-sm text-gray-700 dark:text-gray-300">Password</label>
                            <a
                                href="/forgot-password"
                                className="text-xs font-bold text-[#66C275] hover:text-green-700 hover:underline transition-colors"
                            >
                                Lupa Password?
                            </a>
                        </div>
                        <input
                            type="password"
                            className="w-full rounded-xl border-gray-200 focus:border-[#66C275] focus:ring-[#66C275] bg-gray-50 dark:bg-[#1B2E20] dark:border-gray-700 dark:text-white py-3 px-4 transition-all"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            autoComplete="current-password"
                            placeholder="••••••••"
                        />
                        {errors.password && <div className="text-red-500 text-sm mt-1 font-medium">{errors.password}</div>}
                    </div>

                    {/* ACTIONS */}
                    <div className="pt-2">
                        <button
                            disabled={processing}
                            className="w-full justify-center py-3.5 bg-[#66C275] hover:bg-green-600 text-[#1B2E20] font-bold text-base rounded-xl shadow-lg shadow-green-500/20 active:bg-green-700 focus:ring-green-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {processing ? (
                                <>Processing...</>
                            ) : (
                                <>Masuk Sekarang <span className="material-symbols-outlined text-lg">login</span></>
                            )}
                        </button>
                    </div>

                    {/* REGISTER LINK */}
                    <div className="text-center mt-6">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Belum punya akun?{' '}
                            <Link href="/register" className="font-bold text-[#66C275] hover:underline hover:text-green-700 transition-colors">
                                Daftar Disini
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}