import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Package, ShoppingCart, DollarSign } from 'lucide-react'

function Analytics() {
  const salesData = [
    { day: 'Mon', sales: 45230 },
    { day: 'Tue', sales: 52100 },
    { day: 'Wed', sales: 38900 },
    { day: 'Thu', sales: 61500 },
    { day: 'Fri', sales: 72400 },
    { day: 'Sat', sales: 85300 },
    { day: 'Sun', sales: 43200 },
  ]

  const topProducts = [
    { name: 'Bag of Rice (50kg)', sold: 45, revenue: 1935000 },
    { name: 'Vegetable Oil (5L)', sold: 38, revenue: 304000 },
    { name: 'Carton of Indomie', sold: 67, revenue: 234500 },
    { name: 'Bag of Beans', sold: 22, revenue: 770000 },
    { name: 'Sugar (1kg)', sold: 156, revenue: 156000 },
  ]

  const profitData = [
    { month: 'Jul', profit: 234000 },
    { month: 'Aug', profit: 289000 },
    { month: 'Sep', profit: 312000 },
    { month: 'Oct', profit: 355000 },
    { month: 'Nov', profit: 401000 },
    { month: 'Dec', profit: 478000 },
  ]

  const metrics = [
    { label: 'Weekly Revenue', value: '₦398,630', change: '+18.2%', icon: DollarSign, color: 'emerald' },
    { label: 'Total Products', value: '245', change: '+12 new', icon: Package, color: 'blue' },
    { label: 'Total Sales', value: '1,247', change: '+24.5%', icon: ShoppingCart, color: 'purple' },
    { label: 'Avg. Sale Value', value: '₦8,450', change: '+5.3%', icon: TrendingUp, color: 'amber' },
  ]

  const iconBg = {
    emerald: 'bg-[#E8F2F4]',
    blue: 'bg-[#B8CCD4]',
    purple: 'bg-purple-50',
    amber: 'bg-amber-50',
  }

  const iconColor = {
    emerald: 'text-[#0D4750]',
    blue: 'text-[#4A7A7F]',
    purple: 'text-purple-600',
    amber: 'text-amber-600',
  }

  return (
    <div className="p-4 space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-gray-900 font-medium text-xl">Analytics & Reports</h2>
        <p className="text-gray-600 text-sm">Business insights and performance metrics</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.label} className="bg-white p-4 rounded-lg border border-gray-200">
              <div className={`inline-flex p-2 rounded-lg mb-3 ${iconBg[metric.color]}`}>
                <Icon className={`w-5 h-5 ${iconColor[metric.color]}`} />
              </div>
              <p className="text-gray-600 text-sm mb-1">{metric.label}</p>
              <p className="text-gray-900 font-medium mb-1">{metric.value}</p>
              <p className="text-[#0D4750] text-xs">{metric.change}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-lg border border-gray-200">
          <h3 className="text-gray-900 font-medium mb-4">Daily Sales (This Week)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => `₦${Number(value).toLocaleString()}`}
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Bar dataKey="sales" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-5 rounded-lg border border-gray-200">
          <h3 className="text-gray-900 font-medium mb-4">Profit Trend (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={profitData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => `₦${Number(value).toLocaleString()}`}
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-gray-900 font-medium">Top Selling Products</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 text-sm font-medium">Product</th>
                <th className="px-4 py-3 text-right text-gray-700 text-sm font-medium">Units Sold</th>
                <th className="px-4 py-3 text-right text-gray-700 text-sm font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {topProducts.map((product) => (
                <tr key={product.name} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-900">{product.name}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{product.sold}</td>
                  <td className="px-4 py-3 text-right text-[#0D4750]">
                    ₦{product.revenue.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Analytics
