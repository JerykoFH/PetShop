<!DOCTYPE html>
<html>

<head>
    <title>Pesanan Dikemas</title>
</head>

<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <h2 style="color: #4A90E2;">Pesanan Anda Sedang Dikemas! 📦</h2>

        <p>Halo {{ $order->user->name }},</p>

        <p>Kabar baik! Pembayaran Anda untuk pesanan <strong>#{{ $order->order_id }}</strong> telah kami terima.</p>
        <p>Saat ini tim kami sedang menyiapkan dan mengemas produk pilihan Anda. Kami akan segera memberitahu Anda
            ketika paket telah diserahkan ke kurir pengiriman.</p>

        <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0; border-radius: 5px;">
            <p style="margin: 0;"><strong>Status Pesanan:</strong> <span style="color: orange;">Sedang Dikemas
                    (Processing)</span></p>
            <p style="margin: 0;"><strong>Total Pembayaran:</strong> Rp
                {{ number_format($order->final_amount, 0, ',', '.') }}</p>
        </div>

        <p>Terima kasih telah berbelanja di <strong>Hose Petshop</strong>!</p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <small style="color: #777;">Ini adalah email otomatis, mohon jangan membalas email ini.</small>
    </div>
</body>

</html>