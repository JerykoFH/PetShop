import React, { useState, useEffect } from "react";
import { Link, Head, router, usePage } from "@inertiajs/react";
import Navbar from '@/Components/Navbar';

export default function Show({ product, reviews = [], ratingSummary = { average: 0, count: 0, breakdown: {} } }) {
    const { auth, cartCount } = usePage().props;
    // --- 1. FAIL SAFE ---
    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-[#F4F9F6]">
                <h1 className="text-xl font-bold text-red-500">Error: Data Produk Tidak Ditemukan</h1>
                <Link href="/" className="px-6 py-2 bg-[#66C275] text-white rounded-full">Kembali ke Beranda</Link>
            </div>
        );
    }

    // [LOGIKA: Pastikan ID terbaca]
    const productId = product.product_id || product.id;

    // --- 2. STATE ---
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('detail');

    // Gambar Utama
    const mainImage = product.image_url || "https://placehold.co/400x400?text=No+Image";
    const [currentImage, setCurrentImage] = useState(mainImage);

    // [UI: Gallery hanya 1 gambar agar tidak duplikat]
    const gallery = [mainImage];

    // --- 3. HANDLERS ---
    const handleQuantityChange = (val) => {
        let qty = parseInt(val);
        if (isNaN(qty) || qty < 1) qty = 1;
        const maxStock = product.stock_qty ? parseInt(product.stock_qty) : 999;
        if (qty > maxStock) qty = maxStock;
        setQuantity(qty);
    };

    const addToCart = () => {
        if (!productId) return alert("Error: ID Produk invalid/undefined");

        router.post(`/cart/add/${productId}`, {
            quantity: quantity
        }, {
            preserveScroll: true,
            onError: (errors) => console.error("Cart Error:", errors)
        });
    };

    const buyNow = () => {
        if (!productId) return alert("Error: ID Produk invalid/undefined");

        router.visit('/checkout', {
            method: 'get',
            data: {
                mode: 'direct',
                product_id: productId,
                quantity: quantity
            }
        });
    };

    // Use final_price (after discount) for calculations, fallback to original price
    const price = Number(product.price) || 0;
    const finalPrice = (product.final_price && product.final_price > 0) ? Number(product.final_price) : price;
    const stock = product.stock_qty || 0;

    return (
        <div className="bg-[#F4F9F6] dark:bg-[#1B2E20] text-[#121f14] dark:text-[#f1f7f2] font-sans min-h-screen flex flex-col">
            <Head>
                <title>{`${product.name} - PawPaw`}</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

                {/* [UI FIX] Tambahkan CSS ini agar teks berubah menjadi IKON */}
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined {
                        font-family: 'Material Symbols Outlined';
                        font-weight: normal;
                        font-style: normal;
                        font-size: 24px;  /* Ukuran default icon */
                        line-height: 1;
                        letter-spacing: normal;
                        text-transform: none;
                        display: inline-block;
                        white-space: nowrap;
                        word-wrap: normal;
                        direction: ltr;
                        -webkit-font-feature-settings: 'liga';
                        -webkit-font-smoothing: antialiased;
                    }
                `}</style>
            </Head>

            {/* NAVBAR */}
            <Navbar />

            {/* MAIN CONTENT */}
            <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-28">
                {/* BREADCRUMB */}
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex items-center gap-2">
                    <Link href="/" className="hover:text-[#66C275] transition">Home</Link>
                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                    <span className="hover:text-[#66C275] cursor-pointer transition">{product.category || 'Product'}</span>
                    <span className="material-symbols-outlined text-sm">chevron_right</span>
                    <span className="font-bold text-[#121f14] dark:text-white truncate max-w-[200px]">{product.name}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

                    {/* LEFT: GALLERY */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-28 space-y-4">
                            {/* Main Image */}
                            <div className="aspect-square bg-white dark:bg-[#253829] rounded-[2rem] overflow-hidden border border-gray-100 dark:border-[#2c4230] shadow-sm relative group">
                                <img src={currentImage} className={`w-full h-full object-contain p-6 transition-transform duration-500 group-hover:scale-105 ${stock <= 0 ? 'grayscale opacity-60' : ''}`} alt={product.name} />
                                <div className="absolute top-4 left-4 bg-[#66C275] text-[#1B2E20] text-xs font-bold px-3 py-1 rounded-full z-10">Original</div>

                                {stock <= 0 && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/5 z-20">
                                        <div className="bg-red-600 text-white px-8 py-2 rounded-full font-black text-xl shadow-xl border-4 border-white rotate-[-12deg] tracking-widest uppercase">
                                            HABIS
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Thumbnail List (Hanya 1 Foto sesuai permintaan) */}
                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                                <button className="size-20 flex-shrink-0 rounded-2xl border-2 border-[#66C275] p-1 bg-white dark:bg-[#253829] overflow-hidden">
                                    <img src={mainImage} className="w-full h-full object-contain rounded-xl" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* CENTER: INFO */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2">{product.name}</h1>
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <div className="flex text-yellow-400 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <span key={i} className="material-symbols-outlined text-[20px]">
                                            {i <= Math.round(ratingSummary.average) ? 'star' : 'star_border'}
                                        </span>
                                    ))}
                                </div>
                                <span className="font-medium text-gray-600 dark:text-gray-300">
                                    {Number(ratingSummary.average).toFixed(1)}
                                    <span className="font-normal text-gray-400 mx-1">•</span>
                                    ({ratingSummary.count} Ulasan)
                                </span>
                            </div>
                        </div>

                        {/* Price Display - Clean format without decimals */}
                        <div className="flex flex-col gap-2">
                            <div className="text-4xl font-black text-[#66C275]">
                                Rp {price.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                            </div>
                        </div>
                        <div className="border-t border-gray-200 dark:border-gray-700"></div>
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-6 border-b border-gray-200 dark:border-gray-700">
                                <button onClick={() => setActiveTab('detail')} className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'detail' ? 'border-[#66C275] text-[#66C275]' : 'border-transparent text-gray-500'}`}>Deskripsi</button>
                                <button onClick={() => setActiveTab('info')} className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'info' ? 'border-[#66C275] text-[#66C275]' : 'border-transparent text-gray-500'}`}>Info Penting</button>
                            </div>
                            <div className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 whitespace-pre-line min-h-[100px]">
                                {activeTab === 'detail' ? (product.description || 'Tidak ada deskripsi.') : (
                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="font-bold mb-1">Standar Pengiriman & Pengemasan</h4>
                                            <p>Kami memahami bahwa Anda menantikan pesanan Anda sampai dengan aman dan cepat. Oleh karena itu, setiap pesanan yang masuk sebelum pukul 15.00 WIB akan kami proses dan kirimkan pada hari yang sama. Tim gudang kami menerapkan standar pengemasan ekstra aman (safety packaging) menggunakan bubble wrap tebal dan kardus pelapis tanpa biaya tambahan, untuk memastikan produk Anda terlindungi dari benturan selama perjalanan. Kami bekerja sama dengan berbagai mitra logistik terpercaya yang menyediakan layanan pelacakan (tracking) real-time, sehingga Anda dapat memantau posisi paket Anda kapan saja. Seluruh pengiriman juga dilindungi oleh asuransi untuk memberikan ketenangan pikiran maksimal bagi Anda.</p>
                                        </div>

                                        <div>
                                            <h4 className="font-bold mb-1">Jaminan Garansi & Layanan Purna Jual</h4>
                                            <p>Kepuasan Anda adalah prioritas utama kami. Produk ini dilindungi oleh garansi resmi terbatas selama 12 Bulan terhitung sejak tanggal pembelian. Garansi ini mencakup kerusakan akibat cacat produksi (factory defect) atau kegagalan fungsi komponen yang bukan disebabkan oleh pemakaian.</p>
                                        </div>

                                        <div>
                                            <h4 className="font-bold mb-1">Ketentuan Klaim:</h4>
                                            <ul className="list-disc pl-5 space-y-1">
                                                <li><strong>Wajib Video Unboxing:</strong> Untuk mempermudah proses klaim, mohon sertakan video pembukaan paket tanpa jeda saat barang pertama kali diterima.</li>
                                                <li><strong>Pengecualian:</strong> Garansi tidak berlaku untuk kerusakan akibat kelalaian pengguna (human error) seperti terjatuh, terkena air, tegangan listrik yang tidak stabil, atau modifikasi perangkat lunak/keras yang tidak resmi.</li>
                                                <li><strong>Proses Mudah:</strong> Jika Anda mengalami kendala, tim Customer Service kami siap membantu Anda melakukan penukaran unit atau perbaikan dengan prosedur yang cepat dan transparan.</li>
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: ACTION */}
                    <div className="lg:col-span-3">
                        <div className="sticky top-28 bg-white dark:bg-[#253829] border border-gray-100 dark:border-[#2c4230] rounded-[2rem] p-6 shadow-xl shadow-gray-200/50 dark:shadow-none">
                            <h3 className="font-bold text-lg mb-4">Atur Pesanan</h3>
                            <div className="flex items-center justify-between mb-4 bg-[#F4F9F6] dark:bg-[#1B2E20] p-3 rounded-xl">
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                                    <span className={`material-symbols-outlined ${stock > 0 ? 'text-[#66C275]' : 'text-red-500'}`}>inventory_2</span> Stok Tersedia
                                </div>
                                <span className={`font-bold ${stock > 0 ? '' : 'text-red-500'}`}>{stock > 0 ? stock : 'Habis'}</span>
                            </div>

                            {/* Quantity Control */}
                            <div className={`flex items-center justify-between border border-gray-200 dark:border-gray-600 rounded-full p-1 mb-6 ${stock <= 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                                <button onClick={() => handleQuantityChange(quantity - 1)} className="size-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition" disabled={stock <= 0}>
                                    <span className="material-symbols-outlined text-sm">remove</span>
                                </button>
                                <input type="text" className="w-12 text-center bg-transparent border-none font-bold focus:ring-0 p-0" value={quantity} readOnly />
                                <button onClick={() => handleQuantityChange(quantity + 1)} className="size-10 flex items-center justify-center rounded-full bg-[#66C275] text-[#1B2E20] hover:brightness-110 transition shadow-sm" disabled={stock <= 0}>
                                    <span className="material-symbols-outlined text-sm">add</span>
                                </button>
                            </div>

                            <div className="flex justify-between items-center mb-6">
                                <span className="text-gray-500 text-sm">Subtotal</span>
                                <span className="font-bold text-xl text-[#121f14] dark:text-white">Rp {(price * quantity).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                            </div>

                            <div className="flex flex-col gap-3">
                                {/* Tombol Add Cart */}
                                <button
                                    onClick={addToCart}
                                    disabled={stock <= 0}
                                    className={`w-full py-3.5 font-bold rounded-full transition-all flex items-center justify-center gap-2 ${stock > 0
                                        ? 'bg-[#66C275] hover:bg-[#5ab368] text-[#1B2E20] shadow-lg shadow-[#66C275]/20 hover:shadow-[#66C275]/40'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    <span className="material-symbols-outlined">add_shopping_cart</span>
                                    {stock > 0 ? '+ Keranjang' : 'Stok Habis'}
                                </button>

                                {/* Tombol Beli Langsung */}
                                <button
                                    onClick={buyNow}
                                    disabled={stock <= 0}
                                    className={`w-full py-3.5 border-2 font-bold rounded-full transition-colors ${stock > 0
                                        ? 'border-[#66C275] text-[#66C275] hover:bg-[#66C275]/10'
                                        : 'border-gray-300 text-gray-400 cursor-not-allowed'
                                        }`}
                                >
                                    Beli Langsung
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* REVIEW SECTION */}
                <div className="mt-16 pt-10 border-t border-gray-100 dark:border-gray-700">
                    <h2 className="text-2xl font-bold mb-6 dark:text-white">Ulasan Pembeli <span className="text-sm font-normal text-gray-500">({ratingSummary.count})</span></h2>

                    <div className="flex flex-col md:flex-row gap-10">
                        {/* Rating Summary Box */}
                        <div className="w-full md:w-1/3">
                            <div className="bg-white dark:bg-[#253829] p-6 rounded-2xl border border-gray-100 dark:border-[#2c4230]">
                                <div className="text-center mb-4">
                                    <div className="flex items-end justify-center gap-2">
                                        <div className="text-5xl font-black text-[#66C275]">{Number(ratingSummary.average).toFixed(1)}</div>
                                        <div className="text-gray-400 pb-2">/ 5.0</div>
                                    </div>
                                    <div className="flex justify-center text-yellow-400 my-2 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <span key={i} className="material-symbols-outlined">
                                                {i <= Math.round(ratingSummary.average) ? 'star' : 'star_border'}
                                            </span>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-500">{ratingSummary.count} Ulasan</p>
                                </div>
                                <div className="space-y-2">
                                    {[5, 4, 3, 2, 1].map(star => (
                                        <div key={star} className="flex items-center gap-2 text-sm">
                                            <span className="w-3 font-bold">{star}</span>
                                            <span className="material-symbols-outlined text-yellow-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[#66C275]"
                                                    style={{ width: `${ratingSummary.count > 0 ? ((ratingSummary.breakdown?.[star] || 0) / ratingSummary.count) * 100 : 0}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-gray-400 w-8 text-right">{ratingSummary.breakdown?.[star] || 0}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Review List */}
                        <div className="w-full md:w-2/3 space-y-6">
                            {reviews.length === 0 ? (
                                <p className="text-gray-500 italic">Belum ada ulasan untuk produk ini.</p>
                            ) : (
                                reviews.map((review) => (
                                    <div key={review.id} className="border-b border-gray-100 dark:border-gray-700 pb-6 last:border-0 bg-white dark:bg-[#253829] p-4 rounded-2xl shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className="size-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600 border">
                                                    {review.user_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm dark:text-white">{review.user_name}</p>
                                                    <div className="flex text-yellow-400 text-xs gap-0.5">
                                                        {[1, 2, 3, 4, 5].map(i => (
                                                            <span key={i} className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                                                                {i <= review.rating ? 'star' : 'star_border'}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400">{review.created_at}</span>
                                        </div>
                                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 mt-2">{review.comment}</p>

                                        {/* Review Images */}
                                        {review.images && review.images.length > 0 && (
                                            <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
                                                {review.images.map((img, idx) => (
                                                    <img
                                                        key={idx}
                                                        src={img}
                                                        onError={(e) => { e.target.src = 'https://placehold.co/100?text=Error'; }}
                                                        className="size-20 rounded-lg object-cover border border-gray-100 cursor-pointer hover:opacity-90"
                                                        onClick={() => window.open(img, '_blank')}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                        {/* Review Video */}
                                        {review.video && (
                                            <div className="mt-2">
                                                <video src={review.video} controls className="max-h-48 rounded-lg bg-black w-full md:w-auto" />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <footer className="bg-white dark:bg-[#1C2C1E] border-t border-[#e2ede5] dark:border-[#2c4230] mt-auto">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-gray-500">
                    <p>© 2026 PawPaw. Premium Quality for Your Pets.</p>
                </div>
            </footer>
        </div>
    );
}