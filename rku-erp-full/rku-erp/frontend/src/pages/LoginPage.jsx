import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import api from '../api'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { username, password })
      login(res.data.user, res.data.token)
      if (res.data.user.role === 'admin') navigate('/admin')
      else navigate('/student')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{
      background: 'linear-gradient(135deg, #C62828 0%, #C62828 40%, #991B1B 100%)'
    }}>
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <img src="/rku_logo.png" alt="RK University" className="h-20 object-contain" />
          <p className="text-gray-500 text-sm font-medium"></p>
        </div>

        <h2 className="text-xl font-semibold text-gray-700 mb-6">Sign In to your account</h2>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username / Enrollment No.</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
              placeholder="Enter username"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
              placeholder="Enter password"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-2.5 rounded-lg font-semibold text-sm transition"
            style={{ background: 'linear-gradient(90deg, #C62828, #991B1B)' }}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

          <div className="mt-4 text-center">
            <Link to="/forgot-password" className="text-sm text-red-700 hover:text-red-900 hover:underline">
              Forgot Password?
            </Link>
          </div>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-xs text-gray-600">
          <p className="font-semibold mb-1">Demo Credentials:</p>
          <p>Student: <strong>student1</strong> / <strong>student123</strong></p>
          <p>Admin: <strong>admin</strong> / <strong>admin123</strong></p>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          2026 © Copyright | All Right Reserved
        </p>
      </div>
    </div>
  )
}
