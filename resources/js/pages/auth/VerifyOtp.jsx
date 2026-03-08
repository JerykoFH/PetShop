import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';

export default function VerifyOtp() {
    const { data, setData, post, processing, errors } = useForm({
        otp: '',
    });

    const submit = (e) => {
        e.preventDefault();
        // Pastikan URL post ini sesuai dengan route di web.php kamu
        post('/verify-otp');
    };

    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gray-100">
            <Head title="Verifikasi OTP" />

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-white shadow-md overflow-hidden sm:rounded-lg text-center">
                <h2 className="text-2xl font-bold mb-4 text-indigo-600">Cek Email Kamu! 📧</h2>

                <p className="text-sm text-gray-600 mb-6">
                    Kami sudah mengirimkan kode OTP ke email kamu. Masukkan kodenya di bawah ini untuk lanjut.
                </p>

                <form onSubmit={submit}>
                    <div>
                        <input
                            type="text"
                            placeholder="Masukan Kode OTP"
                            className="w-full text-center text-2xl tracking-widest border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            maxLength="6"
                            value={data.otp}
                            onChange={(e) => setData('otp', e.target.value)}
                            // Tips: Supaya keyboard HP otomatis nampilin angka
                            inputMode="numeric"
                            autoComplete="one-time-code"
                        />
                        {errors.otp && <div className="text-red-500 text-sm mt-2">{errors.otp}</div>}
                    </div>

                    <div className="flex items-center justify-center mt-6 gap-4">
                        <Link href="/logout" method="post" as="button" className="text-sm text-gray-600 underline hover:text-gray-900">
                            Log Out
                        </Link>

                        <button
                            disabled={processing}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md font-semibold hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Verifikasi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}