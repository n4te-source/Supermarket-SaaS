import { useState, useEffect } from 'react'
import { User, Building2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function Profile() {
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState(null)

  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '', role: '' })
  const [businessForm, setBusinessForm] = useState({ name: '' })

  useEffect(() => {
    if (!businessId) return

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setUserId(user.id)

      const [userRes, businessRes] = await Promise.all([
        supabase.from('users').select('name, email, phone, role').eq('id', user.id).single(),
        supabase.from('businesses').select('name').eq('id', businessId).single(),
      ])

      if (userRes.error) console.error(userRes.error)
      else setUserForm(userRes.data)

      if (businessRes.error) console.error(businessRes.error)
      else setBusinessForm(businessRes.data)

      setLoading(false)
    })
  }, [businessId])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)

    const [userUpdate, businessUpdate] = await Promise.all([
      supabase.from('users').update({ name: userForm.name, phone: userForm.phone }).eq('id', userId),
      supabase.from('businesses').update({ name: businessForm.name }).eq('id', businessId),
    ])

    setSaving(false)

    if (userUpdate.error || businessUpdate.error) {
      console.error(userUpdate.error || businessUpdate.error)
      alert('Could not save changes. Check the console for details.')
      return
    }

    alert('Profile updated.')
  }

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <p className="text-gray-500">Loading profile…</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-gray-900 font-medium text-xl">Profile</h2>
        <p className="text-gray-600 text-sm">Your account and business details</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-[#4A7A7F]" />
            <h3 className="text-gray-900 font-medium">Your Info</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2 text-sm">Full Name</label>
              <input
                type="text"
                required
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm">Email</label>
              <input
                type="email"
                disabled
                value={userForm.email}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
              <p className="text-gray-500 text-xs mt-1">Change your email in Settings → Account & Security</p>
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm">Phone</label>
              <input
                type="tel"
                value={userForm.phone ?? ''}
                onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                placeholder="e.g., 080..."
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 text-sm">Role</label>
              <input
                type="text"
                disabled
                value={userForm.role}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 capitalize"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-[#4A7A7F]" />
            <h3 className="text-gray-900 font-medium">Business Info</h3>
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm">Business Name</label>
            <input
              type="text"
              required
              value={businessForm.name}
              onChange={(e) => setBusinessForm({ ...businessForm, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#0D4750] text-white py-3 rounded-lg hover:bg-[#0A3A42] disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

export default Profile
