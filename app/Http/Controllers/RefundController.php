<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * ## Definisi Kelas ##
 * Mengelola pengajuan pengembalian dana (Refund) oleh customer.
 */
class RefundController extends Controller
{
    /**
     * Request a refund for an order
     */
    /**
     * ## Definisi Method ##
     * requestRefund($request, $orderId): Mengajukan permintaan refund.
     * - request: Input alasan (reason_refund), foto bukti, dan video bukti.
     * - orderId: ID pesanan yang bermasalah.
     * - existingRefund: Pengecekan agar tidak double request.
     */
    public function requestRefund(Request $request, $orderId)
    {
        $request->validate([
            'reason_refund' => 'required|string|min:10|max:500',
            'refund_photos.*' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048', // Max 2MB per photo
            'refund_video' => 'nullable|mimetypes:video/mp4,video/quicktime|max:10240', // Max 10MB video
        ]);

        // --- PREPARE EVIDENCE JSON ---
        $evidencePayload = [];

        // Handle Photos
        if ($request->hasFile('refund_photos')) {
            foreach ($request->file('refund_photos') as $photo) {
                // Proses Upload tetap di Controller (PHP), karena DB gak bisa upload file
                $path = $photo->store('refund-evidence/photos', 'public');
                $evidencePayload[] = ['file_path' => $path, 'file_type' => 'photo'];
            }
        }

        // Handle Video
        if ($request->hasFile('refund_video')) {
            $video = $request->file('refund_video');
            $path = $video->store('refund-evidence/videos', 'public');
            $evidencePayload[] = ['file_path' => $path, 'file_type' => 'video'];
        }

        $jsonEvidence = json_encode($evidencePayload);

        try {
            // --- CALL STORED PROCEDURE ---
            // Parameter: (p_user_id, p_order_id, p_reason, p_evidence_json)
            DB::statement('CALL sp_request_refund(?, ?, ?, ?)', [
                Auth::id(),
                $orderId,
                $request->reason_refund,
                $jsonEvidence
            ]);

            return redirect()->back()->with('success', 'Permintaan refund berhasil diajukan via Stored Procedure.');

        } catch (\Exception $e) {
            // Error dari SP (signal sqlstate) akan ditangkap disini
            // Bersihkan file yang terlanjur diupload jika gagal (optional best practice)
            return redirect()->back()->withErrors(['refund' => 'Gagal mengajukan refund: ' . $e->getMessage()]);
        }
    }

    /**
     * Get refund status for an order
     */
    /**
     * ## Definisi Method ##
     * checkRefundStatus($orderId): API untuk mengecek status refund terkini.
     */
    public function checkRefundStatus($orderId)
    {
        $refund = Refund::where('order_id', $orderId)
            ->where('user_id', Auth::id())
            ->first();

        return response()->json([
            'refund' => $refund
        ]);
    }
}
