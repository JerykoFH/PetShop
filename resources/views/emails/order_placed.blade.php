<!DOCTYPE html>
<html>
<head>
    <title>Pesanan Diterima</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #ffffff; }
        .header { background: #66C275; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 20px; }
        .order-id { background: #f0fdf4; color: #166534; padding: 5px 10px; border-radius: 5px; font-weight: bold; font-family: monospace; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 14px; }
        th { background-color: #f8f9fa; text-align: left; padding: 10px; border-bottom: 2px solid #eee; color: #555; }
        td { padding: 10px; border-bottom: 1px solid #eee; vertical-align: top; }
        .price-col { text-align: right; white-space: nowrap; }
        .total-section { margin-top: 20px; border-top: 2px solid #eee; padding-top: 10px; }
        .total-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .grand-total { font-weight: bold; font-size: 18px; color: #66C275; margin-top: 10px; }
        .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #888; border-top: 1px solid #eee; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Hore! Pesanan Masuk 🐾</h1>
        </div>
        
        <div class="content">
            <p>Halo <strong>{{ $order->user->name }}</strong>,</p>
            <p>Terima kasih sudah berbelanja di <strong>Hose Petshop</strong>. Pesanan kamu dengan ID <span class="order-id">{{ $order->order_id }}</span> sedang kami proses (dikemas).</p>
            
            <h3>Detail Pesanan:</h3>
            <table>
                <thead>
                    <tr>
                        <th width="50%">Barang</th>
                        <th width="15%" style="text-align: center;">Jml</th>
                        <th width="35%" style="text-align: right;">Harga Satuan</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($order->items as $item)
                    
                    @php
                        // LOGIKA PENENTUAN HARGA
                        // 1. Cek 'price_each' (sesuai controller kita)
                        // 2. Kalau null, cek 'price' (siapa tau beda nama kolom)
                        // 3. Kalau null juga, hitung manual dari subtotal / quantity
                        $hargaSatuan = $item->price_each ?? $item->price;
                        
                        if (!$hargaSatuan && $item->quantity > 0) {
                            $hargaSatuan = $item->subtotal / $item->quantity;
                        }
                    @endphp

                    <tr>
                        <td>
                            <strong>{{ $item->product->name ?? 'Produk dihapus' }}</strong>
                        </td>
                        <td style="text-align: center;">{{ $item->quantity }}</td>
                        <td class="price-col">Rp {{ number_format($hargaSatuan, 0, ',', '.') }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>

            <div class="total-section">
                <div class="total-row">
                    <span>Subtotal Barang:</span>
                    <span>Rp {{ number_format($order->total_amount, 0, ',', '.') }}</span>
                </div>
                <div class="total-row">
                    <span>Ongkos Kirim:</span>
                    <span>Rp {{ number_format($order->shipping_cost, 0, ',', '.') }}</span>
                </div>
                
                @php
                    $estimasiTotal = $order->total_amount + $order->shipping_cost;
                    $diskon = $estimasiTotal - $order->final_amount;
                @endphp

                @if($diskon > 0)
                <div class="total-row" style="color: #66C275;">
                    <span>Diskon Promo:</span>
                    <span>- Rp {{ number_format($diskon, 0, ',', '.') }}</span>
                </div>
                @endif

                <div class="total-row grand-total">
                    <span>Total Bayar:</span>
                    <span>Rp {{ number_format($order->final_amount, 0, ',', '.') }}</span>
                </div>
            </div>

            <p style="margin-top: 25px;">Kami akan segera mengirimkan email lagi jika paket sudah diserahkan ke kurir.</p>
            
            <p>Salam hangat,<br><strong>Tim Hose Petshop</strong></p>
        </div>

        <div class="footer">
            &copy; {{ date('Y') }} Hose Petshop. All rights reserved.<br>
            Jl. Contoh No. 123, Bandung
        </div>
    </div>
</body>
</html>