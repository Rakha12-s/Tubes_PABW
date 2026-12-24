import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Bus, CheckCircle2, CreditCard, QrCode } from 'lucide-react'
import api from '../api/client'

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)

const formatJam = (t) => (t ? String(t).slice(0, 5) : '-')

export default function CheckoutPage() {
  const { ruteId } = useParams()
  const navigate = useNavigate()
  const [rute, setRute] = useState(null)
  const [metode, setMetode] = useState('QRIS / E-Wallet')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/rute/${ruteId}`)
      .then((res) => setRute(res.data.data))
      .catch(() => setError('Data rute tidak ditemukan.'))
      .finally(() => setLoading(false))
  }, [ruteId])

  const handleCheckout = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api.post('/tiket/checkout', {
        rute_id: Number(ruteId),
        metode_pembayaran: metode,
        bayar_langsung: false, // Default Pending agar bisa diverifikasi admin / bayar user
      })
      navigate('/tiket-saya')
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memproses pemesanan tiket.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header Kartu Biru */}
        <div className="bg-blue-600 text-white px-6 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Bus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Checkout Pemesanan Tiket</h1>
            <p className="text-xs text-blue-100">Sumedang TransLive</p>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <p className="text-center py-8 text-sm text-slate-500">Memuat ringkasan rute...</p>
          ) : error && !rute ? (
            <div className="text-center py-6">
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <Link to="/rute" className="text-blue-600 text-sm font-semibold hover:underline">
                Kembali ke Rute
              </Link>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-5">
              {/* Ringkasan Detail Rute Bus */}
              <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Detail Rute Bus
                </h2>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Rute</span>
                  <span className="font-semibold text-slate-800">
                    {rute.titik_asal} → {rute.titik_tujuan}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Waktu Keberangkatan</span>
                  <span className="font-semibold text-slate-800">
                    {formatJam(rute.jam_berangkat)} – {formatJam(rute.jam_tiba)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Sisa Kursi</span>
                  <span className="font-medium text-slate-700">{rute.kuota_kursi} kursi</span>
                </div>
                <div className="border-t border-gray-200 pt-2.5 flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-700">Total Tagihan</span>
                  <span className="text-xl font-extrabold text-orange-500">
                    {formatRupiah(rute.harga)}
                  </span>
                </div>
              </div>

              {/* Metode Pembayaran */}
              <div>
                <h2 className="text-sm font-bold text-slate-800 mb-2.5">Pilih Metode Pembayaran</h2>
                <div className="space-y-2.5">
                  <label
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      metode === 'QRIS / E-Wallet'
                        ? 'border-blue-500 bg-blue-50/40'
                        : 'border-gray-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="metode"
                        value="QRIS / E-Wallet"
                        checked={metode === 'QRIS / E-Wallet'}
                        onChange={(e) => setMetode(e.target.value)}
                        className="accent-blue-600 w-4 h-4"
                      />
                      <QrCode className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-slate-800">QRIS / E-Wallet</span>
                    </div>
                    {metode === 'QRIS / E-Wallet' && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                  </label>

                  <label
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      metode === 'Transfer Bank / Virtual Account'
                        ? 'border-blue-500 bg-blue-50/40'
                        : 'border-gray-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="metode"
                        value="Transfer Bank / Virtual Account"
                        checked={metode === 'Transfer Bank / Virtual Account'}
                        onChange={(e) => setMetode(e.target.value)}
                        className="accent-blue-600 w-4 h-4"
                      />
                      <CreditCard className="w-5 h-5 text-orange-500" />
                      <span className="text-sm font-medium text-slate-800">
                        Transfer Bank / Virtual Account
                      </span>
                    </div>
                    {metode === 'Transfer Bank / Virtual Account' && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    )}
                  </label>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              {/* Tombol Batal (1/3) & Bayar Sekarang (2/3) */}
              <div className="flex gap-3 pt-1">
                <Link
                  to="/rute"
                  className="w-1/3 text-center bg-gray-100 hover:bg-gray-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Batal
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-2/3 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-xl text-sm shadow-sm transition-colors"
                >
                  {submitting ? 'Memproses...' : 'Bayar Sekarang'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
