import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bus, Clock, Search, Users } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import api from '../api/client'

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)

const formatJam = (t) => (t ? String(t).slice(0, 5) : '-')

export default function RutePage() {
  const [searchParams] = useSearchParams()
  const [rutes, setRutes] = useState([])
  const [search, setSearch] = useState(searchParams.get('asal') || searchParams.get('tujuan') || '')
  const [loading, setLoading] = useState(true)

  const fetchRutes = async (keyword = '') => {
    setLoading(true)
    try {
      const res = await api.get('/rute', { params: keyword ? { search: keyword } : {} })
      setRutes(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRutes(search)
  }, [])

  const handleFilter = (e) => {
    e.preventDefault()
    fetchRutes(search)
  }

  return (
    <DashboardLayout title="Rute & Jadwal Bus" subtitle="Pilih rute perjalanan dan pesan kursi kamu sekarang">
      <div className="max-w-5xl mx-auto">
        <form onSubmit={handleFilter} className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari titik asal atau tujuan (misal: Jatinangor, Dipatiukur)..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Cari Rute
          </button>
        </form>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Memuat daftar rute...</div>
        ) : rutes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
            <Bus className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Rute tidak ditemukan</p>
            <p className="text-sm text-slate-500 mt-1">Coba kata kunci lain untuk melihat jadwal tersedia.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {rutes.map((rute) => (
              <div
                key={rute.id}
                className="bg-white border border-gray-200 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Bus className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-bold text-slate-800 text-base">
                      <span>{rute.titik_asal}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      <span>{rute.titik_tujuan}</span>
                    </div>
                    <p className="text-orange-500 font-bold text-lg mt-0.5">{formatRupiah(rute.harga)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="font-medium">
                      {formatJam(rute.jam_berangkat)} – {formatJam(rute.jam_tiba)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>
                      Sisa <strong>{rute.kuota_kursi}</strong> kursi
                    </span>
                  </div>
                </div>

                <Link
                  to={`/checkout/${rute.id}`}
                  className={`inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors shrink-0 ${
                    rute.kuota_kursi > 0
                      ? 'bg-[#1e293b] hover:bg-slate-800'
                      : 'bg-gray-300 pointer-events-none'
                  }`}
                >
                  {rute.kuota_kursi > 0 ? 'Pesan Tiket' : 'Kursi Penuh'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
