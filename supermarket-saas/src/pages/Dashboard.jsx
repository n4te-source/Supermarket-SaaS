import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown, Package, ShoppingCart, AlertTriangle, Plus, Bell } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function timeAgo(dateStr) {
  const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

function Dashboard() {
  const navigate = useNavigate()
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [totalSalesToday, setTotalSalesToday] = useState(0)
  const [totalInventoryValue, setTotalInventoryValue] = useState(0)
  const [lowStockItems, setLowStockItems] = useState([])
  const [recentSales, setRecentSales] = useState([])
  const [upcomingReminders, setUpcomingReminders] = useState([])

  useEffect(() => {
    if (!businessId) return

    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    // Total sales today (paid orders only)
    supabase
      .from('orders')
      .select('total')
      .eq('business_id', businessId)
      .eq('status', 'paid')
      .gte('created_at', startOfToday.toISOString())
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setTotalSalesToday(data.reduce((sum, o) => sum + Number(o.total), 0))
      })

    // Products -> inventory value + low stock
    supabase
      .from('products')
      .select('id, name, price, stock_quantity, low_stock_threshold')
      .eq('business_id', businessId)
      .then(({ data, error }) => {
        if (error) return console.error(error)
        const value = data.reduce((sum, p) => sum + Number(p.price) * p.stock_quantity, 0)
        setTotalInventoryValue(value)
        setLowStockItems(data.filter((p) => p.stock_quantity <= p.low_stock_threshold).slice(0, 5))
      })

    // Recent sales (order_items joined to their order + product)
    supabase
      .from('order_items')
      .select('id, quantity, subtotal, products(name), orders!inner(id, business_id, created_at)')
      .eq('orders.business_id', businessId)
      .order('created_at', { referencedTable: 'orders', ascending: false })
      .limit(4)
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setRecentSales(
          data.map((item) => ({
            id: item.id,
            product: item.products?.name ?? 'Unknown product',
            quantity: item.quantity,
            amount: Number(item.subtotal),
            time: timeAgo(item.orders.created_at),
          }))
        )
      })

    // Upcoming, incomplete reminders
    supabase
      .from('reminders')
      .select('id, title, scheduled_at')
      .eq('business_id', businessId)
      .eq('completed', false)
      .gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true })
      .limit(3)
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setUpcomingReminders(
          data.map((r) => ({
            id: r.id,
            title: r.title,
            date: new Date(r.scheduled_at).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' }),
            time: new Date(r.scheduled_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          }))
        )
        setLoading(false)
      })
  }, [businessId])

  const stats = [
    {
      label: 'Total Sales (Today)',
      value: `₦${totalSalesToday.toLocaleString()}`,
      icon: ShoppingCart,
      isPositive: true,
    },
    {
      label: 'Total Inventory Value',
      value: `₦${totalInventoryValue.toLocaleString()}`,
      icon: Package,
      isPositive: true,
    },
    {
      label: 'Low Stock Items',
      value: String(lowStockItems.length),
      change: 'Need restock',
      isWarning: lowStockItems.length > 0,
      icon: AlertTriangle,
    },
  ]

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading dashboard…</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/sales')}
          className="bg-[#0D4750] text-white p-4 rounded-lg flex items-center justify-center gap-2 hover:bg-[#0A3A42] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Record Sale</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/inventory')}
          className="bg-[#4A7A7F] text-white p-4 rounded-lg flex items-center justify-center gap-2 hover:bg-[#3A6A6F] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white p-5 rounded-lg border border-gray-200">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${
                  stat.isWarning ? 'bg-amber-50' : stat.isPositive ? 'bg-[#E8F2F4]' : 'bg-[#B8CCD4]'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    stat.isWarning ? 'text-amber-600' : stat.isPositive ? 'text-[#0D4750]' : 'text-[#4A7A7F]'
                  }`} />
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-gray-900 font-medium">{stat.value}</p>
              {stat.isWarning && (
                <p className="text-amber-600 text-sm mt-1">{stat.change}</p>
              )}
            </div>
          )
        })}
      </div>

      <div className="bg-gradient-to-br from-[#E8F2F4] to-[#D5E4EA] rounded-lg border border-[#B8CCD4] p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#4A7A7F]" />
            <h3 className="text-gray-900 font-medium">Upcoming Reminders</h3>
          </div>
          <button type="button" onClick={() => navigate('/reminders')} className="text-[#0D4750] text-sm hover:text-[#0A3A42]">
            View All
          </button>
        </div>
        <div className="space-y-2">
          {upcomingReminders.length === 0 ? (
            <p className="text-gray-600 text-sm">No upcoming reminders</p>
          ) : (
            upcomingReminders.map((reminder) => (
              <div key={reminder.id} className="bg-white p-3 rounded-lg border border-gray-200">
                <p className="text-gray-900 text-sm mb-1">{reminder.title}</p>
                <p className="text-gray-600 text-xs">{reminder.date} at {reminder.time}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-gray-900 font-medium">Recent Sales</h3>
            <button type="button" onClick={() => navigate('/sales')} className="text-[#0D4750] text-sm hover:text-[#0A3A42]">
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentSales.length === 0 ? (
              <p className="p-4 text-gray-600 text-sm">No sales recorded yet</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between mb-1">
                    <p className="text-gray-900">{sale.product}</p>
                    <p className="text-[#0D4750]">₦{sale.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <p className="text-gray-600">Qty: {sale.quantity}</p>
                    <p className="text-gray-500">{sale.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="text-gray-900 font-medium">Low Stock Alert</h3>
            </div>
            <button type="button" onClick={() => navigate('/inventory')} className="text-[#0D4750] text-sm hover:text-[#0A3A42]">
              Manage
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {lowStockItems.length === 0 ? (
              <p className="p-4 text-gray-600 text-sm">All stock levels look good</p>
            ) : (
              lowStockItems.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-gray-900">{item.name}</p>
                    <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs">Low Stock</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-amber-500 h-full"
                        style={{ width: `${Math.min((item.stock_quantity / item.low_stock_threshold) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600">{item.stock_quantity}/{item.low_stock_threshold}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
