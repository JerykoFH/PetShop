import React, { useState, useEffect } from 'react';
import { Head, Link, usePage, useForm, router } from '@inertiajs/react';
import Alert from '@/utils/Alert';
import Navbar from '@/Components/Navbar';

// --- NAVBAR COMPONENT ---


// --- MAIN CHECKOUT COMPONENT ---
export default function Checkout({ cartItems, summary, user, isDirect, directProductId, directQuantity, availablePromos, appliedPromo, discountSource = 'product', productDiscount = 0, voucherDiscount = 0, voucherProductIds = [], voucherIsGlobal = false, selectedItemsStr = null }) {
    const { auth, flash } = usePage().props;
    const [courier, setCourier] = useState('Reguler (JNE)');
    const [shippingCost, setShippingCost] = useState(15000);
    const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
    const [selectedAddress, setSelectedAddress] = useState(auth.user.address || 'Belum ada alamat, silakan edit.');
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [selectedPromo, setSelectedPromo] = useState(appliedPromo || null);

    // FORM INERTIA
    const { data, setData, post, processing } = useForm({
        address: selectedAddress,
        courier: courier,
        shipping_cost: shippingCost,
        payment_method: paymentMethod,
        subtotal_awal: summary.subtotal,
        total_amount: 0,
        is_direct: isDirect,
        direct_product_id: directProductId,
        direct_quantity: directQuantity,
        selected_items: selectedItemsStr // Kirim ID barang yang dipilih ke backend
    });

    const {
        data: addressData,
        setData: setAddressData,
        put: putAddress,
        processing: processingAddress
    } = useForm({
        address: auth.user.address || ''
    });

    const finalTotal = Math.max(0, summary.subtotal - summary.discount + shippingCost);

    // --- EFFECT: Listen to Flash Errors (e.g. Stock Validation) ---
    useEffect(() => {
        if (flash?.error) {
            Alert.error(flash.error);
        }
    }, [flash]);

    useEffect(() => {
        setData(values => ({
            ...values,
            courier: courier,
            shipping_cost: shippingCost,
            address: selectedAddress,
            payment_method: paymentMethod,
            total_amount: finalTotal
        }));
    }, [courier, shippingCost, paymentMethod, selectedAddress, finalTotal]);

    const handleCheckout = (e) => {
        e.preventDefault();

        if (!selectedAddress || selectedAddress === 'Belum ada alamat, silakan edit.') {
            Alert.error('Mohon lengkapi alamat pengiriman terlebih dahulu.');
            setIsAddressModalOpen(true);
            return;
        }

        Alert.confirm(
            'Konfirmasi Pembayaran',
            `Total bayar Rp ${finalTotal.toLocaleString('id-ID')}. Proses sekarang?`,
            () => {
                post('/checkout', {
                    transform: (data) => ({
                        ...data,
                        address: selectedAddress
                    }),
                    onSuccess: () => {
                        console.log("Transaksi sukses");
                    },
                    onError: (errors) => {
                        console.error(errors);
                        Alert.error('Terjadi kesalahan. Cek data Anda.');
                    }
                });
            }
        );
    };

    const handleUpdateAddress = (e) => {
        e.preventDefault();
        putAddress('/profile/update-address', {
            onSuccess: () => {
                setIsAddressModalOpen(false);
                setSelectedAddress(addressData.address);
                setData('address', addressData.address);
                Alert.success('Alamat berhasil diperbarui!');
            },
            onError: (errors) => {
                console.error(errors);
                Alert.error('Gagal memperbarui alamat.');
            }
        });
    };

    const handlePromoChange = (e) => {
        const selectedCode = e.target.value;
        const finalCode = selectedCode === "no-promo" ? null : selectedCode;

        router.post('/checkout/apply-promo', {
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

    const handleCartPromoChange = (e) => {
        const selectedCode = e.target.value;
        const finalCode = selectedCode === "no-promo" ? null : selectedCode;

        router.post('/cart/apply-promo', {
            promo_code: finalCode
        }, {
            preserveScroll: false,
            onSuccess: () => {
                if (finalCode) {
                    Alert.success("Voucher berhasil diterapkan!");
                } else {
                    Alert.success("Voucher dihapus, menggunakan diskon produk.");
                }
            }
        });
    };

    return (
        <div className="bg-[#f6fbf7] dark:bg-[#102210] font-display text-slate-900 dark:text-white min-h-screen flex flex-col">
            <Head>
                <title>Checkout - PawPaw</title>
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
                {/* --- FIX CSS & SCROLLBAR --- */}
                <style>{`
                    body { font-family: 'Plus Jakarta Sans', sans-serif; } 
                    .material-symbols-outlined { 
                        font-family: 'Material Symbols Outlined';
                        font-weight: normal;
                        font-style: normal;
                        font-size: 24px;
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
                    /* Hide Scrollbar for .custom-scrollbar */
                    .custom-scrollbar::-webkit-scrollbar {
                        display: none;
                    }
                    .custom-scrollbar {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                `}</style>
            </Head>

            <Navbar />

            <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-28">
                <div className="flex items-center gap-4 mb-8">
                    <h1 className="text-4xl font-black">Checkout</h1>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
                    <div className="lg:col-span-8 flex flex-col gap-8">

                        {/* 1. PENGIRIMAN */}
                        <section className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="bg-[#66C275] text-[#102210] w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">1</span> Informasi Pengiriman
                            </h2>
                            <div className="p-4 rounded-2xl border border-[#66C275] bg-[#66C275]/5 mb-6 relative group">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-sm text-[#1B2E20] dark:text-white">Alamat Pengiriman</p>
                                        <p className="text-sm mt-1 whitespace-pre-wrap">{selectedAddress}</p>
                                        <p className="text-gray-500 text-sm mt-1 font-medium">{auth.user.name}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => { setAddressData('address', selectedAddress); setIsAddressModalOpen(true); }}
                                        className="p-2 bg-white dark:bg-[#2F4A32] rounded-full shadow-sm text-gray-500 hover:text-[#66C275] hover:shadow-md transition-all"
                                    >
                                        <span className="material-symbols-outlined text-xl">edit</span>
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <label className={`flex justify-between p-4 rounded-2xl border cursor-pointer ${courier === 'Reguler (JNE)' ? 'border-[#66C275] bg-[#66C275]/5' : 'border-gray-200 dark:border-gray-700'}`}>
                                    <div className="flex items-center gap-3"><input type="radio" checked={courier === 'Reguler (JNE)'} onChange={() => { setCourier('Reguler (JNE)'); setShippingCost(15000); }} className="text-[#66C275] focus:ring-[#66C275]" /><div className="text-sm"><span className="font-bold">Reguler (JNE)</span><br /><span className="text-xs text-gray-500">2-3 Hari</span></div></div><span className="font-bold text-sm">Rp 15.000</span>
                                </label>
                                <label className={`flex justify-between p-4 rounded-2xl border cursor-pointer ${courier === 'Instant (GoSend)' ? 'border-[#66C275] bg-[#66C275]/5' : 'border-gray-200 dark:border-gray-700'}`}>
                                    <div className="flex items-center gap-3"><input type="radio" checked={courier === 'Instant (GoSend)'} onChange={() => { setCourier('Instant (GoSend)'); setShippingCost(35000); }} className="text-[#66C275] focus:ring-[#66C275]" /><div className="text-sm"><span className="font-bold">Instant (GoSend)</span><br /><span className="text-xs text-gray-500">Hari Ini</span></div></div><span className="font-bold text-sm">Rp 35.000</span>
                                </label>
                            </div>
                        </section>

                        {/* VOUCHER SELECTION (for Direct Checkout) */}
                        {isDirect && (
                            <section className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <span className="bg-[#66C275] text-[#102210] w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">2</span> Pilih Voucher
                                </h2>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="material-symbols-outlined text-[#66C275] text-xl">confirmation_number</span>
                                    </div>

                                    <select
                                        onChange={handlePromoChange}
                                        value={appliedPromo || "no-promo"}
                                        className="w-full appearance-none rounded-2xl border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 py-3.5 pl-10 pr-10 text-sm focus:border-[#66C275] focus:ring-[#66C275] dark:text-white cursor-pointer shadow-sm hover:border-[#66C275] transition-all"
                                    >
                                        <option value="no-promo">-- Gunakan Voucher --</option>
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

                                {/* Show success when voucher is applied */}
                                {appliedPromo && discountSource === 'voucher' && voucherDiscount > 0 && (
                                    <div className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg flex items-start gap-2 mt-3">
                                        <span className="material-symbols-outlined text-sm mt-0.5 shrink-0">check_circle</span>
                                        <span>
                                            <strong>Voucher diterapkan!</strong><br />
                                            Hemat Rp {voucherDiscount.toLocaleString('id-ID')} dengan voucher ini
                                        </span>
                                    </div>
                                )}

                                {/* Show warning if promo requirements not met */}
                                {appliedPromo && summary.discount === 0 && (
                                    <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg flex items-start gap-2 mt-3">
                                        <span className="material-symbols-outlined text-sm mt-0.5 shrink-0">error</span>
                                        <span>Syarat promo belum terpenuhi (Cek Min. Belanja)</span>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* VOUCHER SELECTION (for Cart Checkout) */}
                        {!isDirect && productDiscount > 0 && discountSource === 'product' && (
                            <section className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-4 border border-green-200 dark:border-green-800">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-[#66C275] text-lg">local_offer</span>
                                    <span className="font-bold text-sm text-[#66C275]">Diskon Produk Otomatis</span>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                                    Produk dengan diskon mendapat potongan harga otomatis
                                </p>
                                <div className="mt-2 pt-2 border-t border-green-200 dark:border-green-700 flex justify-between">
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Total Hemat</span>
                                    <span className="text-sm font-bold text-[#66C275]">-Rp {productDiscount.toLocaleString('id-ID')}</span>
                                </div>
                            </section>
                        )}

                        {!isDirect && (
                            <section className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800">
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
                                        onChange={handleCartPromoChange}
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

                                {/* Info: Voucher Applied */}
                                {appliedPromo && discountSource === 'voucher' && voucherDiscount > 0 && (
                                    <div className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg flex items-center gap-2 mt-2">
                                        <span className="material-symbols-outlined text-sm">check_circle</span>
                                        <span>Voucher diterapkan! Hemat <strong>Rp {voucherDiscount.toLocaleString('id-ID')}</strong></span>
                                    </div>
                                )}

                                {/* Suggestion: Better voucher available */}
                                {!appliedPromo && productDiscount > 0 && availablePromos && availablePromos.some(p => p.discount_value > productDiscount) && (
                                    <div className="text-xs text-blue-600 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg flex items-start gap-2 mt-2">
                                        <span className="material-symbols-outlined text-sm mt-0.5">lightbulb</span>
                                        <span>
                                            <strong>Tips:</strong> Ada voucher dengan diskon lebih besar!
                                            Cek <strong>{availablePromos.find(p => p.discount_value > productDiscount)?.name}</strong>
                                        </span>
                                    </div>
                                )}

                                {/* Warning: Promo requirements not met */}
                                {appliedPromo && voucherDiscount === 0 && (
                                    <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg flex items-start gap-2 mt-2">
                                        <span className="material-symbols-outlined text-sm mt-0.5">error</span>
                                        <span>Syarat promo belum terpenuhi (Cek Min. Belanja)</span>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* 2. PEMBAYARAN */}
                        <section className="bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="bg-[#66C275] text-[#102210] w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">{isDirect ? '3' : '2'}</span> Metode Pembayaran
                            </h2>
                            <div className="flex flex-col gap-3">
                                <label className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer ${paymentMethod === 'Transfer Bank' ? 'border-[#66C275] bg-[#66C275]/5' : 'border-gray-200 dark:border-gray-700'}`}><span className="material-symbols-outlined text-blue-600">account_balance</span><div className="flex-1"><p className="font-bold text-sm">Transfer Bank</p></div><input type="radio" name="payment" checked={paymentMethod === 'Transfer Bank'} onChange={() => setPaymentMethod('Transfer Bank')} className="text-[#66C275] focus:ring-[#66C275]" /></label>
                                <label className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer ${paymentMethod === 'E-Wallet' ? 'border-[#66C275] bg-[#66C275]/5' : 'border-gray-200 dark:border-gray-700'}`}><span className="material-symbols-outlined text-green-600">qr_code_scanner</span><div className="flex-1"><p className="font-bold text-sm">E-Wallet</p></div><input type="radio" name="payment" checked={paymentMethod === 'E-Wallet'} onChange={() => setPaymentMethod('E-Wallet')} className="text-[#66C275] focus:ring-[#66C275]" /></label>
                                <label className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer ${paymentMethod === 'Credit Card' ? 'border-[#66C275] bg-[#66C275]/5' : 'border-gray-200 dark:border-gray-700'}`}><span className="material-symbols-outlined text-purple-600">credit_card</span><div className="flex-1"><p className="font-bold text-sm">Kartu Kredit</p></div><input type="radio" name="payment" checked={paymentMethod === 'Credit Card'} onChange={() => setPaymentMethod('Credit Card')} className="text-[#66C275] focus:ring-[#66C275]" /></label>
                            </div>
                        </section>
                    </div>

                    {/* RINGKASAN PESANAN */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 bg-white dark:bg-[#1a2e1a] rounded-3xl p-6 shadow-lg border border-neutral-100 dark:border-neutral-800 flex flex-col gap-6">
                            <h3 className="text-lg font-bold pb-3 border-b border-gray-100">
                                {isDirect ? 'Produk yang Dibeli' : 'Ringkasan Pesanan'}
                            </h3>
                            <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item) => {
                                    // Check if this product is covered by the selected voucher
                                    const isCoveredByVoucher = discountSource === 'voucher' &&
                                        (voucherIsGlobal || voucherProductIds.includes(item.product_id));

                                    // Calculate displayed price

                                    // Determine displayed price:
                                    // Always show ORIGINAL price in the list, because the discount is shown in the footer summary.
                                    // This ensures Item Price (250k) matches Subtotal (250k) -> Discount (50k) logic.
                                    let displayedPrice = item.price;

                                    return (
                                        <div key={item.id} className="flex gap-3">
                                            <div className="size-16 shrink-0 rounded-lg bg-gray-100"><img alt={item.name} className="h-full w-full object-cover rounded-lg" src={item.image} /></div>
                                            <div className="flex flex-col grow justify-between py-0.5">
                                                <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                                                <div className="flex justify-between items-end">
                                                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                                    <div className="flex flex-col items-end">
                                                        <p className="text-sm font-bold">Rp {(displayedPrice * item.quantity).toLocaleString('id-ID')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                                <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="font-medium">Rp {summary.subtotal.toLocaleString('id-ID')}</span></div>
                                <div className="flex justify-between text-sm"><span className="text-gray-500">Ongkos Kirim</span><span className="font-medium">Rp {shippingCost.toLocaleString('id-ID')}</span></div>
                                {summary.discount > 0 && (
                                    <div className="flex justify-between text-sm text-[#66C275]">
                                        <span className="font-bold">Diskon Promo</span>
                                        <span className="font-bold">- Rp {summary.discount.toLocaleString('id-ID')}</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col gap-4 border-t border-dashed border-gray-300 pt-4">
                                <div className="flex justify-between items-end"><span className="text-base font-bold">Total Tagihan</span><span className="text-xl font-black text-[#66C275]">Rp {finalTotal.toLocaleString('id-ID')}</span></div>
                                <button onClick={handleCheckout} disabled={processing} className="w-full rounded-full bg-[#66C275] py-3.5 text-base font-bold text-[#102210] shadow-lg hover:brightness-105 transition-all flex justify-center items-center gap-2">
                                    <span className="material-symbols-outlined">lock</span> {processing ? 'Memproses...' : 'Bayar Sekarang'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* MODAL EDIT ALAMAT */}
            {isAddressModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsAddressModalOpen(false)}></div>
                    <div className="relative bg-white dark:bg-[#1a2e1a] w-full max-w-lg rounded-3xl shadow-2xl p-6 transform transition-all scale-100 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold flex items-center gap-2"><span className="material-symbols-outlined text-[#66C275]">location_on</span> Ubah Alamat</h3>
                            <button onClick={() => setIsAddressModalOpen(false)} className="p-1 rounded-full hover:bg-gray-100"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <form onSubmit={handleUpdateAddress}>
                            <div className="mb-6">
                                <label className="block text-sm font-bold mb-2">Alamat Lengkap</label>
                                <textarea className="w-full p-4 rounded-xl bg-gray-50 dark:bg-[#102210] border-gray-200 dark:border-gray-700 focus:ring-[#66C275] focus:border-[#66C275] min-h-[120px]" value={addressData.address} onChange={(e) => setAddressData('address', e.target.value)} required></textarea>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setIsAddressModalOpen(false)} className="px-5 py-2.5 rounded-full font-bold text-sm text-gray-600 bg-gray-100">Batal</button>
                                <button type="submit" disabled={processingAddress} className="px-5 py-2.5 rounded-full font-bold text-sm text-[#102210] bg-[#66C275] shadow-lg">{processingAddress ? 'Menyimpan...' : 'Simpan Alamat'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
} 