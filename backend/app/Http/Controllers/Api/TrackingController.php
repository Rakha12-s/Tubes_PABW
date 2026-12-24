<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ArmadaBus;

class TrackingController extends Controller
{
    public function index()
    {
        $armada = ArmadaBus::orderBy('id', 'asc')->get();

        return response()->json([
            'data' => $armada,
        ]);
    }
}
