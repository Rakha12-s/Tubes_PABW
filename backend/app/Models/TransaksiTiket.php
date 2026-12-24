<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransaksiTiket extends Model
{
    use HasFactory;

    protected $table = 'transaksi_tiket';

    protected $fillable = [
        'user_id',
        'rute_id',
        'kode_qr',
        'metode_pembayaran',
        'total_harga',
        'status_pembayaran',
        'tanggal_transaksi',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function rute()
    {
        return $this->belongsTo(RuteJadwal::class, 'rute_id');
    }
}
