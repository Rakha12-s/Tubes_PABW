<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RuteJadwal extends Model
{
    use HasFactory;

    protected $table = 'rute_jadwal';

    protected $fillable = [
        'titik_asal',
        'titik_tujuan',
        'jam_berangkat',
        'jam_tiba',
        'harga',
        'kuota_kursi',
    ];

    public function transaksiTiket()
    {
        return $this->hasMany(TransaksiTiket::class, 'rute_id');
    }
}
