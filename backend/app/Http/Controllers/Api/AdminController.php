<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RuteJadwal;
use App\Models\TransaksiTiket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function stats()
    {
        $totalPenumpang = User::where('role', 'penumpang')->count();
        $totalRute = RuteJadwal::count();
        $totalTiket = TransaksiTiket::count();
        $tiketLunas = TransaksiTiket::where('status_pembayaran', 'Lunas')->count();
        $tiketPending = TransaksiTiket::where('status_pembayaran', 'Pending')->count();
        $totalPendapatan = (int) TransaksiTiket::where('status_pembayaran', 'Lunas')->sum('total_harga');

        $perRute = TransaksiTiket::select('rute_id', DB::raw('COUNT(*) as jumlah_tiket'), DB::raw('SUM(total_harga) as pendapatan'))
            ->with('rute:id,titik_asal,titik_tujuan')
            ->groupBy('rute_id')
            ->orderByDesc('jumlah_tiket')
            ->limit(6)
            ->get()
            ->map(fn ($row) => [
                'rute' => $row->rute ? ($row->rute->titik_asal . ' → ' . $row->rute->titik_tujuan) : 'Rute #' . $row->rute_id,
                'jumlah_tiket' => (int) $row->jumlah_tiket,
                'pendapatan' => (int) $row->pendapatan,
            ]);

        return response()->json([
            'kpi' => [
                'total_penumpang' => $totalPenumpang,
                'total_rute' => $totalRute,
                'total_tiket' => $totalTiket,
                'tiket_lunas' => $tiketLunas,
                'tiket_pending' => $tiketPending,
                'total_pendapatan' => $totalPendapatan,
            ],
            'per_rute' => $perRute,
        ]);
    }

    public function storeRute(Request $request)
    {
        $validated = $request->validate([
            'titik_asal' => 'required|string|max:150',
            'titik_tujuan' => 'required|string|max:150',
            'jam_berangkat' => 'required',
            'jam_tiba' => 'required',
            'harga' => 'required|integer|min:0',
            'kuota_kursi' => 'required|integer|min:0',
        ]);

        $rute = RuteJadwal::create($validated);

        return response()->json([
            'message' => 'Rute berhasil ditambahkan.',
            'data' => $rute,
        ], 201);
    }

    public function updateRute(Request $request, $id)
    {
        $rute = RuteJadwal::findOrFail($id);

        $validated = $request->validate([
            'titik_asal' => 'required|string|max:150',
            'titik_tujuan' => 'required|string|max:150',
            'jam_berangkat' => 'required',
            'jam_tiba' => 'required',
            'harga' => 'required|integer|min:0',
            'kuota_kursi' => 'required|integer|min:0',
        ]);

        $rute->update($validated);

        return response()->json([
            'message' => 'Rute berhasil diperbarui.',
            'data' => $rute,
        ]);
    }

    public function destroyRute($id)
    {
        $rute = RuteJadwal::findOrFail($id);

        if ($rute->transaksiTiket()->exists()) {
            return response()->json([
                'message' => 'Rute tidak dapat dihapus karena sudah memiliki transaksi tiket.',
            ], 422);
        }

        $rute->delete();

        return response()->json([
            'message' => 'Rute berhasil dihapus.',
        ]);
    }

    public function transaksi(Request $request)
    {
        $query = TransaksiTiket::with(['user:id,nama,email', 'rute'])
            ->orderByDesc('tanggal_transaksi');

        if ($status = $request->query('status')) {
            if (in_array($status, ['Pending', 'Lunas'])) {
                $query->where('status_pembayaran', $status);
            }
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function updateTransaksiStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status_pembayaran' => 'required|in:Pending,Lunas',
        ]);

        $tiket = TransaksiTiket::with(['user:id,nama,email', 'rute'])->findOrFail($id);
        $tiket->update(['status_pembayaran' => $validated['status_pembayaran']]);

        return response()->json([
            'message' => 'Status pembayaran berhasil diperbarui.',
            'data' => $tiket,
        ]);
    }

    public function users()
    {
        $users = User::withCount('transaksiTiket')
            ->orderByDesc('created_at')
            ->get(['id', 'nama', 'email', 'role', 'created_at']);

        return response()->json([
            'data' => $users,
        ]);
    }
}
