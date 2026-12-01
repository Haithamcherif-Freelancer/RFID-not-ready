import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import { Smartphone, Wifi } from 'lucide-react'

// ─── Pages ───────────────────────────────────────────────────────────────────
import { LoginPage } from './pages/auth/LoginPage'
import { DashboardOverviewPage } from './pages/dashboard/DashboardOverviewPage'
import { SettingsPage } from './pages/settings/SettingsPage'
import ProfileSettingsPage from './pages/settings/ProfileSettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import AuditLogsPage from './pages/admin/AuditLogsPage'
import AttendancePage from './pages/admin/AttendancePage'
import AdminHardwarePage from './pages/admin/AdminHardwarePage'
import ChefOrdersPage from './pages/chef/ChefOrdersPage'
import ChefStockPage from './pages/chef/ChefStockPage'

// ─── Full-screen skeleton shown while lazy chunks load ───────────────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#090E18]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-[#38BDF8]/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#38BDF8] animate-spin" />
        </div>
        <div className="text-center">
          <span className="text-[#38BDF8] font-bold text-sm tracking-widest uppercase">
            AH WareHouse
          </span>
          <p className="text-[#94A3B8] text-xs mt-1">Loading module…</p>
        </div>
      </div>
    </div>
  )
}

// ─── Worker-on-web block screen ───────────────────────────────────────────────
function WorkerMobileOnlyScreen({ onLogout }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#121215] p-6">
      <div className="max-w-sm w-full text-center space-y-6">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-[#D2F822]/10 border border-[#D2F822]/20 mx-auto">
          <Smartphone className="h-10 w-10 text-[#D2F822]" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-[#F4F4F6] mb-2">Mobile App Required</h1>
          <p className="text-[#8E8E98] text-sm leading-relaxed">
            The <span className="text-[#D2F822] font-semibold">Worker interface</span> is only available on the{' '}
            <strong className="text-[#F4F4F6]">WareHub Mobile App</strong>.
          </p>
          <p className="text-[#8E8E98] text-xs mt-3 leading-relaxed">
            Please use the React Native app on your Android/iOS device to access your picking assignments.
          </p>
        </div>
        <div className="rounded-2xl border border-[#D2F822]/20 bg-[#1B1B20] p-4 text-left space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#8E8E98]">
            <Wifi className="h-3.5 w-3.5 text-[#D2F822] shrink-0" />
            <span>Connect to the same network as the warehouse server</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#8E8E98]">
            <Smartphone className="h-3.5 w-3.5 text-[#D2F822] shrink-0" />
            <span>Open WareHub on your mobile device and log in</span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full h-11 rounded-full bg-[#1B1B20] border border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6] text-sm font-semibold transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  )
}

// ─── Auth guard ──────────────────────────────────────────────────────────────
function AuthGuard() {
  const { user, loading, isWorker, logout } = useAuth()

  if (loading === true) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />

  // Workers are blocked on the web — show friendly redirect screen
  if (isWorker) return <WorkerMobileOnlyScreen onLogout={logout} />

  return <AppLayout />
}

// ─── Public-only route wrapper ────────────────────────────────────────────────
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading === true) return <PageLoader />
  if (user) return <Navigate to="/" replace />
  return children
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />

      {/* ── Protected (all wrapped inside AppLayout) ── */}
      <Route element={<AuthGuard />}>
        <Route index element={<DashboardOverviewPage />} />
        <Route path="settings"         element={<SettingsPage />} />
        <Route path="settings/profile" element={<ProfileSettingsPage />} />

        {/* ── Chef routes ── */}
        <Route path="chef/orders"   element={<ChefOrdersPage />} />
        <Route path="chef/stock"    element={<ChefStockPage />} />

        {/* ── Admin routes ── */}
        <Route path="admin/analytics"  element={<AdminAnalyticsPage />} />
        <Route path="admin/audit"      element={<AuditLogsPage />} />
        <Route path="admin/attendance" element={<AttendancePage />} />
        <Route path="admin/hardware"   element={<AdminHardwarePage />} />
      </Route>

      {/* ── 404 ── */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
