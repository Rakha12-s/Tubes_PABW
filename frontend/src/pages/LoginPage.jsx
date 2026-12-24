import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(email, password)
      if (user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl min-h-[500px] bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Panel Kiri Biru Branding */}
        <div className="hidden md:flex relative bg-blue-600 text-white p-10 flex-col justify-between overflow-hidden">
          <div className="absolute -top-16 -left-16 w-60 h-60 rounded-full bg-blue-500/70 blur-2xl" />
          <div className="absolute -bottom-20 -right-12 w-72 h-72 rounded-full bg-cyan-400/50 blur-3xl" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Bus className="w-6 h-6" />
            </div>
            <span className="font-bold text-lg">SmartBus TransLive</span>
          </div>

          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold leading-snug">
              Perjalanan Lebih Nyaman di Sumedang
            </h2>
            <p className="text-blue-100 text-sm mt-3 leading-relaxed">
              Pesan tiket bus dengan mudah, simpan e-ticket berbasis QR Code, dan pantau pergerakan armada secara langsung.
            </p>
          </div>

          <p className="relative z-10 text-xs text-blue-100">
            © {new Date().getFullYear()} Sumedang TransLive — Tubes PABW
          </p>
        </div>

        {/* Panel Kanan Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-2 md:hidden mb-6">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Bus className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800">Sumedang TransLive</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">Selamat Datang Kembali 👋</h1>
          <p className="text-sm text-slate-500 mt-1">
            Masuk untuk memesan tiket dan melihat riwayat perjalananmu.
          </p>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <span className="text-xs text-blue-600 hover:underline cursor-pointer">
                  Lupa Password?
                </span>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm shadow-sm"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-sm text-center text-slate-600 mt-6">
            Belum punya akun?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
