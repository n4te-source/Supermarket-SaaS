import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Package, ShoppingCart, AlertTriangle, Plus, Bell, Download } from 'lucide-react'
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

function downloadCSV(filename, rows) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const csvLines = [headers.join(','), ...rows.map((row) => headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(','))]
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

function Dashboard() {
  const navigate = useNavigate()
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
  const [totalSalesToday, setTotalSalesToday] = useState(0)
  const [totalInventoryValue, setTotalInventoryValue] = useState(0)
  const [lowStockItems, setLowStockItems] = useState([])
  const [recentSales, setRecentSales] = useState([])
  const [upcomingReminders, setUpcomingReminders] = useState([])
  const [dailySales, setDailySales] = useState([])
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (!businessId) return

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('users').select('name').eq('id', user.id).single()
      if (data) setUserName(data.name)
    })

    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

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
    console.log(recentSales)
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
      })

    supabase
      .rpc('get_daily_sales', { p_business_id: businessId })
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setDailySales(data.map((d) => ({ day: d.day, sales: Number(d.sales) })))
        setLoading(false)
      })
  }, [businessId])

  const handleExport = async () => {
    setExporting(true)
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('order_number, total, status, created_at')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
      if (error) throw error
      downloadCSV('sales_export.csv', data.map((o) => ({
        order_number: o.order_number,
        total: o.total,
        status: o.status,
        date: new Date(o.created_at).toLocaleString(),
      })))
    } catch (err) {
      console.error(err)
      alert('Could not export data.')
    } finally {
      setExporting(false)
    }
  }

  const stats = [
    { label: 'Total Sales (Today)', value: `\u20a6${totalSalesToday.toLocaleString()}`, icon: ShoppingCart, iconBg: 'bg-[#E8F2F4]', iconColor: 'text-[#0D4750]' },
    { label: 'Total Inventory Value', value: `\u20a6${totalInventoryValue.toLocaleString()}`, icon: Package, iconBg: 'bg-[#EFEAFB]', iconColor: 'text-[#6D4FC2]' },
    { label: 'Low Stock Items', value: String(lowStockItems.length), icon: AlertTriangle, iconBg: 'bg-amber-50', iconColor: 'text-amber-600', isWarning: lowStockItems.length > 0 },
  ]

  if (!businessId || loading) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading dashboard…</p>
      </div>
    )
  }

  const today = new Date()

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-gray-900 font-semibold text-2xl">Welcome back{userName ? `, ${userName.split(' ')[0]}` : ''}</h2>
          <p className="text-gray-500 text-sm mt-1">Here's what's happening with your business today.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-600">
            {today.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm hover:bg-gray-800 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Exporting…' : 'Export'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:hidden">
        <button type="button" onClick={() => navigate('/sales')} className="bg-[#0D4750] text-white p-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#0A3A42] transition-colors">
          <Plus className="w-5 h-5" />
          <span>Record Sale</span>
        </button>
        <button type="button" onClick={() => navigate('/inventory')} className="bg-[#4A7A7F] text-white p-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#3A6A6F] transition-colors">
          <Plus className="w-5 h-5" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${stat.iconBg}`}>
                  <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
                <button type="button" onClick={() => navigate(stat.label.includes('Inventory') || stat.label.includes('Stock') ? '/inventory' : '/sales')} className="text-gray-300 hover:text-gray-500">
                  ⋯
                </button>
              </div>
              <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
              <p className="text-gray-900 font-semibold text-xl">{stat.value}</p>
              {stat.isWarning && <p className="text-amber-600 text-xs mt-1">Need restock</p>}
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-900 font-medium">Overview</h3>
            <span className="text-gray-400 text-xs">Last 7 days</span>
          </div>
          {dailySales.every((d) => d.sales === 0) ? (
            <p className="text-gray-400 text-sm py-16 text-center">No sales recorded in the last 7 days</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => `\u20a6${Number(value).toLocaleString()}`}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px' }}
                />
                <Bar dataKey="sales" fill="#0D4750" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-gradient-to-br from-[#0D4750] to-[#1a5f68] rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5" />
            <h3 className="font-medium">Upcoming Reminders</h3>
          </div>
          <div className="space-y-2">
            {upcomingReminders.length === 0 ? (
              <p className="text-white/70 text-sm">No upcoming reminders</p>
            ) : (
              upcomingReminders.map((reminder) => (
                <div key={reminder.id} className="bg-white/10 p-3 rounded-xl">
                  <p className="text-sm mb-1">{reminder.title}</p>
                  <p className="text-white/70 text-xs">{reminder.date} at {reminder.time}</p>
                </div>
              ))
            )}
          </div>
          <button type="button" onClick={() => navigate('/reminders')} className="w-full mt-4 bg-white/10 hover:bg-white/20 transition-colors rounded-xl py-2 text-sm">
            View All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-gray-900 font-medium">Recent Sales</h3>
            <button type="button" onClick={() => navigate('/sales')} className="text-[#0D4750] text-sm hover:text-[#0A3A42]">View All</button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentSales.length === 0 ? (
              <p className="p-4 text-gray-500 text-sm">No sales recorded yet</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between mb-1">
                    <p className="text-gray-900 text-sm">{sale.product}</p>
                    <p className="text-[#0D4750] text-sm font-medium">₦{sale.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <p className="text-gray-500">Qty: {sale.quantity}</p>
                    <p className="text-gray-400">{sale.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-gray-900 font-medium">Low Stock Alert</h3>
            </div>
            <button type="button" onClick={() => navigate('/inventory')} className="text-[#0D4750] text-sm hover:text-[#0A3A42]">Manage</button>
          </div>
          <div className="divide-y divide-gray-50">
            {lowStockItems.length === 0 ? (
              <p className="p-4 text-gray-500 text-sm">All stock levels look good</p>
            ) : (
              lowStockItems.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-gray-900 text-sm">{item.name}</p>
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full text-xs">Low Stock</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-amber-500 h-full" style={{ width: `${Math.min((item.stock_quantity / item.low_stock_threshold) * 100, 100)}%` }} />
                    </div>
                    <p className="text-xs text-gray-500">{item.stock_quantity}/{item.low_stock_threshold}</p>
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