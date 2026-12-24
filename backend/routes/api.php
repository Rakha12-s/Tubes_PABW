<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RuteController;
use App\Http\Controllers\Api\TiketController;
use App\Http\Controllers\Api\TrackingController;
use App\Http\Controllers\Api\AdminController;

// Health check
Route::get('/health', fn () => response()->json(['status' => 'ok', 'app' => 'Sumedang TransLive API']));

// Public Routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/rute', [RuteController::class, 'index']);
Route::get('/rute/{id}', [RuteController::class, 'show']);
Route::get('/tracking', [TrackingController::class, 'index']);

// Authenticated Routes (Penumpang & Admin)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/tiket/saya', [TiketController::class, 'myTickets']);
    Route::post('/tiket/checkout', [TiketController::class, 'checkout']);
    Route::post('/tiket/{id}/bayar', [TiketController::class, 'confirmPayment']);

    // Admin Routes
    Route::middleware('is_admin')->prefix('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);

        Route::post('/rute', [AdminController::class, 'storeRute']);
        Route::put('/rute/{id}', [AdminController::class, 'updateRute']);
        Route::delete('/rute/{id}', [AdminController::class, 'destroyRute']);

        Route::get('/transaksi', [AdminController::class, 'transaksi']);
        Route::patch('/transaksi/{id}/status', [AdminController::class, 'updateTransaksiStatus']);

        Route::get('/users', [AdminController::class, 'users']);
    });
});
