
import { useState } from 'react'

const inventoryData = [
  {
    id: 1,
    name: 'Basmati Rice 5kg',
    category: 'Groceries',
    sku: 'GR-001',
    stock: 45,
    minimum: 10,
    price: 650,
    status: 'In Stock',
  },
  {
    id: 2,
    name: 'Sunflower Oil 1L',
    category: 'Cooking Essentials',
    sku: 'CE-002',
    stock: 28,
    minimum: 10,
    price: 145,
    status: 'In Stock',
  },
  {
    id: 3,
    name: 'Sugar 1kg',
    category: 'Groceries',
    sku: 'GR-003',
    stock: 18,
    minimum: 10,
    price: 48,
    status: 'In Stock',
  },
  {
    id: 4,
    name: 'Toor Dal 1kg',
    category: 'Groceries',
    sku: 'GR-004',
    stock: 4,
    minimum: 10,
    price: 130,
    status: 'Low Stock',
  },
  {
    id: 5,
    name: 'Milk 500ml',
    category: 'Dairy',
    sku: 'DA-005',
    stock: 6,
    minimum: 15,
    price: 30,
    status: 'Low Stock',
  },
  {
    id: 6,
    name: 'Tea Powder 250g',
    category: 'Beverages',
    sku: 'BE-006',
    stock: 0,
    minimum: 8,
    price: 110,
    status: 'Out of Stock',
  },
  {
    id: 7,
    name: 'Wheat Flour 5kg',
    category: 'Groceries',
    sku: 'GR-007',
    stock: 32,
    minimum: 10,
    price: 240,
    status: 'In Stock',
  },
  {
    id: 8,
    name: 'Coffee Powder 200g',
    category: 'Beverages',
    sku: 'BE-008',
    stock: 3,
    minimum: 8,
    price: 95,
    status: 'Low Stock',
  },
]

function Inventory() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const categories = [
    'All',
    'Groceries',
    'Dairy',
    'Beverages',
    'Cooking Essentials',
  ]

  const filteredProducts = inventoryData.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    const matchesStatus =
      status === 'All' || product.status === status

    return matchesSearch && matchesCategory && matchesStatus
  })

  const totalProducts = inventoryData.length

  const lowStock = inventoryData.filter(
    (item) => item.status === 'Low Stock'
  ).length

  const outOfStock = inventoryData.filter(
    (item) => item.status === 'Out of Stock'
  ).length

  const inventoryValue = inventoryData.reduce(
    (total, item) => total + item.stock * item.price,
    0
  )

  return (
    <>
      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Inventory</h1>
          <p className="subheading">
            Monitor stock levels and keep track of your products.
          </p>
        </div>

        <button className="date-button">
          + Add Product
        </button>
      </div>

      {/* Inventory Statistics */}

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
          <h2>
            ₹{inventoryValue.toLocaleString('en-IN')}
          </h2>
          <p className="positive">Current stock value</p>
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

      {/* Low Stock Alert */}

      <section className="panel inventory-alert">
        <div>
          <span className="warning-text">⚠ Stock Alert</span>
          <h3>Some products need replenishment</h3>
          <p>
            {lowStock + outOfStock} products are below
            their minimum stock requirement.
          </p>
        </div>
      </section>

      {/* Product Table */}

      <section className="panel inventory-table-panel">

        <div className="panel-heading">
          <div>
            <h3>Product Inventory</h3>
            <p>View and manage your available stock.</p>
          </div>

          <span className="inventory-count">
            {filteredProducts.length} products
          </span>
        </div>

        {/* Search and Filters */}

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

        {/* Inventory Table */}

        <div className="inventory-table-wrapper">
          <table className="inventory-table">

            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU</th>
                <th>CATEGORY</th>
                <th>STOCK</th>
                <th>UNIT PRICE</th>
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

                    <td>{product.sku}</td>

                    <td>{product.category}</td>

                    <td>
                      <strong>{product.stock}</strong>
                      <small className="stock-minimum">
                        Min: {product.minimum}
                      </small>
                    </td>

                    <td>
                      ₹{product.price.toLocaleString('en-IN')}
                    </td>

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
