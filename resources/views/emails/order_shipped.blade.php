<!DOCTYPE html>
<html>
<head>
    <title>Pesanan Dikirim</title>
    <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; }
        .header { background: #3b82f6; color: white; padding: 10px; text-align: center; border-radius: 5px; }
        .address { background: #f9f9f9; padding: 15px; border-radius: 5px; margin-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Paket Meluncur! 🚚</h1>
        </div>
        <p>Halo <strong>{{ $order->user->name }}</strong>,</p>
        <p>Kabar gembira! Pesanan kamu <strong>{{ $order->order_id }}</strong> sudah diserahkan ke kurir dan sedang dalam perjalanan.</p>
        
        <div class="address">
            <strong>Dikirim ke Alamat:</strong><br>
            {{ $order->shipping_address }}
        </div>

        <p>Mohon ditunggu ya, paket akan segera sampai di rumahmu.</p>
        
        <p>Terima kasih,<br>Tim Hose Petshop</p>
    </div>
</body>
</html>