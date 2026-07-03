import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, Lock, Mail, User, Phone, Store } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [signupData, setSignupData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [signupSuccess, setSignupSuccess] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/dashboard', { replace: true })
      } else {
        setCheckingSession(false)
      }
    })
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: loginData.email,
      password: loginData.password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError(null)

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match!')
      return
    }

    setLoading(true)

    const { error: signUpError } = await supabase.auth.signUp({
      email: signupData.email,
      password: signupData.password,
      options: {
        data: {
          business_name: signupData.businessName,
          owner_name: signupData.ownerName,
          phone: signupData.phone,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
    } else {
      setLoading(false)
      setSignupSuccess(true)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E8F2F4] via-white to-[#D5E4EA] flex items-center justify-center">
        <p className="text-gray-600">Checking session…</p>
      </div>
    )
  }

  if (signupSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E8F2F4] via-white to-[#D5E4EA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100 text-center">
          <div className="bg-[#0D4750]/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-[#0D4750]" />
          </div>
          <h2 className="text-gray-900 font-medium mb-2">Check your email</h2>
          <p className="text-gray-600 text-sm mb-6">
            We sent a confirmation link to <span className="text-gray-900">{signupData.email}</span>.
            Click it to activate your account, then come back and log in.
          </p>
          <button
            type="button"
            onClick={() => { setSignupSuccess(false); setIsLogin(true) }}
            className="w-full bg-[#0D4750] text-white py-3 rounded-lg hover:bg-[#0A3A42] transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8F2F4] via-white to-[#D5E4EA] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:block">
          <div className="bg-gradient-to-br from-[#0D4750] to-[#4A7A7F] rounded-2xl p-12 text-white">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white/20 p-3 rounded-xl">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-white text-2xl font-medium">InvenTrack</h1>
                <p className="text-[#B8CCD4] text-sm">Sales & Inventory Management</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-white text-xl font-medium mb-2">Manage Your Business Better</h2>
                <p className="text-[#B8CCD4]">
                  Built specifically for Nigerian SMEs to track sales, manage inventory, and grow
                  their business efficiently.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { title: 'Track Sales in Real-Time', desc: 'Record every transaction and monitor daily revenue' },
                  { title: 'Smart Inventory Management', desc: 'Get alerts for low stock and never run out' },
                  { title: 'Supplier Reminders', desc: 'Never miss market days or supplier meetings' },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="bg-white/20 p-2 rounded-lg mt-1">
                      <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white">{item.title}</p>
                      <p className="text-[#B8CCD4] text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-white/20">
                <p className="text-[#B8CCD4] text-sm">
                  Join hundreds of Nigerian businesses already using InvenTrack
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full">
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-[#0D4750] text-white px-4 py-2 rounded-xl mb-2">
              <Package className="w-6 h-6" />
              <span>InvenTrack</span>
            </div>
            <p className="text-gray-600 text-sm">Sales & Inventory Management</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(null) }}
                className={`flex-1 py-2 px-4 rounded-md transition-all ${
                  isLogin ? 'bg-white text-[#0D4750] shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(null) }}
                className={`flex-1 py-2 px-4 rounded-md transition-all ${
                  !isLogin ? 'bg-white text-[#0D4750] shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg" role="alert">
                {error}
              </div>
            )}

            {isLogin ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <h2 className="text-gray-900 font-medium mb-1">Welcome Back!</h2>
                  <p className="text-gray-600 text-sm">Login to manage your business</p>
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                      placeholder="you@example.com"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      required
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                      placeholder="Enter your password"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 text-[#0D4750] rounded" />
                    <span>Remember me</span>
                  </label>
                  <button type="button" className="text-[#0D4750] hover:text-[#0A3A42]">
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0D4750] text-white py-3 rounded-lg hover:bg-[#0A3A42] transition-colors disabled:opacity-65"
                >
                  {loading ? 'Signing in…' : 'Login to Dashboard'}
                </button>

                <p className="text-center text-gray-600 text-sm">
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => setIsLogin(false)} className="text-[#0D4750] hover:text-[#0A3A42]">
                    Sign up now
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-5">
                <div>
                  <h2 className="text-gray-900 font-medium mb-1">Create Account</h2>
                  <p className="text-gray-600 text-sm">Start managing your business today</p>
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Business Name</label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={signupData.businessName}
                      onChange={(e) => setSignupData({ ...signupData, businessName: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                      placeholder="Your Shop/Business Name"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={signupData.ownerName}
                      onChange={(e) => setSignupData({ ...signupData, ownerName: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                      placeholder="Full Name"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={signupData.email}
                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                        placeholder="you@example.com"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        required
                        value={signupData.phone}
                        onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                        placeholder="080XXXXXXXX"
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        required
                        value={signupData.password}
                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                        placeholder="Min. 6 characters"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        required
                        value={signupData.confirmPassword}
                        onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                        placeholder="Re-enter password"
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="flex items-start gap-2 text-gray-700 cursor-pointer text-sm">
                    <input type="checkbox" required className="w-4 h-4 mt-1 text-[#0D4750] rounded" />
                    <span>I agree to the Terms of Service and Privacy Policy</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0D4750] text-white py-3 rounded-lg hover:bg-[#0A3A42] transition-colors disabled:opacity-65"
                >
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>

                <p className="text-center text-gray-600 text-sm">
                  Already have an account?{' '}
                  <button type="button" onClick={() => setIsLogin(true)} className="text-[#0D4750] hover:text-[#0A3A42]">
                    Login here
                  </button>
                </p>
              </form>
            )}
          </div>
          
        </div>
      </div>
    </div>
  )
}

export default Login
