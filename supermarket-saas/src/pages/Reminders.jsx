import { useState } from 'react'
import { Plus, Calendar, Clock, Bell, X, Trash2 } from 'lucide-react'

function Reminders() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [reminders, setReminders] = useState([
    { id: 1, title: 'Meet Rice Supplier - Alaba Market', type: 'supplier', date: '2025-12-08', time: '10:00', notes: 'Negotiate bulk price for 50kg bags', completed: false },
    { id: 2, title: 'Restock Tomato Paste', type: 'restock', date: '2025-12-09', time: '14:00', notes: 'Low stock - only 8 units remaining', completed: false },
    { id: 3, title: 'Weekly Market Run - Ile Epo', type: 'market', date: '2025-12-10', time: '07:00', notes: 'Buy vegetables, tomatoes, and fresh items', completed: false },
    { id: 4, title: 'Call Oil Distributor', type: 'supplier', date: '2025-12-11', time: '15:30', notes: 'Check new prices and delivery schedule', completed: false },
  ])

  const [formData, setFormData] = useState({
    title: '',
    type: 'supplier',
    date: '',
    time: '',
    notes: '',
  })

  const handleAddReminder = (e) => {
    e.preventDefault()
    const newReminder = {
      id: reminders.length + 1,
      ...formData,
      completed: false,
    }
    setReminders([...reminders, newReminder])
    setShowAddModal(false)
    setFormData({ title: '', type: 'supplier', date: '', time: '', notes: '' })
  }

  const toggleComplete = (id) => {
    setReminders(reminders.map((reminder) =>
      reminder.id === id ? { ...reminder, completed: !reminder.completed } : reminder
    ))
  }

  const deleteReminder = (id) => {
    setReminders(reminders.filter((reminder) => reminder.id !== id))
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'supplier': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'market': return 'bg-[#E8F2F4] text-[#0D4750] border-[#B8CCD4]'
      case 'restock': return 'bg-amber-50 text-amber-700 border-amber-200'
      default: return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const getTypeLabel = (type) => {
    switch (type) {
      case 'supplier': return 'Supplier Meeting'
      case 'market': return 'Market Trip'
      case 'restock': return 'Restock Alert'
      default: return type
    }
  }

  const upcomingReminders = reminders
    .filter((r) => !r.completed)
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())

  const completedReminders = reminders.filter((r) => r.completed)

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
    return date.toLocaleDateString('en-NG', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  return (
    <div className="p-4 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 font-medium text-xl">Reminders</h2>
          <p className="text-gray-600 text-sm">{upcomingReminders.length} upcoming reminders</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="bg-[#0D4750] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#0A3A42] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Reminder</span>
        </button>
      </div>

      {upcomingReminders.length > 0 && (
        <div>
          <h3 className="text-gray-900 font-medium mb-3">Upcoming</h3>
          <div className="space-y-3">
            {upcomingReminders.map((reminder) => (
              <div key={reminder.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleComplete(reminder.id)}
                    className="mt-1 w-5 h-5 rounded border-2 border-gray-300 hover:border-[#4A7A7F] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-gray-900">{reminder.title}</h4>
                      <button type="button" onClick={() => deleteReminder(reminder.id)} className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded text-xs border ${getTypeColor(reminder.type)}`}>
                        {getTypeLabel(reminder.type)}
                      </span>
                      <div className="flex items-center gap-1 text-gray-600 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(reminder.date)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600 text-sm">
                        <Clock className="w-4 h-4" />
                        <span>{reminder.time}</span>
                      </div>
                    </div>
                    {reminder.notes && <p className="text-gray-600 text-sm">{reminder.notes}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedReminders.length > 0 && (
        <div>
          <h3 className="text-gray-900 font-medium mb-3">Completed</h3>
          <div className="space-y-3">
            {completedReminders.map((reminder) => (
              <div key={reminder.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4 opacity-75">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleComplete(reminder.id)}
                    className="mt-1 w-5 h-5 rounded border-2 border-[#0D4750] bg-[#0D4750] shrink-0 flex items-center justify-center"
                  >
                    <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-gray-600 line-through">{reminder.title}</h4>
                      <button type="button" onClick={() => deleteReminder(reminder.id)} className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs border ${getTypeColor(reminder.type)}`}>
                        {getTypeLabel(reminder.type)}
                      </span>
                      <div className="flex items-center gap-1 text-gray-500 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(reminder.date)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcomingReminders.length === 0 && completedReminders.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">No reminders yet</p>
          <p className="text-gray-500 text-sm">Add reminders for supplier meetings or market trips</p>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-gray-900 font-medium">Add Reminder</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReminder} className="p-4 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Title</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="e.g., Meet Rice Supplier" />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Type</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]">
                  <option value="supplier">Supplier Meeting</option>
                  <option value="market">Market Trip</option>
                  <option value="restock">Restock Alert</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Date</label>
                  <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Time</label>
                  <input type="time" required value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Notes (Optional)</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" rows={3} placeholder="Add notes about this reminder..." />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42]">
                  Add Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reminders
