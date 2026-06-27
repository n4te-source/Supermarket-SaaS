import { useState } from 'react'
import { Plus, Search, ShoppingCart, X, Minus } from 'lucide-react'

function Sales() {
  const [showRecordModal, setShowRecordModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState([])
  const [productSearch, setProductSearch] = useState('')

  const [sales, setSales] = useState([
    { id: 1, items: [{ productName: 'Bag of Rice (50kg)', quantity: 2, price: 43000 }], total: 86000, date: '2025-12-07', time: '09:30 AM' },
    { id: 2, items: [{ productName: 'Carton of Indomie', quantity: 5, price: 3500 }], total: 17500, date: '2025-12-07', time: '09:15 AM' },
    { id: 3, items: [{ productName: 'Vegetable Oil (5L)', quantity: 3, price: 8000 }], total: 24000, date: '2025-12-07', time: '08:45 AM' },
  ])

  const availableProducts = [
    { id: 1, name: 'Bag of Rice (50kg)', price: 43000, stock: 45 },
    { id: 2, name: 'Vegetable Oil (5L)', price: 8000, stock: 30 },
    { id: 3, name: 'Carton of Indomie', price: 3500, stock: 60 },
    { id: 4, name: 'Bag of Beans', price: 35000, stock: 20 },
    { id: 5, name: 'Tomato Paste', price: 400, stock: 8 },
  ]

  const filteredSales = sales.filter((sale) =>
    sale.items.some((item) => item.productName.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredProducts = availableProducts.filter((product) =>
    product.name.toLowerCase().includes(productSearch.toLowerCase())
  )

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.productName === product.name)
    if (existingItem) {
      setCart(cart.map((item) =>
        item.productName === product.name ? { ...item, quantity: item.quantity + 1 } : item
      ))
    } else {
      setCart([...cart, { productName: product.name, quantity: 1, price: product.price }])
    }
  }

  const removeFromCart = (productName) => {
    const existingItem = cart.find((item) => item.productName === productName)
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map((item) =>
        item.productName === productName ? { ...item, quantity: item.quantity - 1 } : item
      ))
    } else {
      setCart(cart.filter((item) => item.productName !== productName))
    }
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleCompleteSale = () => {
    if (cart.length === 0) return

    const newSale = {
      id: sales.length + 1,
      items: [...cart],
      total: cartTotal,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    }

    setSales([newSale, ...sales])
    setCart([])
    setShowRecordModal(false)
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
                    className="text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#4A7A7F] transition-colors"
                  >
                    <p className="text-gray-900 text-sm mb-1">{product.name}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-[#0D4750]">₦{product.price.toLocaleString()}</p>
                      <p className="text-gray-500 text-xs">{product.stock} in stock</p>
                    </div>
                  </button>
                ))}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-gray-900 font-medium mb-3">Cart ({cart.length} items)</h4>
                  <div className="space-y-2">
                    {cart.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                            <button type="button" onClick={() => removeFromCart(item.productName)} className="p-1 hover:bg-gray-200 rounded">
                              <Minus className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => addToCart(availableProducts.find((p) => p.name === item.productName))}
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
                  disabled={cart.length === 0}
                  className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Complete Sale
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
