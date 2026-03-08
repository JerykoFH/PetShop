import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import CardSwap, { Card } from '@/components/CardSwap';
import Alert from '@/utils/Alert'; // 1. Pastikan Import Import Alert
import { router } from '@inertiajs/react';
import ProductCard from '@/Components/ProductCard';
import Navbar from '@/Components/Navbar';


export default function Welcome() {
    // 1. Ambil data dari Inertia props (termasuk 'products' yang sudah ada final_price dari Stored Function)
    const { auth, cartCount, flash, products: inertiaProducts } = usePage().props;

    const [products, setProducts] = useState(inertiaProducts || []);

    // 2. TAMBAHKAN useEffect KHUSUS ALERT INI (Letakkan sebelum useEffect scroll)
    useEffect(() => {
        if (flash?.message) {
            Alert.notify(flash.message);
        }
    }, [flash]);

    // HAPUS FETCH API - Kita sudah pakai data dari Inertia props yang sudah include final_price
    // useEffect(() => {
    //     fetch("http://127.0.0.1:8000/api/products")
    //         .then(res => res.json())
    //         .then(data => {
    //             console.log("API PRODUCTS:", data);
    //             setProducts(data);
    //         })
    //         .catch(err => console.error("API ERROR:", err));
    // }, []);







    // --- REFS ---
    const categoryContainerRef = React.useRef(null);

    const scrollLeft = () => {
        if (categoryContainerRef.current) {
            categoryContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (categoryContainerRef.current) {
            categoryContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    return (
        <div className="bg-[#F4F9F6] dark:bg-[#1B2E20] text-[#121f14] dark:text-[#f1f7f2] font-sans min-h-screen flex flex-col overflow-x-hidden">
            <Head>
                <title>PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>

            {/* --- NAVBAR FIXED --- */}
            <Navbar products={products} showSearch={true} />

            {/* Main Content */}
            <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pt-28">

                {/* --- HERO SECTION --- */}
                <section className="relative overflow-hidden rounded-[2rem] bg-[#e2ede5] dark:bg-[#233626] shadow-sm min-h-[500px]">
                    <div className="grid lg:grid-cols-2 gap-8 items-center p-8 md:p-12 lg:p-16 h-full">
                        <div className="flex flex-col gap-6 z-10 order-2 lg:order-1">
                            <span className="inline-block px-3 py-1 bg-[#66C275] text-[#1B2E20] text-xs font-bold rounded-full w-fit">Promo Spesial Hari Ini</span>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight">
                                Diskon 50% untuk <span className="text-[#66C275] drop-shadow-sm">Makanan Premium!</span>
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-md">
                                Berikan nutrisi terbaik untuk teman bulu kesayangan Anda dengan harga yang lebih hemat.
                            </p>
                            <div className="pt-4 flex gap-4">
                                <Link
                                    href="/cart"
                                    className="bg-[#66C275] text-[#1B2E20] px-8 py-3.5 rounded-full font-bold text-base hover:scale-105 transition-transform shadow-lg shadow-[#66C275]/30 flex items-center gap-2"
                                >
                                    Belanja Sekarang
                                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                </Link>
                                <Link href="/products" className="bg-white dark:bg-[#2F4A32] text-inherit px-8 py-3.5 rounded-full font-bold text-base hover:bg-gray-50 dark:hover:bg-[#3d5e41] transition-colors border border-transparent dark:border-[#3d5e41] flex items-center justify-center">
                                    Lihat Katalog
                                </Link>
                            </div>
                        </div>

                        {/* ANIMASI CARDSWAP */}
                        <div className="relative order-1 lg:order-2 flex justify-center items-center h-[400px] lg:h-full w-full">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/60 dark:bg-black/20 rounded-full blur-3xl -z-10"></div>
                            <CardSwap cardDistance={50} verticalDistance={40} delay={4000} width={280} height={350} pauseOnHover={true}>
                                <Card>
                                    <div className="h-full w-full relative">
                                        <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=1000&auto=format&fit=crop" alt="Dog" className="h-full w-full object-cover" />
                                        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                                            <h3 className="text-2xl font-bold">Dog Food</h3>
                                            <p className="text-sm opacity-90">Premium Quality</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card>
                                    <div className="h-full w-full relative">
                                        <img src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=1000&auto=format&fit=crop" alt="Cat" className="h-full w-full object-cover" />
                                        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                                            <h3 className="text-2xl font-bold">Cat Toys</h3>
                                            <p className="text-sm opacity-90">Fun & Safe</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card>
                                    <div className="h-full w-full relative">
                                        <img src="https://images.unsplash.com/photo-1518796745738-41048802f99a?q=80&w=1000&auto=format&fit=crop" alt="Rabbit" className="h-full w-full object-cover" />
                                        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                                            <h3 className="text-2xl font-bold">Pet Care</h3>
                                            <p className="text-sm opacity-90">Grooming & Spa</p>
                                        </div>
                                    </div>
                                </Card>
                            </CardSwap>
                        </div>
                    </div>
                </section>

                {/* --- KATEGORI --- */}
                <section id="categories-section">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold tracking-tight">Kategori Populer</h2>
                        <Link className="text-sm font-bold text-[#4a8a50] dark:text-[#66C275] hover:underline" href="/categories">Lihat Semua</Link>
                    </div>
                    {/* Scrollable Container */}
                    <div ref={categoryContainerRef} className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
                        {(usePage().props.categories || []).map((cat, idx) => (
                            <Link
                                key={idx}
                                className="group flex flex-col items-center gap-3 p-4 rounded-[2rem] bg-white dark:bg-[#253829] hover:shadow-md transition-all border border-transparent hover:border-[#66C275]/30 min-w-[200px] snap-start"
                                href={`/products?category=${cat.category_id}`}
                            >
                                <div className="size-20 rounded-full bg-[#e8f5e9] dark:bg-[#66C275]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 overflow-hidden">
                                    <span className="material-symbols-outlined text-3xl text-[#66C275]">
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
                                    <h3 className="font-bold text-base truncate w-full">{cat.category_name}</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Lihat Produk</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                    {/* Scroll Buttons (Bottom Right) */}
                    <div className="flex justify-end gap-2 mt-2">
                        <button onClick={scrollLeft} className="size-10 flex items-center justify-center rounded-full bg-white dark:bg-[#253829] hover:bg-[#66C275] hover:text-[#1B2E20] transition-colors shadow-sm cursor-pointer">
                            <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        <button onClick={scrollRight} className="size-10 flex items-center justify-center rounded-full bg-white dark:bg-[#253829] hover:bg-[#66C275] hover:text-[#1B2E20] transition-colors shadow-sm cursor-pointer">
                            <span className="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </section>

                {/* --- PRODUK UNGGULAN --- */}
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold tracking-tight">Produk Pilihan Kami</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {products.map((product, index) => (
                            <ProductCard key={index} product={product} />
                        ))}
                    </div>



                    {products.length === 0 && (
                        <div className="text-center py-20 bg-white dark:bg-[#253829] rounded-[2rem] shadow-sm mt-6">
                            <span className="text-4xl">📦</span>
                            <p className="text-gray-500 mt-2">Stok produk sedang kosong.</p>
                        </div>
                    )}
                </section>

                {/* --- FEATURES --- */}
                <section className="py-6">
                    <div className="bg-[#1B2E20] text-white rounded-[2rem] p-8 md:p-12 overflow-hidden relative">
                        <div className="absolute -top-24 -right-24 size-64 bg-[#66C275]/20 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-24 -left-24 size-64 bg-blue-500/20 rounded-full blur-3xl"></div>
                        <div className="relative z-10 grid md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
                            <div className="flex flex-col items-center gap-4 p-4">
                                <div className="size-16 rounded-full bg-white/10 flex items-center justify-center text-[#66C275] mb-2">
                                    <span className="material-symbols-outlined text-3xl">local_shipping</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl mb-1">Gratis Ongkir</h3>
                                    <p className="text-white/60 text-sm">Untuk pembelian di atas Rp 200rb</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center gap-4 p-4">
                                <div className="size-16 rounded-full bg-white/10 flex items-center justify-center text-[#66C275] mb-2">
                                    <span className="material-symbols-outlined text-3xl">verified</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl mb-1">100% Original</h3>
                                    <p className="text-white/60 text-sm">Garansi uang kembali jika palsu</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center gap-4 p-4">
                                <div className="size-16 rounded-full bg-white/10 flex items-center justify-center text-[#66C275] mb-2">
                                    <span className="material-symbols-outlined text-3xl">support_agent</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl mb-1">Layanan 24/7</h3>
                                    <p className="text-white/60 text-sm">Bantuan pelanggan setiap saat</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-white dark:bg-[#1C2C1E] border-t border-[#e2ede5] dark:border-[#2c4230] mt-auto">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <p className="text-sm text-gray-500 text-center">© 2026 PawPaw.</p>
                </div>
            </footer>


        </div >
    );
}