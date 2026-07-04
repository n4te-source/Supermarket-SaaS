import { useState, useEffect } from 'react'
import { Plus, Search, ShoppingCart, X, Minus } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

function Sales() {
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [showRecordModal, setShowRecordModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState([]) // { productId, productName, quantity, price, stock }
  const [productSearch, setProductSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [submitting, setSubmitting] = useState(false)

  const [sales, setSales] = useState([]) // grouped: { id, total, date, time, items: [...] }
  const [availableProducts, setAvailableProducts] = useState([])

  const fetchSales = () => {
    if (!businessId) return
    supabase
      .from('orders')
      .select('id, total, created_at, order_items(id, quantity, unit_price, subtotal, products(name))')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setSales(
          data.map((order) => ({
            id: order.id,
            total: Number(order.total),
            date: new Date(order.created_at).toLocaleDateString('en-CA'),
            time: new Date(order.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            items: order.order_items.map((oi) => ({
              productName: oi.products?.name ?? 'Deleted product',
              quantity: oi.quantity,
              price: Number(oi.unit_price),
            })),
          }))
        )
        setLoading(false)
      })
  }

  const fetchProducts = () => {
    if (!businessId) return
    supabase
      .from('products')
      .select('id, name, price, stock_quantity')
      .eq('business_id', businessId)
      .order('name', { ascending: true })
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setAvailableProducts(data)
      })
  }

  useEffect(() => {
    fetchSales()
    fetchProducts()
  }, [businessId])

  const filteredSales = sales.filter((sale) =>
    sale.items.some((item) => item.productName.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredProducts = availableProducts.filter((product) =>
    product.name.toLowerCase().includes(productSearch.toLowerCase())
  )

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.productId === product.id)
    const currentQtyInCart = existingItem ? existingItem.quantity : 0

    if (currentQtyInCart + 1 > product.stock_quantity) {
      alert(`Only ${product.stock_quantity} of ${product.name} in stock.`)
      return
    }

    if (existingItem) {
      setCart(cart.map((item) =>
        item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ))
    } else {
      setCart([...cart, { productId: product.id, productName: product.name, quantity: 1, price: product.price, stock: product.stock_quantity }])
    }
  }

  const removeFromCart = (productId) => {
    const existingItem = cart.find((item) => item.productId === productId)
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item
      ))
    } else {
      setCart(cart.filter((item) => item.productId !== productId))
    }
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleCompleteSale = async () => {
    if (cart.length === 0 || !businessId) return
    setSubmitting(true)

    const { data: { user } } = await supabase.auth.getUser()

    const items = cart.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: item.price,
    }))

    const { error } = await supabase.rpc('record_sale', {
      p_business_id: businessId,
      p_cashier_id: user?.id ?? null,
      p_items: items,
      p_payment_method: paymentMethod,
      p_payment_reference: null,
    })

    setSubmitting(false)

    if (error) {
      console.error(error)
      alert(error.message || 'Could not record this sale. Check the console for details.')
      return
    }

    setCart([])
    setPaymentMethod('cash')
    setShowRecordModal(false)
    fetchSales()
    fetchProducts()
  }

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading sales…</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 font-medium text-xl">Sales Records</h2>
          <p className="text-gray-600 text-sm">{sales.length} transactions recorded</p>
        </div>
        <button
          type="button"
          onClick={() => setShowRecordModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Record Sale</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search sales..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
        />
      </div>

      <div className="space-y-3">
        {filteredSales.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No sales found</p>
          </div>
        ) : (
          filteredSales.map((sale) => (
            <div key={sale.id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-gray-600 text-sm">{sale.date} • {sale.time}</p>
                  <p className="text-[#0D4750] font-medium mt-1">₦{sale.total.toLocaleString()}</p>
                </div>
                <span className="px-3 py-1 bg-[#E8F2F4] text-[#0D4750] rounded-lg text-sm">
                  Completed
                </span>
              </div>
              <div className="space-y-2">
                {sale.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <p className="text-gray-900">{item.productName}</p>
                    <p className="text-gray-600">
                      {item.quantity} × ₦{item.price.toLocaleString()} = ₦
                      {(item.quantity * item.price).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {showRecordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-lg w-full sm:max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-gray-900 font-medium">Record New Sale</h3>
              <button type="button" onClick={() => setShowRecordModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Select Products</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={product.stock_quantity === 0}
                    className="text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#4A7A7F] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <p className="text-gray-900 text-sm mb-1">{product.name}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-[#0D4750]">₦{Number(product.price).toLocaleString()}</p>
                      <p className="text-gray-500 text-xs">{product.stock_quantity} in stock</p>
                    </div>
                  </button>
                ))}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-gray-900 font-medium mb-3">Cart ({cart.length} items)</h4>
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-gray-900 text-sm">{item.productName}</p>
                          <p className="text-gray-600 text-sm">
                            ₦{item.price.toLocaleString()} × {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="text-[#0D4750]">
                            ₦{(item.price * item.quantity).toLocaleString()}
                          </p>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => removeFromCart(item.productId)} className="p-1 hover:bg-gray-200 rounded">
                              <Minus className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => addToCart(availableProducts.find((p) => p.id === item.productId))}
                              className="p-1 hover:bg-gray-200 rounded"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cart.length > 0 && (
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['cash', 'card', 'transfer'].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 rounded-lg border text-sm capitalize transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#0D4750] text-white border-[#0D4750]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-700">Total Amount</p>
                <p className="text-[#0D4750] font-medium">₦{cartTotal.toLocaleString()}</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowRecordModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSale}
                  disabled={cart.length === 0 || submitting}
                  className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Recording…' : 'Complete Sale'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sales
