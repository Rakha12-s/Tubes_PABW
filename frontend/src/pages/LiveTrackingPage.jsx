import React, { useEffect, useState } from 'react'
import { Bus, Clock, MapPin } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import api from '../api/client'

const accentBar = {
  blue: 'bg-blue-500',
  orange: 'bg-orange-500',
  gray: 'bg-gray-400',
}

export default function LiveTrackingPage() {
  const [armada, setArmada] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/tracking')
      .then((res) => setArmada(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout
      title="Live Tracking Armada"
      subtitle="Pantau posisi dan status operasional armada TransLive secara real-time"
      fullHeight
    >
      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-[500px]">
        {/* Panel Kiri: Google Maps iframe */}
        <div className="relative flex-1 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm min-h-[320px]">
          <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 bg-white/90 backdrop-blur px-3.5 py-2 rounded-full shadow border border-gray-200">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-800">Live GPS Aktif</span>
          </div>
          <iframe
            title="Peta Terminal Cimalaka Sumedang"
            src="https://www.google.com/maps?q=Terminal+Cimalaka+Sumedang&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Panel Kanan: Pantauan Armada */}
        <div className="lg:w-80 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-bold text-slate-800 text-sm">Pantauan Armada</h2>
            <p className="text-xs text-slate-500 mt-0.5">Status aktif bus di wilayah Sumedang</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <p className="text-xs text-slate-500 text-center py-6">Memuat status armada...</p>
            ) : (
              armada.map((bus) => {
                const aktif = bus.status === 'BEROPERASI'
                return (
                  <div
                    key={bus.id}
                    className="relative bg-slate-50 border border-gray-200 rounded-xl p-3.5 pl-5 overflow-hidden"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        accentBar[bus.warna_aksen] || 'bg-blue-500'
                      }`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                        <Bus className="w-4 h-4 text-blue-600" />
                        <span>{bus.kode_armada}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          aktif
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-700 mt-2">{bus.rute_label}</p>
                    <div className="mt-2 space-y-1 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{bus.lokasi_terakhir}</span>
                      </p>
                      {aktif && (
                        <p className="flex items-center gap-1.5 text-orange-600 font-medium">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Estimasi tiba ~{bus.estimasi_menit} menit</span>
                        </p>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
