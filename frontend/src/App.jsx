import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginWelcome from './pages/LoginWelcome'
import LoginOptions from './pages/LoginOptions'
import LoginEmail from './pages/LoginEmail'
import SignupOptions from './pages/SignupOptions'
import SignupEmail from './pages/SignupEmail'
import AuthCallback from './pages/AuthCallback'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyEmail from './pages/VerifyEmail'
import ProfilePage from './pages/ProfilePage'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route path="/" element={<LoginWelcome />} />
        <Route path="/login" element={<LoginOptions />} />
        <Route path="/login/email" element={<LoginEmail />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/signup" element={<SignupOptions />} />
        <Route path="/signup/email" element={<SignupEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* App routes (to be implemented) */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/meals" element={<PlaceholderPage title="Meals" />} />
        <Route path="/foods" element={<PlaceholderPage title="Foods" />} />
        <Route path="/inventory" element={<PlaceholderPage title="Inventory" />} />
        <Route path="/goals" element={<PlaceholderPage title="Goals" />} />
        <Route path="/shared" element={<PlaceholderPage title="Shared Meals" />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen bg-sage-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-sage-900 mb-2">{title}</h1>
        <p className="text-sage-600">Coming soon...</p>
      </div>
    </div>
  )
}

export default App
