
import { useState } from 'react'

const supplierData = [
  {
    id: 1,
    name: 'Sri Lakshmi Wholesale',
    location: 'Warangal',
    category: 'Groceries',
    products: 'Rice, Dal, Sugar',
    price: 520,
    moq: 10,
    delivery: '1-2 days',
    rating: 4.8,
  },
  {
    id: 2,
    name: 'Sai General Distributors',
    location: 'Hyderabad',
    category: 'Groceries',
    products: 'Rice, Dal, Wheat',
    price: 535,
    moq: 5,
    delivery: '2-3 days',
    rating: 4.6,
  },
  {
    id: 3,
    name: 'Fresh Dairy Supplies',
    location: 'Warangal',
    category: 'Dairy',
    products: 'Milk, Butter, Curd',
    price: 28,
    moq: 20,
    delivery: 'Same day',
    rating: 4.7,
  },
  {
    id: 4,
    name: 'Royal Oil Traders',
    location: 'Hyderabad',
    category: 'Cooking Essentials',
    products: 'Sunflower Oil, Groundnut Oil',
    price: 115,
    moq: 12,
    delivery: '2 days',
    rating: 4.5,
  },
  {
    id: 5,
    name: 'Venkateshwara Distributors',
    location: 'Khammam',
    category: 'Beverages',
    products: 'Tea, Coffee, Soft Drinks',
    price: 85,
    moq: 10,
    delivery: '2-3 days',
    rating: 4.4,
  },
  {
    id: 6,
    name: 'National Food Traders',
    location: 'Hyderabad',
    category: 'Groceries',
    products: 'Rice, Sugar, Pulses',
    price: 510,
    moq: 20,
    delivery: '3 days',
    rating: 4.3,
  },
]

function Suppliers() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('price')

  const categories = [
    'All',
    'Groceries',
    'Dairy',
    'Cooking Essentials',
    'Beverages',
  ]

  const filteredSuppliers = supplierData
    .filter((supplier) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        supplier.name.toLowerCase().includes(searchText) ||
        supplier.location.toLowerCase().includes(searchText) ||
        supplier.products.toLowerCase().includes(searchText)

      const matchesCategory =
        category === 'All' || supplier.category === category

      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price
      if (sortBy === 'rating') return b.rating - a.rating
      return a.moq - b.moq
    })

  const averageRating =
    supplierData.reduce(
      (total, supplier) => total + supplier.rating,
      0
    ) / supplierData.length

  return (
    <>
      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">SUPPLIER NETWORK</p>
          <h1>Suppliers</h1>
          <p className="subheading">
            Discover and compare wholesalers for smarter purchasing.
          </p>
        </div>

        <button className="date-button">
          + Add Supplier
        </button>
      </div>

      {/* Summary Cards */}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Suppliers</span>
            <span className="stat-icon">♧</span>
          </div>
          <h2>{supplierData.length}</h2>
          <p>Listed suppliers</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Product Categories</span>
            <span className="stat-icon">▦</span>
          </div>
          <h2>{categories.length - 1}</h2>
          <p>Available categories</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Average Rating</span>
            <span className="stat-icon">★</span>
          </div>
          <h2>{averageRating.toFixed(1)}/5</h2>
          <p className="positive">Supplier ratings</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Locations</span>
            <span className="stat-icon">⌖</span>
          </div>
          <h2>3</h2>
          <p>Sample supplier locations</p>
        </div>

      </div>

      {/* Search and Filters */}

      <section className="panel suppliers-panel">

        <div className="panel-heading">
          <div>
            <h3>Supplier Directory</h3>
            <p>Compare suppliers based on price, MOQ and delivery.</p>
          </div>

          <span className="inventory-count">
            {filteredSuppliers.length} suppliers
          </span>
        </div>

        <div className="supplier-filters">

          <input
            type="text"
            placeholder="Search supplier, location or product..."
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
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="price">Sort: Lowest Price</option>
            <option value="rating">Sort: Highest Rating</option>
            <option value="moq">Sort: Lowest MOQ</option>
          </select>

        </div>

        {/* Supplier Cards */}

        <div className="supplier-list">

          {filteredSuppliers.length > 0 ? (
            filteredSuppliers.map((supplier, index) => {

              const isBestPrice =
                supplier.price ===
                Math.min(
                  ...filteredSuppliers.map((item) => item.price)
                )

              return (
                <div className="supplier-card" key={supplier.id}>

                  <div className="supplier-card-main">

                    <div className="supplier-avatar">
                      {supplier.name.charAt(0)}
                    </div>

                    <div className="supplier-info">
                      <div className="supplier-name-row">
                        <h3>{supplier.name}</h3>

                        {isBestPrice && (
                          <span className="best-price-tag">
                            Best Price
                          </span>
                        )}
                      </div>

                      <p>
                        ⌖ {supplier.location}
                        <span> · </span>
                        {supplier.category}
                      </p>

                      <small>{supplier.products}</small>
                    </div>

                  </div>

                  <div className="supplier-card-details">

                    <div>
                      <span>Wholesale Price</span>
                      <strong>₹{supplier.price}</strong>
                    </div>

                    <div>
                      <span>Minimum Order</span>
                      <strong>{supplier.moq} units</strong>
                    </div>

                    <div>
                      <span>Delivery</span>
                      <strong>{supplier.delivery}</strong>
                    </div>

                    <div>
                      <span>Rating</span>
                      <strong className="supplier-rating">
                        ★ {supplier.rating}
                      </strong>
                    </div>

                  </div>

                  <div className="supplier-card-footer">
                    <span>Supplier #{supplier.id}</span>

                    <button
                      className="text-button"
                      onClick={() =>
                        alert(
                          `Supplier: ${supplier.name}\nLocation: ${supplier.location}\nPrice: ₹${supplier.price}\nMOQ: ${supplier.moq} units`
                        )
                      }
                    >
                      View Details →
                    </button>
                  </div>

                </div>
              )
            })
          ) : (
            <div className="empty-suppliers">
              No suppliers found. Try another search.
            </div>
          )}

        </div>

      </section>

      <p className="purchase-disclaimer">
        Supplier names, prices, ratings and locations are illustrative
        demo data. They are not verified wholesale listings.
      </p>
    </>
  )
}

export default Suppliers
