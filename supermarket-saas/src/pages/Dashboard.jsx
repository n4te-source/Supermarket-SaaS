import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown, Package, ShoppingCart, AlertTriangle, Plus, Bell } from 'lucide-react'

function Dashboard() {
  const navigate = useNavigate()

  const stats = [
    {
      label: 'Total Sales (Today)',
      value: '₦45,230',
      change: '+12%',
      isPositive: true,
      icon: ShoppingCart,
    },
    {
      label: 'Total Inventory Value',
      value: '₦1,234,500',
      change: '-5%',
      isPositive: false,
      icon: Package,
    },
    {
      label: 'Low Stock Items',
      value: '8',
      change: 'Need restock',
      isWarning: true,
      icon: AlertTriangle,
    },
  ]

  const recentSales = [
    { id: 1, product: 'Bag of Rice (50kg)', quantity: 2, amount: 86000, time: '10 mins ago' },
    { id: 2, product: 'Carton of Indomie', quantity: 5, amount: 17500, time: '25 mins ago' },
    { id: 3, product: 'Vegetable Oil (5L)', quantity: 3, amount: 24000, time: '1 hour ago' },
    { id: 4, product: 'Bag of Beans', quantity: 1, amount: 35000, time: '2 hours ago' },
  ]

  const lowStockItems = [
    { id: 1, name: 'Sugar (1kg)', current: 5, minimum: 20 },
    { id: 2, name: 'Tomato Paste', current: 8, minimum: 30 },
    { id: 3, name: 'Detergent', current: 12, minimum: 25 },
  ]

  const upcomingReminders = [
    { id: 1, title: 'Meet Rice Supplier - Alaba Market', date: 'Tomorrow', time: '10:00 AM' },
    { id: 2, title: 'Restock Tomato Paste', date: 'Dec 9', time: '2:00 PM' },
  ]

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
                  stat.isWarning
                    ? 'bg-amber-50'
                    : stat.isPositive
                    ? 'bg-[#E8F2F4]'
                    : 'bg-[#B8CCD4]'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    stat.isWarning
                      ? 'text-amber-600'
                      : stat.isPositive
                      ? 'text-[#0D4750]'
                      : 'text-[#4A7A7F]'
                  }`} />
                </div>
                {!stat.isWarning && (
                  <div className={`flex items-center gap-1 text-sm ${
                    stat.isPositive ? 'text-[#0D4750]' : 'text-red-600'
                  }`}>
                    {stat.isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    <span>{stat.change}</span>
                  </div>
                )}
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
          <button
            type="button"
            onClick={() => navigate('/reminders')}
            className="text-[#0D4750] text-sm hover:text-[#0A3A42]"
          >
            View All
          </button>
        </div>
        <div className="space-y-2">
          {upcomingReminders.map((reminder) => (
            <div key={reminder.id} className="bg-white p-3 rounded-lg border border-gray-200">
              <p className="text-gray-900 text-sm mb-1">{reminder.title}</p>
              <p className="text-gray-600 text-xs">
                {reminder.date} at {reminder.time}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-gray-900 font-medium">Recent Sales</h3>
            <button
              type="button"
              onClick={() => navigate('/sales')}
              className="text-[#0D4750] text-sm hover:text-[#0A3A42]"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentSales.map((sale) => (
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
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="text-gray-900 font-medium">Low Stock Alert</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('/inventory')}
              className="text-[#0D4750] text-sm hover:text-[#0A3A42]"
            >
              Manage
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {lowStockItems.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-gray-900">{item.name}</p>
                  <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs">
                    Low Stock
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(item.current / item.minimum) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    {item.current}/{item.minimum}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
