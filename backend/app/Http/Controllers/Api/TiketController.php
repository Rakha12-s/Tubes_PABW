<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RuteJadwal;
use App\Models\TransaksiTiket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TiketController extends Controller
{
    public function myTickets(Request $request)
    {
        $tickets = TransaksiTiket::with('rute')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('tanggal_transaksi')
            ->get();

        return response()->json([
            'data' => $tickets,
        ]);
    }

    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'rute_id' => 'required|exists:rute_jadwal,id',
            'metode_pembayaran' => 'required|string|in:QRIS / E-Wallet,Transfer Bank / Virtual Account',
            'bayar_langsung' => 'nullable|boolean',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $rute = RuteJadwal::lockForUpdate()->findOrFail($validated['rute_id']);

            if ($rute->kuota_kursi <= 0) {
                return response()->json([
                    'message' => 'Maaf, kuota kursi untuk rute ini sudah habis.',
                ], 422);
            }

            $rute->decrement('kuota_kursi');

            $kodeQr = 'STL-' . strtoupper(Str::random(4)) . '-' . date('YmdHis');
            $status = !empty($validated['bayar_langsung']) ? 'Lunas' : 'Pending';

            $tiket = TransaksiTiket::create([
                'user_id' => $request->user()->id,
                'rute_id' => $rute->id,
                'kode_qr' => $kodeQr,
                'metode_pembayaran' => $validated['metode_pembayaran'],
                'total_harga' => $rute->harga,
                'status_pembayaran' => $status,
                'tanggal_transaksi' => now(),
            ]);

            $tiket->load('rute');

            return response()->json([
                'message' => 'Tiket berhasil dipesan.',
                'data' => $tiket,
            ], 201);
        });
    }

    public function confirmPayment(Request $request, $id)
    {
        $tiket = TransaksiTiket::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $tiket->update(['status_pembayaran' => 'Lunas']);
        $tiket->load('rute');

        return response()->json([
            'message' => 'Pembayaran dikonfirmasi. Tiket sudah Lunas.',
            'data' => $tiket,
        ]);
    }
}
