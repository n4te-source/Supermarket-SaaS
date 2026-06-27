import { useState } from 'react'
import { Plus, Search, Package, Edit2, Trash2, X } from 'lucide-react'

function Inventory() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([
    { id: 1, name: 'Bag of Rice (50kg)', category: 'Food Items', costPrice: 38000, sellingPrice: 43000, quantity: 45, minimumStock: 20 },
    { id: 2, name: 'Vegetable Oil (5L)', category: 'Food Items', costPrice: 7000, sellingPrice: 8000, quantity: 30, minimumStock: 15 },
    { id: 3, name: 'Carton of Indomie', category: 'Food Items', costPrice: 3000, sellingPrice: 3500, quantity: 60, minimumStock: 25 },
    { id: 4, name: 'Sugar (1kg)', category: 'Food Items', costPrice: 800, sellingPrice: 1000, quantity: 5, minimumStock: 20 },
    { id: 5, name: 'Detergent (500g)', category: 'Household', costPrice: 450, sellingPrice: 600, quantity: 12, minimumStock: 25 },
  ])

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    costPrice: '',
    sellingPrice: '',
    quantity: '',
    minimumStock: '',
  })

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddProduct = (e) => {
    e.preventDefault()
    const newProduct = {
      id: products.length + 1,
      name: formData.name,
      category: formData.category,
      costPrice: parseFloat(formData.costPrice),
      sellingPrice: parseFloat(formData.sellingPrice),
      quantity: parseInt(formData.quantity, 10),
      minimumStock: parseInt(formData.minimumStock, 10),
    }
    setProducts([...products, newProduct])
    setShowAddModal(false)
    setFormData({ name: '', category: '', costPrice: '', sellingPrice: '', quantity: '', minimumStock: '' })
  }

  return (
    <div className="p-4 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 font-medium text-xl">Inventory Management</h2>
          <p className="text-gray-600 text-sm">{products.length} products in stock</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="bg-[#0D4750] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#0A3A42] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Product</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
        />
      </div>

      <div className="space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No products found</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-start gap-2 mb-1">
                    <h3 className="text-gray-900 font-medium">{product.name}</h3>
                    {product.quantity <= product.minimumStock && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-xs">
                        Low Stock
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">{product.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Cost Price</p>
                  <p className="text-gray-900">₦{product.costPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Selling Price</p>
                  <p className="text-emerald-600">₦{product.sellingPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">In Stock</p>
                  <p className={product.quantity <= product.minimumStock ? 'text-amber-600' : 'text-gray-900'}>
                    {product.quantity} units
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Profit Margin</p>
                  <p className="text-gray-900">
                    ₦{(product.sellingPrice - product.costPrice).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-gray-900 font-medium">Add New Product</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="p-4 space-y-4">
              {['name', 'category'].map((field) => (
                <div key={field}>
                  <label className="block text-gray-700 mb-2 text-sm capitalize">
                    {field === 'name' ? 'Product Name' : 'Category'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData[field]}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                    placeholder={field === 'name' ? 'e.g., Bag of Rice' : 'e.g., Food Items'}
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Cost Price (₦)</label>
                  <input type="number" required value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Selling Price (₦)</label>
                  <input type="number" required value={formData.sellingPrice} onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Quantity</label>
                  <input type="number" required value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Minimum Stock</label>
                  <input type="number" required value={formData.minimumStock} onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42]">
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Inventory
