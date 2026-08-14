import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Lock,
  Download,
  HelpCircle,
  Trash2,
  LogOut,
  ChevronRight,
  MapPin,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function downloadCSV(filename, rows) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
    ),
  ]
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function ProfileSettings() {
  const navigate = useNavigate()
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState(null)
  const [userInfo, setUserInfo] = useState({ name: '', email: '', phone: '', role: '' })
  const [businessInfo, setBusinessInfo] = useState({ name: '', address: '', phone: '' })
  const [stats, setStats] = useState({ todaySales: 0, totalProducts: 0, totalSales: 0 })

  const [showEditModal, setShowEditModal] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)

  const [editForm, setEditForm] = useState({ name: '', phone: '', businessName: '', address: '', businessPhone: '' })
  const [savingEdit, setSavingEdit] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [exporting, setExporting] = useState(false)

  const loadData = () => {
    if (!businessId) return

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setUserId(user.id)

      const startOfToday = new Date()
      startOfToday.setHours(0, 0, 0, 0)

      const [userRes, businessRes, todayRes, productsCountRes, salesCountRes] = await Promise.all([
        supabase.from('users').select('name, email, phone, role').eq('id', user.id).single(),
        supabase.from('businesses').select('name, address, phone').eq('id', businessId).single(),
        supabase.from('orders').select('total').eq('business_id', businessId).eq('status', 'paid').gte('created_at', startOfToday.toISOString()),
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('business_id', businessId).eq('status', 'paid'),
      ])

      if (userRes.error) console.error(userRes.error)
      else setUserInfo(userRes.data)

      if (businessRes.error) console.error(businessRes.error)
      else setBusinessInfo(businessRes.data)

      if (todayRes.error) console.error(todayRes.error)
      else setStats((s) => ({ ...s, todaySales: todayRes.data.reduce((sum, o) => sum + Number(o.total), 0) }))

      setStats((s) => ({
        ...s,
        totalProducts: productsCountRes.count ?? 0,
        totalSales: salesCountRes.count ?? 0,
      }))

      setLoading(false)
    })
  }

  useEffect(loadData, [businessId])

  const openEditModal = () => {
    setEditForm({
      name: userInfo.name,
      phone: userInfo.phone ?? '',
      businessName: businessInfo.name,
      address: businessInfo.address ?? '',
      businessPhone: businessInfo.phone ?? '',
    })
    setShowEditModal(true)
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    setSavingEdit(true)

    const [userUpdate, businessUpdate] = await Promise.all([
      supabase.from('users').update({ name: editForm.name, phone: editForm.phone }).eq('id', userId),
      supabase.from('businesses').update({ name: editForm.businessName, address: editForm.address, phone: editForm.businessPhone }).eq('id', businessId),
    ])

    setSavingEdit(false)

    if (userUpdate.error || businessUpdate.error) {
      console.error(userUpdate.error || businessUpdate.error)
      alert('Could not save changes. Check the console for details.')
      return
    }

    setShowEditModal(false)
    loadData()
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match.')
      return
    }
    setSavingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setSavingPassword(false)
    if (error) {
      console.error(error)
      alert(error.message || 'Could not update password.')
      return
    }
    alert('Password updated.')
    setNewPassword('')
    setConfirmPassword('')
    setShowPasswordModal(false)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const [productsRes, ordersRes] = await Promise.all([
        supabase
          .from('products')
          .select('name, price, cost_price, stock_quantity, low_stock_threshold, categories(name)')
          .eq('business_id', businessId),
        supabase
          .from('orders')
          .select('order_number, total, status, created_at')
          .eq('business_id', businessId)
          .order('created_at', { ascending: false }),
      ])

      if (productsRes.error) throw productsRes.error
      if (ordersRes.error) throw ordersRes.error

      downloadCSV(
        'inventory_export.csv',
        productsRes.data.map((p) => ({
          name: p.name,
          category: p.categories?.name ?? '',
          price: p.price,
          cost_price: p.cost_price,
          stock_quantity: p.stock_quantity,
          low_stock_threshold: p.low_stock_threshold,
        }))
      )

      downloadCSV(
        'sales_export.csv',
        ordersRes.data.map((o) => ({
          order_number: o.order_number,
          total: o.total,
          status: o.status,
          date: new Date(o.created_at).toLocaleString(),
        }))
      )
    } catch (err) {
      console.error(err)
      alert('Could not export data. Check the console for details.')
    } finally {
      setExporting(false)
    }
  }

  const handleDeleteAccount = () => {
    alert(
      "Account deletion requires an admin-level operation that the app can't safely perform from the browser yet. Reach out directly for now and it can be removed manually — a proper self-serve delete flow needs a Supabase Edge Function, which we can build later."
    )
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/', { replace: true })
  }

  const initials = userInfo.name
    ? userInfo.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <p className="text-gray-500">Loading profile…</p>
      </div>
    )
  }

  const menuItems = [
    { icon: User, label: 'Edit Profile', sub: 'Update your name, business info', onClick: openEditModal },
    { icon: Lock, label: 'Change Password', sub: 'Update your login password', onClick: () => setShowPasswordModal(true) },
    { icon: Download, label: 'Export Data', sub: 'Download sales & inventory as CSV', onClick: handleExport, loading: exporting },
    { icon: HelpCircle, label: 'Help & Support', sub: 'FAQs, contact support', onClick: () => setShowHelpModal(true) },
  ]

  return (
    <div className="p-4 space-y-4 max-w-2xl mx-auto">
      <div className="bg-gradient-to-br from-[#0D4750] to-[#1a5f68] rounded-lg p-5 text-white">
        <div className="flex items-center gap-4 pb-4 mb-4 border-b border-white/20">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-lg font-medium shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-medium">{userInfo.name}</p>
            <p className="text-white/80 text-sm">{businessInfo.name}</p>
            <p className="text-white/70 text-sm truncate">{userInfo.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="font-medium">₦{stats.todaySales >= 1000 ? `${(stats.todaySales / 1000).toFixed(1)}k` : stats.todaySales}</p>
            <p className="text-white/70 text-xs">Today</p>
          </div>
          <div>
            <p className="font-medium">{stats.totalProducts}</p>
            <p className="text-white/70 text-xs">Products</p>
          </div>
          <div>
            <p className="font-medium">{stats.totalSales}</p>
            <p className="text-white/70 text-xs">Sales</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-start gap-3">
        <MapPin className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-gray-900 text-sm">Location</p>
          <p className="text-gray-500 text-sm">
            {businessInfo.address ? businessInfo.address : 'Not set — tap Edit Profile to add'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
        {menuItems.map(({ icon: Icon, label, sub, onClick, loading: itemLoading }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            disabled={itemLoading}
            className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 text-left disabled:opacity-60"
          >
            <div className="bg-[#E8F2F4] p-2 rounded-lg shrink-0">
              <Icon className="w-5 h-5 text-[#0D4750]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-900">{itemLoading ? 'Exporting…' : label}</p>
              <p className="text-gray-500 text-sm">{sub}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300 shrink-0" />
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
        <button type="button" onClick={handleDeleteAccount} className="w-full flex items-center gap-3 p-4 hover:bg-red-50 text-left">
          <div className="bg-red-50 p-2 rounded-lg shrink-0">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-red-600">Delete Account</p>
            <p className="text-gray-500 text-sm">Permanently remove all data</p>
          </div>
        </button>
        <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 p-4 hover:bg-red-50 text-left">
          <div className="bg-red-50 p-2 rounded-lg shrink-0">
            <LogOut className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-red-600">Logout</p>
            <p className="text-gray-500 text-sm">Sign out of your account</p>
          </div>
        </button>
      </div>

      <p className="text-center text-gray-400 text-xs pb-4">InvenTrack v1.0 · Made for Nigerian SMEs</p>

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-gray-900 font-medium">Edit Profile</h3>
              <button type="button" onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-4 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Full Name</label>
                <input type="text" required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Phone</label>
                <input type="tel" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-gray-700 mb-2 text-sm">Business Name</label>
                <input type="text" required value={editForm.businessName} onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Location / Address</label>
                <input type="text" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} placeholder="e.g., 12 Market Road, Port Harcourt" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Business Phone</label>
                <input type="tel" value={editForm.businessPhone} onChange={(e) => setEditForm({ ...editForm, businessPhone: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={savingEdit} className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42] disabled:opacity-50">
                  {savingEdit ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-gray-900 font-medium">Change Password</h3>
              <button type="button" onClick={() => setShowPasswordModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-4 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">New Password</label>
                <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Confirm New Password</label>
                <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPasswordModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={savingPassword} className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42] disabled:opacity-50">
                  {savingPassword ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showHelpModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-gray-900 font-medium">Help & Support</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-sm">
              <div>
                <p className="text-gray-900 mb-1">How do I record a sale?</p>
                <p className="text-gray-600">Go to Sales → Record Sale, add products to the cart, choose a payment method, and complete the sale.</p>
              </div>
              <div>
                <p className="text-gray-900 mb-1">How do I get notified about low stock?</p>
                <p className="text-gray-600">Check the Dashboard's Low Stock Alert card, or the Inventory page — items below their minimum stock are flagged automatically.</p>
              </div>
              <div>
                <p className="text-gray-900 mb-1">Need more help?</p>
                <p className="text-gray-600">Reach out directly and we'll sort it out.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileSettings
