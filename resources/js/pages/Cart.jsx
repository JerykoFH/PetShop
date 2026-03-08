import React, { useState, useEffect } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
import ProductCard from '@/Components/ProductCard';
import Navbar from '@/Components/Navbar';



/**
 * KOMPONEN ITEM CART
 */
const CartItem = ({ item, isSelected, onToggle, discountSource, voucherProductIds, voucherIsGlobal, voucherDiscount, discountPerItem = 0 }) => {
    // Check if this product is covered by the selected voucher
    const isCoveredByVoucher = discountSource === 'voucher' &&
        (voucherIsGlobal || voucherProductIds.includes(item.product_id));

    // Always show ORIGINAL price in the item list
    // Discount is shown in the footer summary, not per-item
    // This prevents issues where discount > item price (e.g. 20k discount on 7.5k item = negative price)
    let displayedPrice = item.price;

    const updateQuantity = (type) => {
        router.post(`/cart/update/${item.id}`, { type }, {
            preserveScroll: true,
        });
    };

    const removeItem = () => {
        Alert.confirm(
            'Hapus barang ini?',
            'Barang akan hilang dari keranjangmu.',
            () => {
                router.delete(`/cart/remove/${item.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Alert.success('Barang berhasil dihapus!');
                    }
                });
            }
        );
    };

    return (
        <tr className={`group hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors border-b border-neutral-100 dark:border-neutral-800 last:border-0 text-slate-900 dark:text-white ${item.stock_qty <= 0 ? 'opacity-60 bg-gray-50 dark:bg-gray-900/50' : ''}`}>
            <td className="py-6 pl-4 pr-0 w-10 align-middle">
                <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={onToggle}
                    disabled={item.stock_qty <= 0}
                    className="rounded border-gray-300 text-[#66C275] focus:ring-[#66C275] focus:ring-offset-0 size-5 cursor-pointer bg-white disabled:bg-gray-200 disabled:cursor-not-allowed"
                />
            </td>
            <td className="py-6 pl-4 md:pl-2 pr-4">
                <div className="flex items-center gap-4">
                    <div className="shrink-0 size-16 md:size-20 rounded-2xl bg-neutral-100 overflow-hidden relative">
                        <img src={item.image} alt={item.name} className={`w-full h-full object-cover ${item.stock_qty <= 0 ? 'grayscale' : ''}`} />
                        {item.stock_qty <= 0 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded shadow-sm -rotate-12">
                                    HABIS
                                </span>
                            </div>
                        )}
                    </div>
                    <div className="min-w-0">
                        <Link href={`/products/${item.product_id}`} className="hover:text-[#66C275] transition-colors">
                            <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">{item.name}</h3>
                        </Link>
                        <p className="text-sm text-neutral-500 mt-1">{item.detail}</p>
                        <p className={`text-xs font-medium mt-1 ${item.stock_color}`}>
                            {item.stock_status}
                        </p>
                    </div>
                </div>
            </td>
            <td className="py-6 text-right whitespace-nowrap hidden sm:table-cell">
                <div className="flex flex-col items-end">
                    <span className="text-gray-800 dark:text-gray-200 font-semibold">
                        Rp {displayedPrice.toLocaleString('id-ID')}
                    </span>
                </div>
            </td>
            <td className="py-6 px-4">
                <div className="flex items-center h-10 w-24 md:w-28 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
                    <button
                        onClick={() => updateQuantity('minus')}
                        disabled={item.quantity <= 1}
                        className="w-8 md:w-9 h-full flex items-center justify-center text-neutral-500 hover:text-slate-900 dark:hover:text-white transition-colors text-lg disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        -
                    </button>
                    <input
                        className="w-8 md:w-10 h-full text-center bg-transparent border-none p-0 text-sm font-medium focus:ring-0 text-slate-900 dark:text-white"
                        readOnly
                        type="text"
                        value={item.quantity}
                    />
                    <button
                        onClick={() => updateQuantity('plus')}
                        className="w-8 md:w-9 h-full flex items-center justify-center text-[#66C275] hover:text-green-600 transition-colors text-lg"
                    >
                        +
                    </button>
                </div>
            </td>
            <td className="py-6 px-4 text-right">
                <div className="flex flex-col items-end">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Rp {(displayedPrice * item.quantity).toLocaleString('id-ID')}
                    </span>
                </div>
            </td>
            <td className="py-6 pl-4 pr-4 md:pr-8 text-right">
                <button
                    onClick={removeItem}
                    className="size-9 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400 flex items-center justify-center transition-all"
                >
                    <span className="material-symbols-outlined text-lg">delete</span>
                </button>
            </td>
        </tr>
    );
};

/**
 * HALAMAN UTAMA CART
 */
export default function Cart({ cartItems, summary, availablePromos, appliedPromo, recommendations, discountSource = 'product', productDiscount = 0, voucherDiscount = 0, voucherProductIds = [], voucherIsGlobal = false }) {
    const { auth } = usePage().props;

    // START: State Selection
    const [selectedItems, setSelectedItems] = useState([]);

    // Initial: Select all items
    useEffect(() => {
        if (cartItems.length > 0) {
            setSelectedItems(cartItems.map(item => item.id));
        }
    }, [cartItems.length]);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedItems(cartItems.map(item => item.id));
        } else {
            setSelectedItems([]);
        }
    };

    const handleSelectItem = (id) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(itemId => itemId !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    // START: Local Summary Calculation
    const isAllSelected = selectedItems.length === cartItems.length && cartItems.length > 0;
    const selectedCartItems = cartItems.filter(item => selectedItems.includes(item.id));

    const selectedSubtotal = selectedCartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const selectedProductDiscount = selectedCartItems.reduce((acc, item) => {
        if (item.has_discount && discountSource === 'product') {
            return acc + ((item.price - item.final_price) * item.quantity);
        }
        return acc;
    }, 0);

    let displaySubtotal = selectedSubtotal;
    let displayDiscount = selectedProductDiscount;
    let displayTotal = selectedSubtotal - selectedProductDiscount;

    if (isAllSelected) {
        // Backend summary is safer for Total including tax/vouchers
        displaySubtotal = summary.subtotal;
        displayTotal = summary.total;
        displayDiscount = summary.discount;
    } else {
        // Local Approx
        displayTotal = selectedCartItems.reduce((acc, item) => acc + (item.final_price * item.quantity), 0);
    }

    const handlePromoChange = (e) => {
        const selectedCode = e.target.value;
        const finalCode = selectedCode === "no-promo" ? null : selectedCode;

        router.post('/cart/apply-promo', {
            promo_code: finalCode
        }, {
            preserveScroll: true,
            onSuccess: () => {
                if (finalCode) {
                    Alert.success("Kode promo dipilih!");
                } else {
                    Alert.success("Kode promo dihapus.");
                }
            }
        });
    };

    const handleCheckout = () => {
        if (selectedItems.length === 0) {
            Alert.error('Pilih minimal 1 barang untuk checkout.');
            return;
        }

        router.get('/checkout', {
            selected_items: selectedItems.join(',')
        });
    };

    return (
        <div className="bg-[#f6fbf7] dark:bg-[#102210] font-display text-slate-900 dark:text-white min-h-screen flex flex-col">
            <Head>
                <title>Keranjang Belanja - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; }
                    .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
                `}</style>
            </Head>

            <Navbar />

            <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-28">
                <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400 mb-6">
                    <Link className="hover:text-[#66C275] transition-colors" href="/">Home</Link>
                    <span className="material-symbols-outlined text-xs">chevron_right</span>
                    <span className="text-slate-900 dark:text-white font-medium">Cart</span>
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold mb-8 text-slate-900 dark:text-white">
                    Keranjang Kamu
                    <span className="text-neutral-400 text-2xl font-semibold ml-2">
                        ({selectedItems.length}/{cartItems.length} Items)
                    </span>
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

                    <div className="lg:col-span-8 space-y-8">
                        {cartItems.length > 0 ? (
                            <div className="bg-white dark:bg-[#1a2e1a] rounded-3xl border border-neutral-100 dark:border-neutral-800 overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-100 dark:border-neutral-800">
                                            <tr>
                                                <th className="py-5 pl-4 pr-0 w-10 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isAllSelected}
                                                        onChange={handleSelectAll}
                                                        className="rounded border-gray-300 text-[#66C275] focus:ring-[#66C275] focus:ring-offset-0 size-5 cursor-pointer bg-white"
                                                    />
                                                </th>
                                                <th className="py-5 pl-4 md:pl-2 pr-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">Product</th>
                                                <th className="py-5 px-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 hidden sm:table-cell">Price</th>
                                                <th className="py-5 px-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">Quantity</th>
                                                <th className="py-5 px-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">Total</th>
                                                <th className="py-5 pl-4 pr-8 text-xs font-semibold uppercase tracking-wider text-neutral-500 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                                            {cartItems.map((item, index) => {
                                                const activePromoObj = availablePromos ? availablePromos.find(p => p.code === appliedPromo) : null;
                                                const discountPerItem = activePromoObj ? activePromoObj.discount_value : 0;

                                                return (
                                                    <CartItem
                                                        key={index}
                                                        item={item}
                                                        isSelected={selectedItems.includes(item.id)}
                                                        onToggle={() => handleSelectItem(item.id)}
                                                        discountSource={discountSource}
                                                        voucherProductIds={voucherProductIds}
                                                        voucherIsGlobal={voucherIsGlobal}
                                                        voucherDiscount={voucherDiscount}
                                                        discountPerItem={discountPerItem}
                                                    />
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-10 text-center border border-neutral-100 dark:border-neutral-800">
                                <span className="material-symbols-outlined text-6xl text-neutral-300 mb-4">shopping_cart_off</span>
                                <h3 className="text-xl font-bold mb-2">Keranjang Kosong</h3>
                                <p className="text-neutral-500 mb-6">Kamu belum menambahkan produk apapun.</p>
                                <Link href="/" className="px-6 py-3 bg-[#66C275] text-[#102210] font-bold rounded-full hover:brightness-105 transition-all">
                                    Mulai Belanja
                                </Link>
                            </div>
                        )}

                        {recommendations && recommendations.length > 0 && (
                            <div className="pt-8">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                                    <span className="material-symbols-outlined text-[#66C275]">recommend</span>
                                    Mungkin Kamu Suka
                                </h3>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                                    {recommendations.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            isAddToCart={true} // Activate Add to Cart button mode
                                            product={{
                                                ...product,
                                                image_url: product.image, // Map 'image' to 'image_url' for ProductCard
                                                category: 'Rekomendasi', // Optional: Default category for recommendations
                                                final_price: product.price, // Recommendations rarely usually show discounts here yet, or backend doesn't send final_price, assuming normal price
                                                rating: product.rating || 0,
                                                sold_count: product.sold_count || 0
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <div className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 border border-neutral-100 dark:border-neutral-800 shadow-sm flex flex-col gap-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Ringkasan Order</h2>

                            {displayDiscount > 0 && (
                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-4 border border-green-200 dark:border-green-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[#66C275] text-lg">local_offer</span>
                                        <span className="font-bold text-sm text-[#66C275]">Total Diskon & Hemat</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Total Hemat</span>
                                        <span className="text-sm font-bold text-[#66C275]">-Rp {displayDiscount.toLocaleString('id-ID')}</span>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2 block flex items-center justify-between">
                                    <span>Gunakan Voucher</span>
                                    {appliedPromo && discountSource === 'voucher' && (
                                        <span className="text-[#66C275] normal-case text-xs flex items-center gap-1">
                                            <span className="material-symbols-outlined text-sm">check_circle</span> Voucher Aktif
                                        </span>
                                    )}
                                </label>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="material-symbols-outlined text-[#66C275] text-xl">confirmation_number</span>
                                    </div>
                                    <select
                                        onChange={handlePromoChange}
                                        value={appliedPromo || "no-promo"}
                                        className={`w-full appearance-none rounded-2xl py-3.5 pl-10 pr-10 text-sm cursor-pointer shadow-sm transition-all ${appliedPromo && discountSource === 'voucher'
                                            ? 'border-[#66C275] border-2 bg-green-50 dark:bg-green-900/30 focus:ring-[#66C275]'
                                            : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:border-[#66C275]'
                                            } dark:text-white focus:border-[#66C275] focus:ring-[#66C275]`}
                                    >
                                        <option value="no-promo">-- Pakai Diskon Produk Otomatis --</option>
                                        {availablePromos && availablePromos.map((promo) => (
                                            <option key={promo.code} value={promo.code}>
                                                {promo.name} (Hemat Rp {promo.discount_value.toLocaleString('id-ID')})
                                            </option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                        <span className="material-symbols-outlined text-xl">expand_more</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 py-6 border-y border-dashed border-neutral-200 dark:border-neutral-700">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-neutral-500">Subtotal ({selectedItems.length} items)</span>
                                    <span className="font-bold text-slate-900 dark:text-white">Rp {displaySubtotal.toLocaleString('id-ID')}</span>
                                </div>
                                {displayDiscount > 0 && (
                                    <div className="flex justify-between items-center text-sm text-[#66C275]">
                                        <span className="font-bold">Diskon</span>
                                        <span className="font-bold">- Rp {displayDiscount.toLocaleString('id-ID')}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-end">
                                <span className="text-base font-bold text-neutral-500">Total</span>
                                <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Rp {displayTotal.toLocaleString('id-ID')}</span>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={selectedItems.length === 0}
                                className="w-full py-4 rounded-full bg-[#66C275] text-[#102210] font-bold text-lg hover:brightness-105 active:scale-[0.98] transition-all shadow-[0_4px_14px_0_rgba(102,194,117,0.39)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Checkout ({selectedItems.length})
                                <span className="material-symbols-outlined text-xl">arrow_forward</span>
                            </button>

                            <div className="mt-2 bg-[#66C275]/10 rounded-2xl p-4 flex items-center gap-4 border border-[#66C275]/20">
                                <div className="size-10 rounded-full bg-white dark:bg-[#1a2e1a] flex items-center justify-center text-[#66C275] shrink-0">
                                    <span className="material-symbols-outlined">verified_user</span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-900 dark:text-white">Pembayaran Aman</p>
                                    <p className="text-xs text-neutral-500">100% jaminan produk asli.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            <footer className="bg-white dark:bg-[#1a2e1a] border-t border-neutral-200 dark:border-neutral-800 py-12 mt-auto">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="size-8 bg-[#66C275]/20 rounded-full flex items-center justify-center text-[#66C275]">
                            <span className="material-symbols-outlined text-lg">pets</span>
                        </div>
                        <span className="font-bold text-lg text-slate-900 dark:text-white">PawPaw</span>
                    </div>
                    <p className="text-sm text-neutral-400">© 2024 PawPaw Inc.</p>
                </div>
            </footer>
        </div>
    );
}