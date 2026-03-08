<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <title>Laporan Penjualan - PawPaw</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            color: #333;
            line-height: 1.6;
        }

        .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 3px double #333;
            padding-bottom: 20px;
        }

        .header h1 {
            margin: 0;
            font-size: 28px;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #1a1a1a;
        }

        .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #555;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
            margin-bottom: 30px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        th,
        td {
            border: 1px solid #e0e0e0;
            padding: 12px 15px;
            text-align: left;
        }

        th {
            background-color: #f8f9fa;
            font-weight: 700;
            text-align: center;
            color: #444;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.5px;
        }

        tr:nth-child(even) {
            background-color: #fcfcfc;
        }

        .money {
            text-align: right;
            font-family: 'Consolas', 'Monaco', monospace;
            font-weight: 600;
        }

        .center {
            text-align: center;
        }

        .summary-container {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
        }

        .summary {
            width: 350px;
            background: #fcfcfc;
            border: 1px solid #eee;
            padding: 15px;
            border-radius: 4px;
        }

        .summary table {
            margin-bottom: 0;
            box-shadow: none;
        }

        .summary td {
            border: none;
            padding: 5px 0;
        }

        .total-row td {
            font-weight: bold;
            font-size: 16px;
            border-top: 2px solid #333 !important;
            padding-top: 10px;
            color: #000;
        }

        .footer {
            margin-top: 60px;
            text-align: center;
            font-size: 11px;
            color: #999;
            border-top: 1px solid #eee;
            padding-top: 20px;
        }

        @media print {
            @page {
                size: A4;
                margin: 1.5cm;
            }

            body {
                padding: 0;
            }

            button {
                display: none;
            }

            .header {
                border-bottom: 2px solid #000;
            }

            th {
                background-color: #eee !important;
                -webkit-print-color-adjust: exact;
            }

            tr:nth-child(even) {
                background-color: #f9f9f9 !important;
                -webkit-print-color-adjust: exact;
            }
        }
    </style>
</head>

<body onload="window.print()">
    <div class="header">
        <h1>PawPaw</h1>
        <p>Laporan Penjualan Resmi</p>
        <p>Periode: <strong>{{ \Carbon\Carbon::parse($startDate)->locale('id')->translatedFormat('d F Y') }}</strong>
            s/d <strong>{{ \Carbon\Carbon::parse($endDate)->locale('id')->translatedFormat('d F Y') }}</strong></p>
    </div>

    <table>
        <thead>
            <tr>
                <th width="5%">No</th>
                <th width="18%">Tanggal Transaksi</th>
                <th width="20%">No. Invoice</th>
                <th width="22%">Nama Customer</th>
                <th width="15%">Status</th>
                <th width="20%">Total (IDR)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($orders as $index => $order)
                <tr>
                    <td class="center">{{ $index + 1 }}</td>
                    <td>{{ \Carbon\Carbon::parse($order->created_at)->locale('id')->translatedFormat('d F Y') }}</td>
                    <td style="font-family: monospace;">{{ $order->order_id }}</td>
                    <td>
                        <div style="font-weight: bold;">{{ $order->user->name ?? 'Guest' }}</div>
                        <div style="font-size: 11px; color: #777;">{{ $order->user->email ?? '-' }}</div>
                    </td>
                    <td class="center" style="text-transform: uppercase; font-size: 11px;">
                        <span
                            style="padding: 4px 8px; border-radius: 4px; border: 1px solid #ccc;">{{ $order->status }}</span>
                    </td>
                    <td class="money">{{ number_format($order->final_amount, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" class="center" style="padding: 30px; font-style: italic; color: #777;">
                        Tidak ada data penjualan pada periode ini.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="summary-container">
        <div class="summary">
            <table>
                <tr>
                    <td width="60%">Total Transaksi</td>
                    <td width="40%" style="text-align: right;">: {{ $orders->count() }} Order</td>
                </tr>
                <tr class="total-row">
                    <td>Total Pendapatan</td>
                    <td style="text-align: right;">: Rp {{ number_format($totalRevenue, 0, ',', '.') }}</td>
                </tr>
            </table>
        </div>
    </div>

    <div class="footer">
        Dicetak otomatis oleh Sistem Hose Petshop pada tanggal {{ now()->locale('id')->translatedFormat('d F Y, H:i') }}
        WIB <br>
        Dokumen ini sah dan dihasilkan oleh komputer.
    </div>

</body>

</html>