import { useState, useEffect } from 'react'
import { Building2, Lock, Mail, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function Settings() {
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [savingBusiness, setSavingBusiness] = useState(false)
  const [savingEmail, setSavingEmail] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [businessForm, setBusinessForm] = useState({ address: '', phone: '', default_low_stock_threshold: 5 })
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (!businessId) return
    supabase
      .from('businesses')
      .select('address, phone, default_low_stock_threshold')
      .eq('id', businessId)
      .single()
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setBusinessForm({
          address: data.address ?? '',
          phone: data.phone ?? '',
          default_low_stock_threshold: data.default_low_stock_threshold ?? 5,
        })
        setLoading(false)
      })
  }, [businessId])

  const handleSaveBusiness = async (e) => {
    e.preventDefault()
    setSavingBusiness(true)
    const { error } = await supabase
      .from('businesses')
      .update({
        address: businessForm.address,
        phone: businessForm.phone,
        default_low_stock_threshold: parseInt(businessForm.default_low_stock_threshold, 10),
      })
      .eq('id', businessId)
    setSavingBusiness(false)
    if (error) {
      console.error(error)
      alert('Could not save business settings. Check the console for details.')
      return
    }
    alert('Business settings saved.')
  }

  const handleUpdateEmail = async (e) => {
    e.preventDefault()
    if (!newEmail) return
    setSavingEmail(true)
    const { error } = await supabase.auth.updateUser({ email: newEmail })
    setSavingEmail(false)
    if (error) {
      console.error(error)
      alert(error.message || 'Could not update email.')
      return
    }
    alert('Check both your old and new email inboxes to confirm this change.')
    setNewEmail('')
  }

  const handleUpdatePassword = async (e) => {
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
  }

  const handleDeleteAccount = () => {
    alert(
      'Account deletion requires an admin-level operation that the app can\'t safely perform from the browser yet. For now, reach out directly and it can be removed manually. (We can wire up a proper self-serve delete flow later using a Supabase Edge Function.)'
    )
  }

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <p className="text-gray-500">Loading settings…</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-gray-900 font-medium text-xl">Settings</h2>
        <p className="text-gray-600 text-sm">Manage your business and account</p>
      </div>

      <form onSubmit={handleSaveBusiness} className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="w-5 h-5 text-[#4A7A7F]" />
          <h3 className="text-gray-900 font-medium">Business Settings</h3>
        </div>

        <div>
          <label className="block text-gray-700 mb-2 text-sm">Address</label>
          <input
            type="text"
            value={businessForm.address}
            onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
            placeholder="e.g., 12 Market Road, Port Harcourt"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2 text-sm">Business Phone</label>
          <input
            type="tel"
            value={businessForm.phone}
            onChange={(e) => setBusinessForm({ ...businessForm, phone: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2 text-sm">Default Low Stock Threshold</label>
          <input
            type="number"
            min="0"
            value={businessForm.default_low_stock_threshold}
            onChange={(e) => setBusinessForm({ ...businessForm, default_low_stock_threshold: e.target.value })}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
          />
          <p className="text-gray-500 text-xs mt-1">Used as the suggested default when adding new products</p>
        </div>

        <button type="submit" disabled={savingBusiness} className="w-full bg-[#0D4750] text-white py-2.5 rounded-lg hover:bg-[#0A3A42] disabled:opacity-50">
          {savingBusiness ? 'Saving…' : 'Save Business Settings'}
        </button>
      </form>

      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-6">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#4A7A7F]" />
          <h3 className="text-gray-900 font-medium">Account & Security</h3>
        </div>

        <form onSubmit={handleUpdateEmail} className="space-y-3">
          <label className="flex items-center gap-2 text-gray-700 text-sm">
            <Mail className="w-4 h-4" /> Update Login Email
          </label>
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="new-email@example.com"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
          />
          <button type="submit" disabled={savingEmail} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm">
            {savingEmail ? 'Sending…' : 'Update Email'}
          </button>
        </form>

        <form onSubmit={handleUpdatePassword} className="space-y-3 pt-4 border-t border-gray-100">
          <label className="text-gray-700 text-sm">Change Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
          />
          <button type="submit" disabled={savingPassword} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm">
            {savingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm"
          >
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings
