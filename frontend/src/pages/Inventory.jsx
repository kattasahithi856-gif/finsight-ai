
import { useEffect, useState } from 'react'

import {
  getProducts,
  getInventory,
  getLowStock,
  addProduct,
  receiveStock,
} from '../services/api'

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`
}

function Inventory() {
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showAddForm, setShowAddForm] = useState(false)
  const [showReceiveForm, setShowReceiveForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '',
    category: 'General',
    cost_price: '',
    selling_price: '',
    reorder_level: '5',
  })

  const [receiveForm, setReceiveForm] = useState({
    product_id: '',
    quantity: '',
    unit_cost: '',
  })

  async function loadInventory() {
    try {
      setLoading(true)
      setError('')

      const [productData, inventoryData, lowStockData] =
        await Promise.all([
          getProducts(),
          getInventory(),
          getLowStock(),
        ])

      setProducts(productData)
      setInventory(inventoryData)
      setLowStockItems(lowStockData)
    } catch (err) {
      setError(err.message || 'Unable to load inventory.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInventory()
  }, [])

  const inventoryMap = Object.fromEntries(
    inventory.map((item) => [item.product_id, item])
  )

  const inventoryProducts = products.map((product) => {
    const stockRecord = inventoryMap[product.id]
    const stock = stockRecord?.quantity ?? 0

    const productStatus =
      stock === 0
        ? 'Out of Stock'
        : stock <= product.reorder_level
          ? 'Low Stock'
          : 'In Stock'

    return {
      ...product,
      inventory_id: stockRecord?.id,
      stock,
      minimum: product.reorder_level,
      price: product.selling_price,
      status: productStatus,
    }
  })

  const categories = [
    'All',
    ...new Set(products.map((product) => product.category)),
  ]

  const filteredProducts = inventoryProducts.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    const matchesStatus =
      status === 'All' || product.status === status

    return matchesSearch && matchesCategory && matchesStatus
  })

  const totalProducts = products.length

  const lowStock = inventoryProducts.filter(
    (item) => item.status === 'Low Stock'
  ).length

  const outOfStock = inventoryProducts.filter(
    (item) => item.status === 'Out of Stock'
  ).length

  const inventoryValue = inventoryProducts.reduce(
    (total, item) => total + item.stock * item.cost_price,
    0
  )

  async function handleAddProduct(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await addProduct({
        name: form.name.trim(),
        category: form.category.trim() || 'General',
        cost_price: Number(form.cost_price),
        selling_price: Number(form.selling_price),
        reorder_level: Number(form.reorder_level),
      })

      setForm({
        name: '',
        category: 'General',
        cost_price: '',
        selling_price: '',
        reorder_level: '5',
      })

      setShowAddForm(false)
      setSuccess('Product added successfully.')
      await loadInventory()
    } catch (err) {
      setError(err.message || 'Unable to add product.')
    } finally {
      setSaving(false)
    }
  }

  async function handleReceiveStock(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const result = await receiveStock(
        Number(receiveForm.product_id),
        Number(receiveForm.quantity),
        Number(receiveForm.unit_cost)
      )

      setReceiveForm({
        product_id: '',
        quantity: '',
        unit_cost: '',
      })

      setShowReceiveForm(false)

      await loadInventory()

      setSuccess(
        `Successfully received ${result.quantity_received} units. New stock: ${result.new_stock_quantity} units.`
      )
    } catch (err) {
      setError(err.message || 'Unable to receive stock.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <section className="panel">Loading inventory...</section>
  }

  if (error && products.length === 0) {
    return (
      <section className="panel">
        <h3>Unable to load inventory</h3>
        <p>{error}</p>
      </section>
    )
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Inventory</h1>
          <p className="subheading">
            Monitor stock levels and keep track of your products.
          </p>
        </div>

        <div className="inventory-actions">
          <button
            className="date-button"
            onClick={() => {
              setShowReceiveForm(!showReceiveForm)
              setShowAddForm(false)
              setError('')
              setSuccess('')
            }}
          >
            {showReceiveForm ? 'Cancel' : '+ Receive Stock'}
          </button>

          <button
            className="date-button"
            onClick={() => {
              setShowAddForm(!showAddForm)
              setShowReceiveForm(false)
              setError('')
              setSuccess('')
            }}
          >
            {showAddForm ? 'Cancel' : '+ Add Product'}
          </button>
        </div>
      </div>

      {error && (
        <section className="panel">
          <p className="warning-text">{error}</p>
        </section>
      )}

      {success && (
        <section className="panel">
          <p className="positive">{success}</p>
        </section>
      )}

      {showReceiveForm && (
        <section className="panel inventory-table-panel">
          <div className="panel-heading">
            <div>
              <h3>Receive Stock</h3>
              <p>
                Record newly purchased goods and update your existing stock.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleReceiveStock}
            className="inventory-filters"
          >
            <select
              required
              value={receiveForm.product_id}
              onChange={(e) =>
                setReceiveForm({
                  ...receiveForm,
                  product_id: e.target.value,
                })
              }
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>

            <input
              required
              type="number"
              min="1"
              step="1"
              placeholder="Quantity received"
              value={receiveForm.quantity}
              onChange={(e) =>
                setReceiveForm({
                  ...receiveForm,
                  quantity: e.target.value,
                })
              }
            />

            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Purchase cost per unit (₹)"
              value={receiveForm.unit_cost}
              onChange={(e) =>
                setReceiveForm({
                  ...receiveForm,
                  unit_cost: e.target.value,
                })
              }
            />

            <button
              className="date-button"
              type="submit"
              disabled={saving || products.length === 0}
            >
              {saving ? 'Updating...' : 'Confirm Stock'}
            </button>
          </form>

          <p className="subheading">
            Stock will increase automatically after the purchase is recorded.
          </p>
        </section>
      )}

      {showAddForm && (
        <section className="panel inventory-table-panel">
          <div className="panel-heading">
            <div>
              <h3>Add New Product</h3>
              <p>
                Enter the product details to add it to your inventory.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddProduct} className="inventory-filters">
            <input
              required
              placeholder="Product name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            />

            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Cost price"
              value={form.cost_price}
              onChange={(e) =>
                setForm({ ...form, cost_price: e.target.value })
              }
            />

            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Selling price"
              value={form.selling_price}
              onChange={(e) =>
                setForm({ ...form, selling_price: e.target.value })
              }
            />

            <input
              required
              type="number"
              min="0"
              placeholder="Reorder level"
              value={form.reorder_level}
              onChange={(e) =>
                setForm({ ...form, reorder_level: e.target.value })
              }
            />

            <button
              className="date-button"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </form>

          <p className="subheading">
            New products start with zero stock. Record received stock separately.
          </p>
        </section>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Products</span>
            <span className="stat-icon">▣</span>
          </div>
          <h2>{totalProducts}</h2>
          <p className="positive">Products listed</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Inventory Value</span>
            <span className="stat-icon">₹</span>
          </div>
          <h2>{formatCurrency(inventoryValue)}</h2>
          <p className="positive">At recorded cost price</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Low Stock</span>
            <span className="stat-icon">!</span>
          </div>
          <h2>{lowStock}</h2>
          <p className="warning-text">Needs replenishment</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Out of Stock</span>
            <span className="stat-icon">×</span>
          </div>
          <h2>{outOfStock}</h2>
          <p className="negative">Products unavailable</p>
        </div>
      </div>

      <section className="panel inventory-alert">
        <div>
          <span className="warning-text">⚠ Stock Alert</span>
          <h3>
            {lowStock + outOfStock > 0
              ? 'Some products need replenishment'
              : 'All products are above their reorder levels'}
          </h3>
          <p>
            {lowStock + outOfStock} products are below their minimum
            stock requirement.
          </p>
        </div>
      </section>

      <section className="panel inventory-table-panel">
        <div className="panel-heading">
          <div>
            <h3>Product Inventory</h3>
            <p>Live stock levels from your business database.</p>
          </div>

          <span className="inventory-count">
            {filteredProducts.length} products
          </span>
        </div>

        <div className="inventory-filters">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All Categories' : item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>ID</th>
                <th>CATEGORY</th>
                <th>STOCK</th>
                <th>SELLING PRICE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                    </td>

                    <td>{product.id}</td>
                    <td>{product.category}</td>

                    <td>
                      <strong>{product.stock}</strong>
                      <small className="stock-minimum">
                        Min: {product.minimum}
                      </small>
                    </td>

                    <td>{formatCurrency(product.selling_price)}</td>

                    <td>
                      <span
                        className={`inventory-status ${
                          product.status === 'In Stock'
                            ? 'status-in-stock'
                            : product.status === 'Low Stock'
                              ? 'status-low-stock'
                              : 'status-out-stock'
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-inventory">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default Inventory
