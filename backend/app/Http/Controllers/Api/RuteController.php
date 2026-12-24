<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RuteJadwal;
use Illuminate\Http\Request;

class RuteController extends Controller
{
    public function index(Request $request)
    {
        $query = RuteJadwal::query()->orderBy('jam_berangkat', 'asc');

        if ($search = $request->query('search')) {
            $term = strtolower(trim($search));
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(titik_asal) LIKE ?', ["%{$term}%"])
                  ->orWhereRaw('LOWER(titik_tujuan) LIKE ?', ["%{$term}%"]);
            });
        }

        if ($asal = $request->query('asal')) {
            $query->whereRaw('LOWER(titik_asal) LIKE ?', ['%' . strtolower(trim($asal)) . '%']);
        }

        if ($tujuan = $request->query('tujuan')) {
            $query->whereRaw('LOWER(titik_tujuan) LIKE ?', ['%' . strtolower(trim($tujuan)) . '%']);
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function show($id)
    {
        $rute = RuteJadwal::findOrFail($id);

        return response()->json([
            'data' => $rute,
        ]);
    }
}
