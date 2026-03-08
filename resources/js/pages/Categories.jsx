import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';

export default function Categories({ auth, categories }) {
    return (
        <div className="bg-[#F4F9F6] dark:bg-[#1B2E20] text-[#121f14] dark:text-[#f1f7f2] font-sans min-h-screen flex flex-col">
            <Head title="Kategori" />

            <Navbar auth={auth} />

            <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-28">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Semua Kategori</h1>
                    <p className="text-gray-500 dark:text-gray-400">Temukan produk terbaik untuk hewan peliharaan Anda berdasarkan kategori.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {categories.map((cat, idx) => (
                        <Link
                            key={idx}
                            href={`/products?category=${cat.category_id}`}
                            className="group flex flex-col items-center gap-4 p-8 rounded-[2rem] bg-white dark:bg-[#253829] hover:shadow-lg transition-all border border-transparent hover:border-[#66C275]/30"
                        >
                            <div className="size-24 rounded-full bg-[#e8f5e9] dark:bg-[#66C275]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <span className="material-symbols-outlined text-4xl text-[#66C275]">
                                    {cat.category_id === 'FOOD' ? 'restaurant' :
                                        cat.category_id === 'TOY' ? 'toys' :
                                            cat.category_id === 'MEDS' ? 'medication' :
                                                cat.category_id === 'ACC' ? 'checkroom' :
                                                    cat.category_id === 'GROOM' ? 'content_cut' :
                                                        cat.category_id === 'PETS' ? 'pets' :
                                                            cat.category_id === 'CAGE' ? 'fence' : 'category'}
                                </span>
                            </div>
                            <div className="text-center">
                                <h3 className="font-bold text-xl mb-1">{cat.category_name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{cat.description || 'Lihat koleksi produk'}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </main>

            <footer className="bg-white dark:bg-[#1C2C1E] border-t border-[#e2ede5] dark:border-[#2c4230] mt-auto">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <p className="text-sm text-gray-500 text-center">© 2026 PawPaw.</p>
                </div>
            </footer>
        </div>
    );
}
