import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, Ticket } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import api from '../api/client'

const formatJam = (t) => (t ? String(t).slice(0, 5) : '-')
const formatTanggal = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })

export default function TiketSayaPage() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmingId, setConfirmingId] = useState(null)

  const fetchTickets = async () => {
    setLoading(true)
    try {
      const res = await api.get('/tiket/saya')
      setTickets(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [])

  const handleConfirmPay = async (id) => {
    setConfirmingId(id)
    try {
      await api.post(`/tiket/${id}/bayar`)
      await fetchTickets()
    } catch (err) {
      console.error(err)
    } finally {
      setConfirmingId(null)
    }
  }

  return (
    <DashboardLayout title="Tiket Saya" subtitle="E-Ticket QR Code dan riwayat pemesanan perjalananmu">
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Memuat tiket kamu...</div>
      ) : tickets.length === 0 ? (
        <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-10 text-center mt-8">
          <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-800">Belum Ada Tiket</h2>
          <p className="text-sm text-slate-500 mt-1">
            Kamu belum memiliki pemesanan tiket bus. Yuk cari rute perjalananmu!
          </p>
          <Link
            to="/rute"
            className="inline-block mt-5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Cari Rute Bus
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tickets.map((t) => {
            const isLunas = t.status_pembayaran === 'Lunas'
            return (
              <div
                key={t.id}
                className="relative bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col sm:flex-row overflow-hidden"
              >
                {/* Sisi Kiri Boarding Pass */}
                <div className="flex-1 bg-blue-50/30 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          isLunas
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {isLunas ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {t.status_pembayaran}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatTanggal(t.tanggal_transaksi)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
                      <span>{t.rute?.titik_asal}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{t.rute?.titik_tujuan}</span>
                    </div>

                    <p className="text-sm text-slate-600 mt-1">
                      Berangkat <strong>{formatJam(t.rute?.jam_berangkat)}</strong> – Tiba{' '}
                      <strong>{formatJam(t.rute?.jam_tiba)}</strong>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">{t.metode_pembayaran}</span>
                    {!isLunas && (
                      <button
                        onClick={() => handleConfirmPay(t.id)}
                        disabled={confirmingId === t.id}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        {confirmingId === t.id ? 'Memproses...' : 'Konfirmasi Bayar'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Garis Pemisah Putus-Putus + Potongan Setengah Lingkaran */}
                <div className="relative sm:w-px border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-gray-300">
                  <div className="hidden sm:block w-5 h-5 rounded-full bg-slate-50 border border-gray-200 absolute -top-2.5 -left-2.5" />
                  <div className="hidden sm:block w-5 h-5 rounded-full bg-slate-50 border border-gray-200 absolute -bottom-2.5 -left-2.5" />
                </div>

                {/* Sisi Kanan QR Code */}
                <div className="sm:w-48 p-5 flex flex-col items-center justify-center bg-white">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                      t.kode_qr
                    )}`}
                    alt={`QR ${t.kode_qr}`}
                    className="w-28 h-28 rounded-lg border border-gray-100 p-1"
                  />
                  <p className="font-mono text-[11px] font-bold text-slate-700 mt-2.5 text-center break-all">
                    {t.kode_qr}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </DashboardLayout>
  )
}
