import { useState, useEffect } from 'react'
import { Plus, Search, Package, Edit2, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

const emptyForm = { name: '', category: '', costPrice: '', sellingPrice: '', quantity: '', minimumStock: '' }

function Inventory() {
  const businessId = useBusinessId()

  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null) // null = not editing, otherwise the product being edited
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState(emptyForm)

  const fetchProducts = () => {
    if (!businessId) return
    supabase
      .from('products')
      .select('id, name, price, stock_quantity, low_stock_threshold, categories(id, name)')
      .eq('business_id', businessId)
      .order('name', { ascending: true })
      .then(({ data, error }) => {
        if (error) return console.error(error)
        setProducts(data)
        setLoading(false)
      })
  }

  useEffect(fetchProducts, [businessId])

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.categories?.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Note: your schema stores "cost price" implicitly - `price` here is treated as selling price.
  // There's no cost_price column in your products table yet, so profit margin can't be
  // calculated from stored data alone. Flagging this below the form.

  // Finds an existing category by name for this business, or creates one, and returns its id.
  const resolveCategoryId = async (categoryName) => {
    const trimmed = categoryName.trim()
    if (!trimmed) return null

    const { data: existing, error: findError } = await supabase
      .from('categories')
      .select('id')
      .eq('business_id', businessId)
      .ilike('name', trimmed)
      .maybeSingle()

    if (findError) throw findError
    if (existing) return existing.id

    const { data: created, error: createError } = await supabase
      .from('categories')
      .insert({ business_id: businessId, name: trimmed })
      .select('id')
      .single()

    if (createError) throw createError
    return created.id
  }

  const openAddModal = () => {
    setEditingProduct(null)
    setFormData(emptyForm)
    setShowAddModal(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      category: product.categories?.name ?? '',
      costPrice: '', // not stored yet, see note below the form
      sellingPrice: String(product.price),
      quantity: String(product.stock_quantity),
      minimumStock: String(product.low_stock_threshold),
    })
    setShowAddModal(true)
  }

  const closeModal = () => {
    setShowAddModal(false)
    setEditingProduct(null)
    setFormData(emptyForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const categoryId = await resolveCategoryId(formData.category)

      const payload = {
        business_id: businessId,
        category_id: categoryId,
        name: formData.name,
        price: parseFloat(formData.sellingPrice),
        stock_quantity: parseInt(formData.quantity, 10),
        low_stock_threshold: parseInt(formData.minimumStock, 10),
      }

      if (editingProduct) {
        const { error } = await supabase.from('products').update(payload).eq('id', editingProduct.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('products').insert(payload)
        if (error) throw error
      }

      closeModal()
      fetchProducts()
    } catch (error) {
      console.error(error)
      alert('Something went wrong saving this product. Check the console for details.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (productId) => {
    if (!confirm('Delete this product? This can\'t be undone.')) return
    const { error } = await supabase.from('products').delete().eq('id', productId)
    if (error) return console.error(error)
    setProducts((prev) => prev.filter((p) => p.id !== productId))
  }

  if (!businessId || loading) {
    return (
      <div className="p-4 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading inventory…</p>
      </div>
    )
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
          onClick={openAddModal}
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
                    {product.stock_quantity <= product.low_stock_threshold && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-xs">Low Stock</span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">{product.categories?.name ?? 'Uncategorized'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => openEditModal(product)} className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Selling Price</p>
                  <p className="text-emerald-600">₦{Number(product.price).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">In Stock</p>
                  <p className={product.stock_quantity <= product.low_stock_threshold ? 'text-amber-600' : 'text-gray-900'}>
                    {product.stock_quantity} units
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Minimum Stock</p>
                  <p className="text-gray-900">{product.low_stock_threshold} units</p>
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
              <h3 className="text-gray-900 font-medium">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">Product Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                  placeholder="e.g., Bag of Rice"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Category</label>
                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                  placeholder="e.g., Food Items"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 text-sm">Selling Price (₦)</label>
                <input
                  type="number"
                  required
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                  placeholder="0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Quantity</label>
                  <input
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Minimum Stock</label>
                  <input
                    type="number"
                    required
                    value={formData.minimumStock}
                    onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-[#0D4750] text-white rounded-lg hover:bg-[#0A3A42] disabled:opacity-50"
                >
                  {saving ? 'Saving…' : editingProduct ? 'Save Changes' : 'Add Product'}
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
