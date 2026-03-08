import React from 'react';
import { Link } from '@inertiajs/react';

export default function ProductCard({ product, isAddToCart = false }) {
    // Helper untuk format Rupiah
    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(number);
    };

    return (
        <div className="group bg-white dark:bg-[#1a2e1a] border border-gray-100 dark:border-gray-800 rounded-3xl p-3 sm:p-4 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full relative overflow-hidden">
            {/* Gambar Produk Wrapper */}
            <div className="relative mb-3 group/image">
                <Link href={`/products/${product.id || product.product_id}`} className="block aspect-square rounded-2xl bg-gray-50 overflow-hidden relative">
                    <img
                        src={product.image_url}
                        alt={product.name}
                        onError={(e) => { e.target.src = 'https://placehold.co/300?text=Error'; }}
                        className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 mix-blend-multiply dark:mix-blend-normal ${product.stock_qty <= 0 ? 'grayscale opacity-60' : ''}`}
                    />

                    {/* Overlay HABIS */}
                    {product.stock_qty <= 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/5 z-20">
                            <span className="bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg border-2 border-white rotate-[-12deg] tracking-wider uppercase">
                                HABIS
                            </span>
                        </div>
                    )}
                </Link>

                {/* ACTION BUTTON (Absolute) */}
                {product.stock_qty > 0 && (
                    <div className="absolute bottom-3 right-3 text-white translate-y-10 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 z-30">
                        {isAddToCart ? (
                            <Link
                                href={`/cart/add/${product.id || product.product_id}`}
                                method="post"
                                as="button"
                                preserveScroll
                                className="size-10 bg-[#1B2E20] dark:bg-[#66C275] text-[#66C275] dark:text-[#1B2E20] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                            >
                                <span className="material-symbols-outlined text-lg">add</span>
                            </Link>
                        ) : (
                            // Visual Arrow (Klik tembus ke link produk or handled by parent Link if we wrapped, but now separated)
                            // Since we separated, let's make it a Link too for UX consistency
                            <Link href={`/products/${product.id || product.product_id}`} className="size-10 bg-[#1B2E20] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                                <span className="material-symbols-outlined text-lg text-[#66C275]">arrow_forward</span>
                            </Link>
                        )}
                    </div>
                )}
            </div>

            {/* Info Produk */}
            <div className="flex flex-col flex-grow">
                {/* Kategori */}
                <p className="text-xs text-gray-400 mb-1">{typeof product.category === 'string' ? product.category : 'Umum'}</p>

                {/* Nama Produk */}
                <Link href={`/products/${product.id || product.product_id}`} className="group-hover:text-[#66C275] transition-colors mb-1">
                    <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-2 text-slate-900 dark:text-white">
                        {product.name}
                    </h3>
                </Link>

                {/* Harga */}
                <div className="mt-auto pt-2">
                    <span className="text-sm sm:text-lg font-black text-slate-900 dark:text-white">
                        {formatRupiah(product.price)}
                    </span>

                    {/* Promo Badge - Show if product has special voucher */}
                    {product.has_discount && (
                        <div className="flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-[#66C275] text-[14px]">local_offer</span>
                            <span className="text-[10px] font-semibold text-[#66C275]">Promo Khusus Tersedia</span>
                        </div>
                    )}

                    {/* Review & Terjual */}
                    <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                            <span className="material-symbols-outlined text-yellow-400 text-[16px] mr-0.5">star</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300 pt-0.5">
                                {product.rating || 0}
                            </span>
                        </div>
                        <span className="w-[1px] h-3 bg-gray-300 dark:bg-gray-700"></span>
                        <span>{product.sold_count || 0} Terjual</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
