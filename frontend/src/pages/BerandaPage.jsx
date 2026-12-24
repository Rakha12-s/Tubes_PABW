import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  Bus,
  Calendar,
  LogOut,
  Map,
  MapPin,
  Percent,
  Radio,
  Search,
  Ticket,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function BerandaPage() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [asal, setAsal] = useState('')
  const [tujuan, setTujuan] = useState('')
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().split('T')[0])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (asal.trim()) params.set('asal', asal.trim())
    if (tujuan.trim()) params.set('tujuan', tujuan.trim())
    navigate(`/rute?${params.toString()}`)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Hero Header Gradien Biru (matching beranda.php) */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-500 text-white pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <nav className="h-20 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                <Bus className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight">Sumedang TransLive</span>
            </Link>

            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-blue-50">
              <a href="#promo" className="hover:text-white transition-colors">
                Promo
              </a>
              <Link to="/rute" className="hover:text-white transition-colors">
                Rute & Jadwal
              </Link>
              <Link to="/tracking" className="hover:text-white transition-colors">
                Live Tracking
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg text-white transition-colors"
                >
                  Dashboard Admin
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors hidden sm:flex">
                <Bell className="w-4 h-4" />
              </button>
              {user ? (
                <>
                  <div className="flex items-center gap-2 bg-white text-slate-800 rounded-full pl-1.5 pr-3.5 py-1 shadow-sm">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                      {user.nama?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-xs font-semibold hidden sm:inline">{user.nama}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 bg-white/95 hover:bg-white text-red-500 text-xs font-semibold px-3 py-2 rounded-full transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-sm transition-colors"
                >
                  Masuk / Daftar
                </Link>
              )}
            </div>
          </nav>

          <div className="pt-8 pb-4 max-w-2xl">
            <p className="text-blue-100 text-sm font-medium mb-2">
              {user ? `Selamat datang kembali, ${user.nama}!` : 'Transportasi Cerdas Kabupaten Sumedang'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Pesan Tiket Bus & Pantau Armada Secara Langsung
            </h1>
            <p className="text-blue-100 mt-3 text-sm sm:text-base">
              Bepergian dari Sumedang Kota, Cimalaka, hingga Jatinangor & Bandung jadi lebih cepat, terpantau, dan praktis dengan e-Ticket QR.
            </p>
          </div>
        </div>
      </header>

      {/* Floating Search Card (-mt-20, matching beranda.php) */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 -mt-20 overflow-hidden">
          <div className="flex flex-wrap border-b border-gray-100 px-4 pt-3 gap-2 text-sm font-medium">
            <span className="px-4 py-2.5 border-b-2 border-blue-600 text-blue-600 flex items-center gap-2">
              <Bus className="w-4 h-4" /> Tiket Bus
            </span>
            <Link
              to="/tracking"
              className="px-4 py-2.5 text-slate-500 hover:text-blue-600 flex items-center gap-2 transition-colors"
            >
              <Radio className="w-4 h-4" /> Live Tracking
            </Link>
            <Link
              to="/rute"
              className="px-4 py-2.5 text-slate-500 hover:text-blue-600 flex items-center gap-2 transition-colors"
            >
              <Map className="w-4 h-4" /> Rute & Jadwal
            </Link>
            <Link
              to="/tiket-saya"
              className="px-4 py-2.5 text-slate-500 hover:text-blue-600 flex items-center gap-2 transition-colors"
            >
              <Ticket className="w-4 h-4" /> Riwayat & Pembayaran
            </Link>
          </div>

          <form onSubmit={handleSearch} className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Dari</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={asal}
                  onChange={(e) => setAsal(e.target.value)}
                  placeholder="Halte Merdeka / Cimalaka"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Ke</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-orange-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tujuan}
                  onChange={(e) => setTujuan(e.target.value)}
                  placeholder="Halte Kampus / Dipatiukur"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Tanggal Berangkat</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 px-5 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <Search className="w-4 h-4" /> Cari Tiket
            </button>
          </form>
        </div>

        {/* 3 Ikon Menu Cepat */}
        <section className="mt-10 flex flex-wrap justify-center gap-8 sm:gap-14">
          <a href="#promo" className="flex flex-col items-center gap-2.5 group">
            <div className="w-14 h-14 rounded-full bg-orange-50 text-orange-500 border border-orange-100 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-sm">
              <Percent className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-slate-700">Promo</span>
          </a>
          <Link to="/rute" className="flex flex-col items-center gap-2.5 group">
            <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm">
              <Map className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-slate-700">Halte & Rute</span>
          </Link>
          <Link to="/tiket-saya" className="flex flex-col items-center gap-2.5 group">
            <div className="w-14 h-14 rounded-full bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-white transition-colors shadow-sm">
              <Ticket className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-slate-700">Tiket Saya</span>
          </Link>
        </section>

        {/* Promo Menarik Untukmu */}
        <section id="promo" className="mt-12">
          <h2 className="text-xl font-bold text-slate-800 mb-5">Promo Menarik Untukmu</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-2xl p-6 shadow-md flex items-center justify-between gap-4">
              <div>
                <span className="inline-block bg-white/20 text-[11px] font-semibold px-2.5 py-1 rounded-full mb-2">
                  KHUSUS MAHASISWA
                </span>
                <h3 className="text-xl font-bold">Tarif Hemat Jatinangor</h3>
                <p className="text-orange-50 text-sm mt-1">
                  Cukup Rp3.000 untuk rute Terminal Jatinangor → Halte Kampus setiap hari kerja.
                </p>
                <Link
                  to="/rute"
                  className="inline-block mt-4 bg-white text-orange-600 text-xs font-bold px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  Lihat Rute
                </Link>
              </div>
              <Bus className="w-20 h-20 text-white/30 shrink-0 hidden sm:block" />
            </div>

            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl p-6 shadow-md flex items-center justify-between gap-4">
              <div>
                <span className="inline-block bg-white/20 text-[11px] font-semibold px-2.5 py-1 rounded-full mb-2">
                  FITUR UNGGULAN
                </span>
                <h3 className="text-xl font-bold">Pantau Bus Real-Time</h3>
                <p className="text-blue-50 text-sm mt-1">
                  Cek status operasional armada dan estimasi kedatangan bus langsung di peta.
                </p>
                <Link
                  to="/tracking"
                  className="inline-block mt-4 bg-white text-blue-600 text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Buka Live Tracking
                </Link>
              </div>
              <Radio className="w-20 h-20 text-white/30 shrink-0 hidden sm:block" />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
