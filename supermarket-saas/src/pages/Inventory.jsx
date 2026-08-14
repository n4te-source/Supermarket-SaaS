import { useState, useEffect } from 'react'
import { Plus, Search, Package, Edit2, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useBusinessId } from '../lib/useBusinessId'

const emptyForm = { name: '', category: '', costPrice: '', sellingPrice: '', quantity: '', minimumStock: '' }

function Inventory() {
  const businessId = useBusinessId()

  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const fetchProducts = () => {
    if (!businessId) return
    supabase
      .from('products')
      .select('id, name, price, cost_price, stock_quantity, low_stock_threshold, categories(id, name)')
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

  const resolveCategoryId = async (categoryName) => {
    const trimmed = categoryName.trim()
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
      costPrice: String(product.cost_price ?? ''),
      sellingPrice: String(product.price),
      quantity: String(product.stock_quantity),
      minimumStock: String(product.low_stock_threshold),
    })
    setShowAddModal(true)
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
        cost_price: parseFloat(formData.costPrice),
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

      setShowAddModal(false)
      setFormData(emptyForm)
      setEditingProduct(null)
      fetchProducts()
    } catch (err) {
      console.error(err)
      alert('Something went wrong saving this product. Check the console for details.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (productId) => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    const { error } = await supabase.from('products').delete().eq('id', productId)
    if (error) {
      console.error(error)
      alert('Could not delete this product. Check the console for details.')
      return
    }
    setProducts(products.filter((p) => p.id !== productId))
  }

  if (!businessId || loading) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading inventory…</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-gray-900 font-semibold text-xl md:text-2xl">Inventory</h2>
          <p className="text-gray-500 text-sm mt-0.5">{products.length} products in stock</p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-2 bg-[#0D4750] text-white px-4 py-3 rounded-xl hover:bg-[#0A3A42] transition-colors shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline text-sm font-medium">Add Product</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F] shadow-sm"
        />
      </div>

      <div className="space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <Package className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No products found</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-gray-900 font-medium">{product.name}</h3>
                    {product.stock_quantity <= product.low_stock_threshold && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full text-xs">Low Stock</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm">{product.categories?.name ?? '—'}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => openEditModal(product)} className="p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(product.id)} className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Cost Price</p>
                  <p className="text-gray-900 text-sm">₦{Number(product.cost_price ?? 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Selling Price</p>
                  <p className="text-emerald-600 text-sm">₦{Number(product.price).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">In Stock</p>
                  <p className={`text-sm ${product.stock_quantity <= product.low_stock_threshold ? 'text-amber-600' : 'text-gray-900'}`}>
                    {product.stock_quantity} units
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Profit Margin</p>
                  <p className="text-gray-900 text-sm">₦{(Number(product.price) - Number(product.cost_price ?? 0)).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[92vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl sm:rounded-t-2xl">
              <h3 className="text-gray-900 font-semibold text-lg">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-2.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {['name', 'category'].map((field) => (
                <div key={field}>
                  <label className="block text-gray-700 mb-2 text-sm font-medium">
                    {field === 'name' ? 'Product Name' : 'Category'}
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="text"
                    value={formData[field]}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]"
                    placeholder={field === 'name' ? 'e.g., Bag of Rice' : 'e.g., Food Items'}
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm font-medium">Cost Price (₦)</label>
                  <input type="number" inputMode="decimal" required value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })} className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm font-medium">Selling Price (₦)</label>
                  <input type="number" inputMode="decimal" required value={formData.sellingPrice} onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })} className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm font-medium">Quantity</label>
                  <input type="number" inputMode="numeric" required value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2 text-sm font-medium">Minimum Stock</label>
                  <input type="number" inputMode="numeric" required value={formData.minimumStock} onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })} className="w-full px-4 py-3.5 border border-gray-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#4A7A7F]" placeholder="0" />
                </div>
              </div>

              <div className="flex gap-3 pt-2 pb-1">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-3.5 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-3.5 bg-[#0D4750] text-white rounded-xl font-medium hover:bg-[#0A3A42] disabled:opacity-50">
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