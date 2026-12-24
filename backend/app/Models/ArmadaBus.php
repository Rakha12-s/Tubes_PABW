<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ArmadaBus extends Model
{
    use HasFactory;

    protected $table = 'armada_bus';

    protected $fillable = [
        'kode_armada',
        'rute_label',
        'lokasi_terakhir',
        'estimasi_menit',
        'status',
        'warna_aksen',
    ];
}
