<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

/**
 * ## Definisi Kelas ##
 * Laporan keuangan dan penjualan.
 */
class ReportController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan laporan penjualan bulanan/harian.
     * - startDate, endDate: Filter periode laporan.
     * - orders: Daftar order selesai pada periode tersebut.
     * - totalRevenue: Total penjualan bersih (net sales) dari View Database.
     */
    public function index(Request $request)
    {
        // Default: Ambil data bulan ini
        $startDate = $request->input('start_date', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $endDate = $request->input('end_date', Carbon::now()->endOfMonth()->format('Y-m-d'));

        // Query Data (Hanya yang sudah dibayar/selesai)
        $orders = Order::with('user')
            ->whereIn('status', ['completed'])
            ->whereDate('created_at', '>=', $startDate)
            ->whereDate('created_at', '<=', $endDate)
            ->orderBy('created_at', 'desc')
            ->get();

        // [REFACTOR]: Menggunakan View 'view_finance_summary' untuk menghitung Total Revenue
        // Kelebihannya: Logic Net Sales sudah dihandle di Database View
        $totalRevenue = \App\Models\ViewFinanceSummary::whereDate('order_date', '>=', $startDate)
            ->whereDate('order_date', '<=', $endDate)
            ->where('order_status', 'completed')
            ->sum('net_sales_amount');

        return Inertia::render('Admin/Reports/Index', [
            'orders' => $orders,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ],
            'totalRevenue' => $totalRevenue
        ]);
    }

    /**
     * ## Definisi Method ##
     * print($request): Menampilkan halaman laporan mode cetak (Print-friendly).
     */
    public function print(Request $request)
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $orders = Order::with(['user', 'items.product'])
            ->whereIn('status', ['completed'])
            ->whereDate('created_at', '>=', $startDate)
            ->whereDate('created_at', '<=', $endDate)
            ->orderBy('created_at', 'asc')
            ->get();

        // [REFACTOR]: Samakan logic hitung dengan index() menggunakan ViewFinanceSummary
        $totalRevenue = \App\Models\ViewFinanceSummary::whereDate('order_date', '>=', $startDate)
            ->whereDate('order_date', '<=', $endDate)
            ->where('order_status', 'completed')
            ->sum('net_sales_amount');

        // Kita return view BLADE biasa (bukan Inertia) biar gampang di-print browser
        return view('admin.reports.print', compact('orders', 'startDate', 'endDate', 'totalRevenue'));
    }
}