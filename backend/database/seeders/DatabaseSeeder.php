<?php

namespace Database\Seeders;

use App\Models\ArmadaBus;
use App\Models\RuteJadwal;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@translive.id'],
            [
                'nama' => 'Admin TransLive',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'rakha@translive.id'],
            [
                'nama' => 'Rakha Rifan',
                'password' => Hash::make('password123'),
                'role' => 'penumpang',
            ]
        );

        $rutes = [
            ['titik_asal' => 'Halte Merdeka', 'titik_tujuan' => 'Halte Kampus', 'jam_berangkat' => '07:00', 'jam_tiba' => '07:35', 'harga' => 5000, 'kuota_kursi' => 28],
            ['titik_asal' => 'Sumedang Kota', 'titik_tujuan' => 'Bandung (Dipatiukur)', 'jam_berangkat' => '08:00', 'jam_tiba' => '09:30', 'harga' => 10000, 'kuota_kursi' => 24],
            ['titik_asal' => 'Terminal Jatinangor', 'titik_tujuan' => 'Halte Kampus', 'jam_berangkat' => '09:15', 'jam_tiba' => '09:40', 'harga' => 3000, 'kuota_kursi' => 30],
            ['titik_asal' => 'Terminal Cimalaka', 'titik_tujuan' => 'Alun-Alun Sumedang', 'jam_berangkat' => '10:00', 'jam_tiba' => '10:25', 'harga' => 4000, 'kuota_kursi' => 22],
        ];

        foreach ($rutes as $r) {
            RuteJadwal::firstOrCreate(
                ['titik_asal' => $r['titik_asal'], 'titik_tujuan' => $r['titik_tujuan'], 'jam_berangkat' => $r['jam_berangkat']],
                $r
            );
        }

        $armadas = [
            ['kode_armada' => 'TransBus 01', 'rute_label' => 'Halte Merdeka → Halte Kampus', 'lokasi_terakhir' => 'Jl. Mayor Abdurrahman (Depan GRI)', 'estimasi_menit' => 4, 'status' => 'BEROPERASI', 'warna_aksen' => 'blue'],
            ['kode_armada' => 'TransKampus 04', 'rute_label' => 'Terminal Jatinangor → Halte Kampus', 'lokasi_terakhir' => 'Simpang Cibeusi Jatinangor', 'estimasi_menit' => 7, 'status' => 'BEROPERASI', 'warna_aksen' => 'orange'],
            ['kode_armada' => 'TransBus 02', 'rute_label' => 'Sumedang Kota → Bandung (Dipatiukur)', 'lokasi_terakhir' => 'Pool Terminal Cimalaka', 'estimasi_menit' => 0, 'status' => 'ISTIRAHAT', 'warna_aksen' => 'gray'],
        ];

        foreach ($armadas as $a) {
            ArmadaBus::firstOrCreate(['kode_armada' => $a['kode_armada']], $a);
        }
    }
}
