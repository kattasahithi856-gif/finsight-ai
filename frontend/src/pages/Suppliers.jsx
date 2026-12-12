
import { useEffect, useState } from 'react'

import {
  getSuppliers,
  getProducts,
  compareSuppliers,
  addSupplierProduct,
  getSupplierProducts,
  apiRequest,
} from '../services/api'

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showAddForm, setShowAddForm] = useState(false)

  const [form, setForm] = useState({
    name: '',
    location: '',
    contact_info: '',
  })

  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('10')
  const [budget, setBudget] = useState('10000')
  const [location, setLocation] = useState('')
  const [comparison, setComparison] = useState([])
  const [comparing, setComparing] = useState(false)
  const [saving, setSaving] = useState(false)

  // Supplier offer management
  const [activeSupplierId, setActiveSupplierId] = useState('')
  const [supplierOffers, setSupplierOffers] = useState([])
  const [offersLoading, setOffersLoading] = useState(false)
  const [offerForm, setOfferForm] = useState({
    product_id: '',
    unit_price: '',
    minimum_order_quantity: '1',
  })

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const [supplierData, productData] = await Promise.all([
        getSuppliers(),
        getProducts(),
      ])

      setSuppliers(supplierData)
      setProducts(productData)

      if (productData.length && !productId) {
        setProductId(String(productData[0].id))
      }

      if (productData.length && !offerForm.product_id) {
        setOfferForm((previous) => ({
          ...previous,
          product_id: String(productData[0].id),
        }))
      }
    } catch (err) {
      setError(err.message || 'Unable to load suppliers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase()

    return (
      supplier.name.toLowerCase().includes(searchText) ||
      supplier.location.toLowerCase().includes(searchText) ||
      (supplier.contact_info || '').toLowerCase().includes(searchText)
    )
  })

  const locations = new Set(
    suppliers.map((supplier) => supplier.location)
  )

  const activeSupplier = suppliers.find(
    (supplier) => String(supplier.id) === String(activeSupplierId)
  )

  async function handleAddSupplier(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await apiRequest('/api/suppliers', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          location: form.location.trim(),
          contact_info: form.contact_info.trim() || null,
        }),
      })

      setForm({
        name: '',
        location: '',
        contact_info: '',
      })

      setShowAddForm(false)
      setSuccess('Supplier registered successfully.')
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to add supplier.')
    } finally {
      setSaving(false)
    }
  }

  async function handleManageOffers(supplierId) {
    try {
      setActiveSupplierId(String(supplierId))
      setOffersLoading(true)
      setError('')
      setSuccess('')
      setSupplierOffers([])

      const offers = await getSupplierProducts(supplierId)
      setSupplierOffers(offers)
    } catch (err) {
      setError(err.message || 'Unable to load supplier offers.')
    } finally {
      setOffersLoading(false)
    }
  }

  async function handleAddOffer(event) {
    event.preventDefault()

    if (!activeSupplierId) return

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await addSupplierProduct(
        Number(activeSupplierId),
        {
          product_id: Number(offerForm.product_id),
          unit_price: Number(offerForm.unit_price),
          minimum_order_quantity: Number(
            offerForm.minimum_order_quantity
          ),
        }
      )

      setSuccess('Product offer added successfully.')

      setOfferForm((previous) => ({
        ...previous,
        unit_price: '',
        minimum_order_quantity: '1',
      }))

      const offers = await getSupplierProducts(
        Number(activeSupplierId)
      )

      setSupplierOffers(offers)
    } catch (err) {
      setError(err.message || 'Unable to add product offer.')
    } finally {
      setSaving(false)
    }
  }

  async function handleCompare(event) {
    event.preventDefault()

    try {
      setComparing(true)
      setError('')
      setSuccess('')
      setComparison([])

      const result = await compareSuppliers({
        product_id: Number(productId),
        quantity: Number(quantity),
        budget: Number(budget),
        location: location.trim() || null,
      })

      setComparison(result)
    } catch (err) {
      setError(err.message || 'Unable to compare supplier offers.')
    } finally {
      setComparing(false)
    }
  }

  if (loading) {
    return <section className="panel">Loading supplier directory...</section>
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SUPPLIER NETWORK</p>
          <h1>Suppliers</h1>
          <p className="subheading">
            Discover and compare wholesalers using actual supplier offers.
          </p>
        </div>

        <button
          className="date-button"
          onClick={() => {
            setShowAddForm(!showAddForm)
            setError('')
            setSuccess('')
          }}
        >
          {showAddForm ? 'Cancel' : '+ Add Supplier'}
        </button>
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

      {showAddForm && (
        <section className="panel suppliers-panel">
          <div className="panel-heading">
            <div>
              <h3>Register Supplier</h3>
              <p>Add a wholesaler to your business directory.</p>
            </div>
          </div>

          <form onSubmit={handleAddSupplier} className="supplier-filters">
            <input
              required
              placeholder="Supplier name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              required
              placeholder="Location"
              value={form.location}
              onChange={(e) =>
                setForm({ ...form, location: e.target.value })
              }
            />

            <input
              placeholder="Contact information"
              value={form.contact_info}
              onChange={(e) =>
                setForm({ ...form, contact_info: e.target.value })
              }
            />

            <button className="date-button" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </form>
        </section>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Suppliers</span>
            <span className="stat-icon">♧</span>
          </div>
          <h2>{suppliers.length}</h2>
          <p>Registered suppliers</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Supplier Locations</span>
            <span className="stat-icon">⌖</span>
          </div>
          <h2>{locations.size}</h2>
          <p>Distinct recorded locations</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Products</span>
            <span className="stat-icon">▦</span>
          </div>
          <h2>{products.length}</h2>
          <p>Available in catalogue</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Comparison</span>
            <span className="stat-icon">⇄</span>
          </div>
          <h2>{comparison.length}</h2>
          <p>Offers returned</p>
        </div>
      </div>

      {/* Supplier Directory */}
      <section className="panel suppliers-panel">
        <div className="panel-heading">
          <div>
            <h3>Supplier Directory</h3>
            <p>Registered wholesalers in your database.</p>
          </div>

          <span className="inventory-count">
            {filteredSuppliers.length} suppliers
          </span>
        </div>

        <div className="supplier-filters">
          <input
            placeholder="Search supplier or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="supplier-list">
          {filteredSuppliers.length ? (
            filteredSuppliers.map((supplier) => (
              <div className="supplier-card" key={supplier.id}>
                <div className="supplier-card-main">
                  <div className="supplier-avatar">
                    {supplier.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="supplier-info">
                    <div className="supplier-name-row">
                      <h3>{supplier.name}</h3>
                    </div>

                    <p>⌖ {supplier.location}</p>

                    <small>
                      {supplier.contact_info || 'No contact information recorded'}
                    </small>
                  </div>
                </div>

                <div className="supplier-card-footer">
                  <span>Supplier #{supplier.id}</span>

                  <button
                    type="button"
                    className="date-button"
                    onClick={() => handleManageOffers(supplier.id)}
                  >
                    {String(activeSupplierId) === String(supplier.id)
                      ? 'Refresh Offers'
                      : 'Manage Offers'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-suppliers">
              No suppliers found. Add a supplier to get started.
            </p>
          )}
        </div>
      </section>

      {/* Supplier Offer Management */}
      {activeSupplierId && (
        <section className="panel suppliers-panel">
          <div className="panel-heading">
            <div>
              <h3>
                Manage Product Offers
                {activeSupplier && ` — ${activeSupplier.name}`}
              </h3>
              <p>
                Add wholesale prices and minimum order quantities for this supplier.
              </p>
            </div>

            <button
              type="button"
              className="date-button"
              onClick={() => {
                setActiveSupplierId('')
                setSupplierOffers([])
                setError('')
                setSuccess('')
              }}
            >
              Close
            </button>
          </div>

          {products.length === 0 ? (
            <p>Add products to your catalogue before registering offers.</p>
          ) : (
            <form onSubmit={handleAddOffer}>
              <div className="supplier-filters">
                <select
                  required
                  value={offerForm.product_id}
                  onChange={(e) =>
                    setOfferForm({
                      ...offerForm,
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
                  min="0.01"
                  step="0.01"
                  placeholder="Wholesale price per unit (₹)"
                  value={offerForm.unit_price}
                  onChange={(e) =>
                    setOfferForm({
                      ...offerForm,
                      unit_price: e.target.value,
                    })
                  }
                />

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Minimum order quantity"
                  value={offerForm.minimum_order_quantity}
                  onChange={(e) =>
                    setOfferForm({
                      ...offerForm,
                      minimum_order_quantity: e.target.value,
                    })
                  }
                />

                <button
                  type="submit"
                  className="date-button"
                  disabled={saving || !offerForm.product_id}
                >
                  {saving ? 'Saving...' : 'Add Offer'}
                </button>
              </div>
            </form>
          )}

          <div className="panel-heading">
            <div>
              <h3>Registered Offers</h3>
              <p>Wholesale products currently listed by this supplier.</p>
            </div>

            <span className="inventory-count">
              {supplierOffers.length} offers
            </span>
          </div>

          {offersLoading ? (
            <p className="subheading">Loading supplier offers...</p>
          ) : supplierOffers.length > 0 ? (
            <div className="supplier-list">
              {supplierOffers.map((offer) => {
                const product = products.find(
                  (item) => item.id === offer.product_id
                )

                return (
                  <div
                    className="supplier-card"
                    key={`${offer.product_id}-${offer.id || offer.unit_price}`}
                  >
                    <div className="supplier-card-main">
                      <div className="supplier-avatar">▦</div>

                      <div className="supplier-info">
                        <h3>{product?.name || `Product #${offer.product_id}`}</h3>
                        <p>Product ID: {offer.product_id}</p>
                      </div>
                    </div>

                    <div className="supplier-card-details">
                      <div>
                        <span>Wholesale Price</span>
                        <strong>{formatCurrency(offer.unit_price)}</strong>
                      </div>

                      <div>
                        <span>Minimum Order</span>
                        <strong>
                          {offer.minimum_order_quantity} units
                        </strong>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            !offersLoading && (
              <p className="subheading">
                No offers registered yet. Add the supplier's first product offer above.
              </p>
            )
          )}
        </section>
      )}

      {/* Supplier Comparison */}
      <section className="panel suppliers-panel">
        <div className="panel-heading">
          <div>
            <h3>Compare Wholesale Offers</h3>
            <p>
              Compare real supplier prices, minimum order quantities and
              budget eligibility.
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <p>Add products before comparing supplier offers.</p>
        ) : (
          <form onSubmit={handleCompare}>
            <div className="supplier-filters">
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value)
                  setComparison([])
                }}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                required
                placeholder="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />

              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />

              <input
                placeholder="Preferred location (optional)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />

              <button
                type="submit"
                className="date-button"
                disabled={comparing}
              >
                {comparing ? 'Comparing...' : 'Compare Offers'}
              </button>
            </div>
          </form>
        )}

        {comparison.length > 0 && (
          <div className="supplier-list">
            {comparison.map((offer, index) => (
              <div className="supplier-card" key={offer.supplier_id}>
                <div className="supplier-card-main">
                  <div className="supplier-avatar">
                    {index + 1}
                  </div>

                  <div className="supplier-info">
                    <div className="supplier-name-row">
                      <h3>{offer.supplier_name}</h3>

                      {offer.recommended_quantity > 0 && (
                        <span className="best-price-tag">
                          Eligible
                        </span>
                      )}
                    </div>

                    <p>⌖ {offer.location}</p>
                    <small>{offer.recommendation}</small>
                  </div>
                </div>

                <div className="supplier-card-details">
                  <div>
                    <span>Unit Price</span>
                    <strong>{formatCurrency(offer.unit_price)}</strong>
                  </div>

                  <div>
                    <span>Minimum Order</span>
                    <strong>{offer.minimum_order_quantity} units</strong>
                  </div>

                  <div>
                    <span>Order Cost</span>
                    <strong>{formatCurrency(offer.total_cost)}</strong>
                  </div>

                  <div>
                    <span>Budget</span>
                    <strong>
                      {offer.within_budget ? 'Within budget' : 'Over budget'}
                    </strong>
                  </div>
                </div>

                <div className="supplier-card-footer">
                  <span>
                    MOQ: {offer.meets_moq ? 'Satisfied' : 'Not satisfied'}
                  </span>

                  <strong>
                    {offer.recommended_quantity} units recommended
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}

        {comparison.length === 0 && !comparing && (
          <p className="subheading">
            Select a product and compare to see available supplier offers.
          </p>
        )}
      </section>

      <p className="purchase-disclaimer">
        Supplier comparisons use registered supplier offers in your database.
        Availability, delivery time and ratings are not currently tracked.
      </p>
    </>
  )
}

export default Suppliers
