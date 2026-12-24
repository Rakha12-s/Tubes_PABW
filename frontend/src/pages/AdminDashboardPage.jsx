import React, { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Map,
  Pencil,
  Plus,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import api from '../api/client'

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)

const formatJam = (t) => (t ? String(t).slice(0, 5) : '-')

const emptyForm = {
  titik_asal: '',
  titik_tujuan: '',
  jam_berangkat: '07:00',
  jam_tiba: '07:30',
  harga: 5000,
  kuota_kursi: 30,
}

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview') // overview | rute | transaksi | users
  const [stats, setStats] = useState({ kpi: {}, per_rute: [] })
  const [rutes, setRutes] = useState([])
  const [transaksi, setTransaksi] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // Modal CRUD Rute
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [feedback, setFeedback] = useState('')

  const loadAll = async () => {
    setLoading(true)
    try {
      const [sRes, rRes, tRes, uRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/rute'),
        api.get('/admin/transaksi', { params: filterStatus ? { status: filterStatus } : {} }),
        api.get('/admin/users'),
      ])
      setStats(sRes.data)
      setRutes(rRes.data.data || [])
      setTransaksi(tRes.data.data || [])
      setUsers(uRes.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [filterStatus])

  const openCreateModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFeedback('')
    setModalOpen(true)
  }

  const openEditModal = (rute) => {
    setEditingId(rute.id)
    setForm({
      titik_asal: rute.titik_asal,
      titik_tujuan: rute.titik_tujuan,
      jam_berangkat: formatJam(rute.jam_berangkat),
      jam_tiba: formatJam(rute.jam_tiba),
      harga: rute.harga,
      kuota_kursi: rute.kuota_kursi,
    })
    setFeedback('')
    setModalOpen(true)
  }

  const handleSaveRute = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/admin/rute/${editingId}`, form)
      } else {
        await api.post('/admin/rute', form)
      }
      setModalOpen(false)
      await loadAll()
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Gagal menyimpan rute.')
    }
  }

  const handleDeleteRute = async (id) => {
    if (!window.confirm('Yakin ingin menghapus rute ini?')) return
    try {
      await api.delete(`/admin/rute/${id}`)
      await loadAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Rute tidak dapat dihapus.')
    }
  }

  const handleToggleStatus = async (tiket) => {
    const nextStatus = tiket.status_pembayaran === 'Lunas' ? 'Pending' : 'Lunas'
    try {
      await api.patch(`/admin/transaksi/${tiket.id}/status`, { status_pembayaran: nextStatus })
      await loadAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status pembayaran.')
    }
  }

  const kpi = stats.kpi || {}
  const maxTiket = Math.max(1, ...(stats.per_rute || []).map((i) => i.jumlah_tiket))

  return (
    <DashboardLayout
      title="Dashboard Admin"
      subtitle="Ringkasan pendapatan, manajemen rute, verifikasi tiket, dan data penumpang"
    >
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'overview', label: 'Ringkasan' },
          { key: 'rute', label: 'Kelola Rute & Jadwal' },
          { key: 'transaksi', label: 'Verifikasi Transaksi' },
          { key: 'users', label: 'Data Penumpang' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === item.key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Memuat data admin...</div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Pendapatan</span>
                    <div className="w-9 h-9 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-800 mt-3">
                    {formatRupiah(kpi.total_pendapatan || 0)}
                  </p>
                  <p className="text-xs text-green-600 font-medium mt-1">
                    {kpi.tiket_lunas || 0} transaksi lunas
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Tiket Terjual</span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Ticket className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-800 mt-3">{kpi.total_tiket || 0}</p>
                  <p className="text-xs text-orange-500 font-medium mt-1">
                    {kpi.tiket_pending || 0} menunggu verifikasi
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Rute Aktif</span>
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                      <Map className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-800 mt-3">{kpi.total_rute || 0}</p>
                  <p className="text-xs text-slate-500 mt-1">Koridor wilayah Sumedang</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Penumpang</span>
                    <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-800 mt-3">{kpi.total_penumpang || 0}</p>
                  <p className="text-xs text-slate-500 mt-1">Akun terdaftar</p>
                </div>
              </div>

              {/* Grafik Bar Sederhana Penjualan per Rute */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-800 mb-1">Tiket Terjual per Rute</h2>
                <p className="text-xs text-slate-500 mb-5">Distribusi pemesanan rute paling populer</p>
                {(stats.per_rute || []).length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">Belum ada transaksi tiket.</p>
                ) : (
                  <div className="space-y-4">
                    {stats.per_rute.map((row, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                          <span>{row.rute}</span>
                          <span>
                            {row.jumlah_tiket} tiket ({formatRupiah(row.pendapatan)})
                          </span>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full"
                            style={{ width: `${Math.round((row.jumlah_tiket / maxTiket) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: KELOLA RUTE */}
          {tab === 'rute' && (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between gap-3">
                <h2 className="font-bold text-slate-800">Kelola Rute & Jadwal</h2>
                <button
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  <Plus className="w-4 h-4" /> Tambah Rute
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3">Rute</th>
                      <th className="px-5 py-3">Jam</th>
                      <th className="px-5 py-3">Harga</th>
                      <th className="px-5 py-3">Kuota</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rutes.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                          {r.titik_asal} → {r.titik_tujuan}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {formatJam(r.jam_berangkat)} – {formatJam(r.jam_tiba)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-orange-500">
                          {formatRupiah(r.harga)}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{r.kuota_kursi} kursi</td>
                        <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => openEditModal(r)}
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-semibold"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRute(r.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline text-xs font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: VERIFIKASI TRANSAKSI */}
          {tab === 'transaksi' && (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-slate-800">Verifikasi Transaksi Tiket</h2>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs font-medium border border-gray-200 rounded-lg px-3 py-2 bg-slate-50"
                >
                  <option value="">Semua Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Lunas">Lunas</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3">Kode QR</th>
                      <th className="px-5 py-3">Penumpang</th>
                      <th className="px-5 py-3">Rute</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {transaksi.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                          Belum ada transaksi tiket.
                        </td>
                      </tr>
                    ) : (
                      transaksi.map((t) => {
                        const isLunas = t.status_pembayaran === 'Lunas'
                        return (
                          <tr key={t.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{t.kode_qr}</td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-slate-800">{t.user?.nama}</p>
                              <p className="text-xs text-slate-500">{t.user?.email}</p>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">
                              {t.rute?.titik_asal} → {t.rute?.titik_tujuan}
                            </td>
                            <td className="px-5 py-3.5 font-semibold text-slate-800">
                              {formatRupiah(t.total_harga)}
                            </td>
                            <td className="px-5 py-3.5">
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
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => handleToggleStatus(t)}
                                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                                  isLunas
                                    ? 'bg-gray-100 hover:bg-gray-200 text-slate-700'
                                    : 'bg-green-600 hover:bg-green-700 text-white'
                                }`}
                              >
                                {isLunas ? 'Set Pending' : 'Verifikasi Lunas'}
                              </button>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DATA PENUMPANG */}
          {tab === 'users' && (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-bold text-slate-800">Data Pengguna & Penumpang</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3">Nama</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Jumlah Tiket</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">{u.nama}</td>
                        <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              u.role === 'admin'
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-blue-50 text-blue-600'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">{u.transaksi_tiket_count || 0} tiket</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal Tambah / Edit Rute */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-blue-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingId ? 'Edit Rute & Jadwal' : 'Tambah Rute Baru'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRute} className="p-5 space-y-3.5">
              {feedback && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {feedback}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Titik Asal</label>
                <input
                  type="text"
                  required
                  value={form.titik_asal}
                  onChange={(e) => setForm({ ...form, titik_asal: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Titik Tujuan</label>
                <input
                  type="text"
                  required
                  value={form.titik_tujuan}
                  onChange={(e) => setForm({ ...form, titik_tujuan: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Jam Berangkat</label>
                  <input
                    type="time"
                    required
                    value={form.jam_berangkat}
                    onChange={(e) => setForm({ ...form, jam_berangkat: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Jam Tiba</label>
                  <input
                    type="time"
                    required
                    value={form.jam_tiba}
                    onChange={(e) => setForm({ ...form, jam_tiba: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.harga}
                    onChange={(e) => setForm({ ...form, harga: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kuota Kursi</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.kuota_kursi}
                    onChange={(e) => setForm({ ...form, kuota_kursi: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  Simpan Rute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
