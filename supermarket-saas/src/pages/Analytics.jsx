import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Package, ShoppingCart, DollarSign } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function Analytics() {
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [salesData, setSalesData] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [profitData, setProfitData] = useState([])
  const [summary, setSummary] = useState({ weekly_revenue: 0, total_products: 0, total_sales: 0, avg_sale_value: 0 })

  useEffect(() => {
    if (!businessId) return

    Promise.all([
      supabase.rpc('get_daily_sales', { p_business_id: businessId }),
      supabase.rpc('get_top_products', { p_business_id: businessId, p_limit: 5 }),
      supabase.rpc('get_profit_trend', { p_business_id: businessId, p_months: 6 }),
      supabase.rpc('get_summary_metrics', { p_business_id: businessId }),
    ]).then(([dailyRes, topRes, profitRes, summaryRes]) => {
      if (dailyRes.error) console.error(dailyRes.error)
      else setSalesData(dailyRes.data.map((d) => ({ day: d.day, sales: Number(d.sales) })))

      if (topRes.error) console.error(topRes.error)
      else setTopProducts(topRes.data.map((p) => ({ name: p.product_name, sold: Number(p.units_sold), revenue: Number(p.revenue) })))

      if (profitRes.error) console.error(profitRes.error)
      else setProfitData(profitRes.data.map((p) => ({ month: p.month, profit: Number(p.profit) })))

      if (summaryRes.error) console.error(summaryRes.error)
      else if (summaryRes.data?.[0]) setSummary(summaryRes.data[0])

      setLoading(false)
    })
  }, [businessId])

  const metrics = [
    {
      label: 'Weekly Revenue',
      value: `₦${Number(summary.weekly_revenue).toLocaleString()}`,
      icon: DollarSign,
      color: 'emerald',
    },
    {
      label: 'Total Products',
      value: String(summary.total_products),
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Total Sales',
      value: String(summary.total_sales),
      icon: ShoppingCart,
      color: 'purple',
    },
    {
      label: 'Avg. Sale Value',
      value: `₦${Number(summary.avg_sale_value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      icon: TrendingUp,
      color: 'amber',
    },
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

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading analytics…</p>
      </div>
    )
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
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-lg border border-gray-200">
          <h3 className="text-gray-900 font-medium mb-4">Daily Sales (Last 7 Days)</h3>
          {salesData.every((d) => d.sales === 0) ? (
            <p className="text-gray-500 text-sm py-16 text-center">No sales recorded in the last 7 days</p>
          ) : (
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
          )}
        </div>

        <div className="bg-white p-5 rounded-lg border border-gray-200">
          <h3 className="text-gray-900 font-medium mb-4">Profit Trend (Last 6 Months)</h3>
          {profitData.every((d) => d.profit === 0) ? (
            <p className="text-gray-500 text-sm py-16 text-center">No profit data yet</p>
          ) : (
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
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-gray-900 font-medium">Top Selling Products</h3>
        </div>
        {topProducts.length === 0 ? (
          <p className="text-gray-500 text-sm p-8 text-center">No sales recorded yet</p>
        ) : (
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
        )}
      </div>
    </div>
  )
}

export default Analytics
