import { useState, useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Bell,
  LogOut,
  UserCircle,
  ChevronDown,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/inventory', label: 'Inventory', icon: Package },
  { path: '/sales', label: 'Sales', icon: ShoppingCart },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/reminders', label: 'Reminders', icon: Bell },
]

function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [userName, setUserName] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('users').select('name').eq('id', user.id).single()
      if (data) setUserName(data.name)
    })
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/', { replace: true })
  }

  const isActive = (path) => location.pathname === path
  const initials = userName ? userName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() : '?'

  const goToProfile = () => {
    setShowMenu(false)
    navigate('/profile')
  }

  return (
    <div className="min-h-screen bg-[#F7F8F9]">
      {/* Header - same on mobile and desktop, avatar menu top right */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20 md:ml-64">
        <div className="px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="md:hidden">
            <h1 className="text-[#0D4750] font-semibold text-lg leading-tight">InvenTrack</h1>
            <p className="text-gray-400 text-xs">Sales & Inventory Management</p>
          </div>
          <div className="hidden md:block" />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-gray-50 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#0D4750] text-white flex items-center justify-center text-sm font-medium shrink-0">
                {initials}
              </div>
              <span className="hidden sm:inline text-sm text-gray-700 max-w-[120px] truncate">{userName || 'Account'}</span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showMenu ? 'rotate-180' : ''}`} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-gray-100 shadow-lg py-2 z-30">
                <button
                  type="button"
                  onClick={goToProfile}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 hover:bg-gray-50 text-sm"
                >
                  <UserCircle className="w-[18px] h-[18px]" />
                  Profile & Settings
                </button>
                <div className="my-1 border-t border-gray-50" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 text-sm"
                >
                  <LogOut className="w-[18px] h-[18px]" />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="pb-20 md:pb-8 md:ml-64">
        <Outlet />
      </main>

      {/* Mobile bottom nav - core 5 pages only */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 md:hidden">
        <div className="grid grid-cols-5 gap-1 px-1 py-2">
          {navItems.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg transition-colors ${
                isActive(path) ? 'bg-[#E8F2F4] text-[#0D4750]' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Desktop sidebar - navigation only, profile lives in header now */}
      <nav className="hidden md:flex md:flex-col fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-8 px-1">
          <div className="w-9 h-9 rounded-xl bg-[#0D4750] flex items-center justify-center text-white font-semibold text-sm shrink-0">
            IT
          </div>
          <div className="min-w-0">
            <p className="text-gray-900 font-semibold leading-tight">InvenTrack</p>
            <p className="text-gray-400 text-xs truncate">Sales & Inventory</p>
          </div>
        </div>

        <p className="text-gray-400 text-xs font-medium tracking-wide px-3 mb-2">MAIN MENU</p>
        <div className="space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm ${
                isActive(path) ? 'bg-[#0D4750] text-white font-medium' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default AppLayout