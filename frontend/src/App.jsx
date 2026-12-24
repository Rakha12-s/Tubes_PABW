import React from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import BerandaPage from './pages/BerandaPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import RutePage from './pages/RutePage'
import CheckoutPage from './pages/CheckoutPage'
import TiketSayaPage from './pages/TiketSayaPage'
import LiveTrackingPage from './pages/LiveTrackingPage'
import AdminDashboardPage from './pages/AdminDashboardPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<BerandaPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/rute" element={<RutePage />} />
      <Route path="/tracking" element={<LiveTrackingPage />} />

      <Route
        path="/checkout/:ruteId"
        element={
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tiket-saya"
        element={
          <ProtectedRoute>
            <TiketSayaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
