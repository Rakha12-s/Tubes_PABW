import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bus,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Radio,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout({ title, subtitle, children, fullHeight = false }) {
  const { user, logout, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navItems = [
    { label: 'Beranda', to: '/', icon: Home },
    { label: 'Live Tracking', to: '/tracking', icon: Radio },
    { label: 'Rute & Jadwal', to: '/rute', icon: Map },
    { label: 'Tiket Saya', to: '/tiket-saya', icon: Ticket },
  ]

  if (isAdmin) {
    navItems.push({ label: 'Dashboard Admin', to: '/admin', icon: LayoutDashboard })
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className={`min-h-screen bg-slate-50 flex ${fullHeight ? 'h-screen overflow-hidden' : ''}`}>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar kiri (w-64, matching Tubes_WebPro) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-800 leading-tight text-sm">TransLive</p>
              <p className="text-[11px] text-slate-500">Sumedang SmartBus</p>
            </div>
          </Link>
          <button
            className="lg:hidden text-slate-500 hover:text-slate-700"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
            Menu Utama
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="bg-blue-50/70 rounded-xl p-3">
            <p className="text-xs font-semibold text-blue-700">Butuh bantuan?</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Pantau jadwal & rute resmi TransLive Sumedang.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 lg:ml-64 flex flex-col min-w-0 ${fullHeight ? 'h-screen overflow-hidden' : ''}`}>
        {/* Topbar sticky (h-16) */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate">
              <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 hidden sm:block truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <div className="flex items-center gap-2 bg-slate-50 border border-gray-200 rounded-full pl-1.5 pr-3 py-1">
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    {user.nama?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-xs font-medium text-slate-700 hidden sm:inline">
                    {user.nama}
                  </span>
                  {isAdmin && (
                    <span className="text-[10px] font-semibold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Masuk
              </Link>
            )}
          </div>
        </header>

        <main className={`flex-1 p-4 sm:p-6 ${fullHeight ? 'overflow-hidden flex flex-col' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  )
}
