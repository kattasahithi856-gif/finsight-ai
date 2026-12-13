
import { useEffect, useState } from 'react'

import {
  getProducts,
  getInventory,
  getSuppliers,
  getSupplierProducts,
  analysePurchase,
} from '../services/api'

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function PurchasePlanner() {
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [suppliers, setSuppliers] = useState([])

  const [selectedProduct, setSelectedProduct] = useState('')
  const [budget, setBudget] = useState('10000')
  const [predictedDemand, setPredictedDemand] = useState('30')
  const [safetyStock, setSafetyStock] = useState('5')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [minimumOrder, setMinimumOrder] = useState('1')

  // Supplier offer state
  const [supplierOffers, setSupplierOffers] = useState([])
  const [selectedOfferKey, setSelectedOfferKey] = useState('')
  const [offersLoading, setOffersLoading] = useState(false)
  const [offerError, setOfferError] = useState('')

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [analysing, setAnalysing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [productData, inventoryData, supplierData] =
          await Promise.all([
            getProducts(),
            getInventory(),
            getSuppliers(),
          ])

        setProducts(productData)
        setInventory(inventoryData)
        setSuppliers(supplierData)

        if (productData.length > 0) {
          setSelectedProduct(String(productData[0].id))
          setPurchasePrice(String(productData[0].cost_price))
        }
      } catch (err) {
        setError(err.message || 'Unable to load purchase planner data.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Load supplier offers whenever the selected product changes.
  useEffect(() => {
    if (!selectedProduct || suppliers.length === 0) {
      setSupplierOffers([])
      setSelectedOfferKey('')
      return
    }

    let cancelled = false

    async function loadSupplierOffers() {
      try {
        setOffersLoading(true)
        setOfferError('')
        setSupplierOffers([])
        setSelectedOfferKey('')

        const offerGroups = await Promise.all(
          suppliers.map(async (supplier) => {
            const offers = await getSupplierProducts(supplier.id)

            return (Array.isArray(offers) ? offers : [])
              .filter(
                (offer) =>
                  Number(offer.product_id) === Number(selectedProduct)
              )
              .map((offer) => ({
                ...offer,
                supplier_id: supplier.id,
                supplier_name: supplier.name,
                supplier_location: supplier.location,
                offer_key: `${supplier.id}-${offer.product_id}`,
              }))
          })
        )

        if (cancelled) return

        const availableOffers = offerGroups.flat()

        setSupplierOffers(availableOffers)

        if (availableOffers.length > 0) {
          const firstOffer = availableOffers[0]

          setSelectedOfferKey(firstOffer.offer_key)
          setPurchasePrice(String(firstOffer.unit_price))
          setMinimumOrder(
            String(firstOffer.minimum_order_quantity)
          )
        } else {
          const selected = products.find(
            (item) => item.id === Number(selectedProduct)
          )

          setPurchasePrice(String(selected?.cost_price ?? ''))
          setMinimumOrder('1')
        }
      } catch (err) {
        if (!cancelled) {
          setOfferError(
            err.message || 'Unable to load supplier offers.'
          )

          setSupplierOffers([])
          setSelectedOfferKey('')

          const selected = products.find(
            (item) => item.id === Number(selectedProduct)
          )

          setPurchasePrice(String(selected?.cost_price ?? ''))
          setMinimumOrder('1')
        }
      } finally {
        if (!cancelled) {
          setOffersLoading(false)
        }
      }
    }

    loadSupplierOffers()

    return () => {
      cancelled = true
    }
  }, [selectedProduct, suppliers, products])

  const product = products.find(
    (item) => item.id === Number(selectedProduct)
  )

  const stockRecord = inventory.find(
    (item) => item.product_id === Number(selectedProduct)
  )

  const currentStock = stockRecord?.quantity ?? 0

  const selectedOffer = supplierOffers.find(
    (offer) => offer.offer_key === selectedOfferKey
  )

  function handleProductChange(value) {
    setSelectedProduct(value)
    setResult(null)
    setOfferError('')

    const selected = products.find(
      (item) => item.id === Number(value)
    )

    if (selected) {
      setPurchasePrice(String(selected.cost_price))
      setMinimumOrder('1')
    }
  }

  function handleOfferChange(value) {
    setSelectedOfferKey(value)
    setResult(null)

    const offer = supplierOffers.find(
      (item) => item.offer_key === value
    )

    if (offer) {
      setPurchasePrice(String(offer.unit_price))
      setMinimumOrder(
        String(offer.minimum_order_quantity)
      )
    }
  }

  async function handleAnalyse(event) {
    event.preventDefault()

    if (!product) return

    if (
      Number(budget) < 0 ||
      Number(predictedDemand) < 0 ||
      Number(safetyStock) < 0 ||
      Number(purchasePrice) <= 0 ||
      Number(minimumOrder) < 1
    ) {
      setError('Please enter valid purchase values.')
      return
    }

    try {
      setAnalysing(true)
      setError('')
      setResult(null)

      const response = await analysePurchase({
        product_id: product.id,
        predicted_demand: Number(predictedDemand),
        current_stock: currentStock,
        safety_stock: Number(safetyStock),
        purchase_price: Number(purchasePrice),
        selling_price: product.selling_price,
        budget: Number(budget),
        minimum_order_quantity: Number(minimumOrder),
      })

      setResult(response)
    } catch (err) {
      setError(err.message || 'Purchase analysis failed.')
    } finally {
      setAnalysing(false)
    }
  }

  if (loading) {
    return (
      <section className="panel">
        Loading purchase planner...
      </section>
    )
  }

  if (!products.length) {
    return (
      <section className="panel">
        <h3>No products available</h3>
        <p>Add products to your inventory before planning purchases.</p>
      </section>
    )
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PURCHASE INTELLIGENCE</p>
          <h1>Purchase Planner</h1>
          <p className="subheading">
            Find the right purchase quantity within your available budget.
          </p>
        </div>
      </div>

      <section className="panel purchase-input-panel">
        <div className="panel-heading">
          <div>
            <h3>Plan Your Purchase</h3>
            <p>
              Use demand estimates, supplier prices and purchasing constraints.
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyse}>
          <div className="purchase-input-grid">
            <div className="purchase-field">
              <label htmlFor="product-select">Select Product</label>
              <select
                id="product-select"
                value={selectedProduct}
                onChange={(e) => handleProductChange(e.target.value)}
              >
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="purchase-field">
              <label htmlFor="budget-input">Available Budget (₹)</label>
              <input
                id="budget-input"
                type="number"
                min="0"
                step="0.01"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>

            <div className="purchase-field">
              <label htmlFor="demand-input">Predicted Demand (units)</label>
              <input
                id="demand-input"
                type="number"
                min="0"
                required
                value={predictedDemand}
                onChange={(e) => setPredictedDemand(e.target.value)}
              />
            </div>

            <div className="purchase-field">
              <label htmlFor="safety-input">Safety Stock (units)</label>
              <input
                id="safety-input"
                type="number"
                min="0"
                required
                value={safetyStock}
                onChange={(e) => setSafetyStock(e.target.value)}
              />
            </div>
          </div>

          {/* Supplier offer selection */}
          <div className="panel supplier-offer-selector">
            <div className="panel-heading">
              <div>
                <h3>Supplier Selection</h3>
                <p>
                  Choose a registered wholesaler offer for this product.
                </p>
              </div>
            </div>

            {offersLoading ? (
              <p className="subheading">
                Loading supplier offers...
              </p>
            ) : supplierOffers.length > 0 ? (
              <div className="purchase-field">
                <label htmlFor="supplier-offer">
                  Available Supplier Offers
                </label>

                <select
                  id="supplier-offer"
                  value={selectedOfferKey}
                  onChange={(e) => handleOfferChange(e.target.value)}
                >
                  {supplierOffers.map((offer) => (
                    <option
                      key={offer.offer_key}
                      value={offer.offer_key}
                    >
                      {offer.supplier_name} —{' '}
                      {formatCurrency(offer.unit_price)} per unit
                      {' | MOQ: '}
                      {offer.minimum_order_quantity}
                    </option>
                  ))}
                </select>

                {selectedOffer && (
                  <div className="purchase-product-details">
                    <div>
                      <span>Selected Supplier</span>
                      <strong>{selectedOffer.supplier_name}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>
                        {selectedOffer.supplier_location || 'Not recorded'}
                      </strong>
                    </div>

                    <div>
                      <span>Wholesale Price</span>
                      <strong>
                        {formatCurrency(selectedOffer.unit_price)}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="subheading">
                No registered offers found for this product.
                You can enter the purchase price and MOQ manually below.
              </p>
            )}

            {offerError && (
              <p className="warning-text">
                {offerError} You can still enter purchase details manually.
              </p>
            )}
          </div>

          {/* Purchase details */}
          <div className="purchase-input-grid">
            <div className="purchase-field">
              <label htmlFor="price-input">
                Purchase Price per Unit (₹)
              </label>
              <input
                id="price-input"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={purchasePrice}
                onChange={(e) => {
                  setPurchasePrice(e.target.value)
                  setResult(null)
                }}
              />
            </div>

            <div className="purchase-field">
              <label htmlFor="moq-input">
                Supplier Minimum Order
              </label>
              <input
                id="moq-input"
                type="number"
                min="1"
                step="1"
                required
                value={minimumOrder}
                onChange={(e) => {
                  setMinimumOrder(e.target.value)
                  setResult(null)
                }}
              />
            </div>
          </div>

          <div className="purchase-product-details">
            <div>
              <span>Current Stock</span>
              <strong>{currentStock} units</strong>
            </div>

            <div>
              <span>Selling Price</span>
              <strong>{formatCurrency(product?.selling_price)}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{product?.category}</strong>
            </div>
          </div>

          <button
            type="submit"
            className="date-button"
            disabled={analysing || offersLoading}
          >
            {analysing ? 'Analysing...' : 'Analyse Purchase'}
          </button>
        </form>
      </section>

      {error && (
        <section className="panel">
          <p className="warning-text">{error}</p>
        </section>
      )}

      {result && (
        <>
          <section className="panel purchase-recommendation">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">BACKEND RECOMMENDATION</p>
                <h3>{product.name}</h3>
                <p>{result.recommendation}</p>
                {selectedOffer && (
                  <p className="subheading">
                    Supplier: {selectedOffer.supplier_name}
                  </p>
                )}
              </div>

              <span className="recommendation-tag">
                Budget-aware
              </span>
            </div>

            <div className="recommendation-quantity">
              <span>Recommended Purchase Quantity</span>
              <strong>{result.recommended_quantity} units</strong>
              <small>
                {result.required_quantity} units required before
                budget and supplier constraints
              </small>
            </div>

            <div className="purchase-calculation-grid">
              <div className="calculation-item">
                <span>Required Stock</span>
                <strong>{result.required_stock} units</strong>
              </div>

              <div className="calculation-item">
                <span>Affordable Quantity</span>
                <strong>{result.affordable_quantity} units</strong>
              </div>

              <div className="calculation-item">
                <span>Minimum Order</span>
                <strong>{result.minimum_order_quantity} units</strong>
              </div>

              <div className="calculation-item">
                <span>Total Investment</span>
                <strong>{formatCurrency(result.total_investment)}</strong>
              </div>
            </div>
          </section>

          <div className="purchase-results-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Expected Sales Revenue</span>
                <span className="stat-icon">₹</span>
              </div>
              <h2>{formatCurrency(result.expected_sales_revenue)}</h2>
              <p>Estimated sales value</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Estimated Gross Profit</span>
                <span className="stat-icon">↗</span>
              </div>
              <h2>{formatCurrency(result.estimated_gross_profit)}</h2>
              <p>Before operating expenses</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Profit Margin</span>
                <span className="stat-icon">%</span>
              </div>
              <h2>
                {Number(result.profit_margin_percent).toFixed(1)}%
              </h2>
              <p>Estimated gross margin</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Return on Investment</span>
                <span className="stat-icon">◎</span>
              </div>
              <h2>{Number(result.roi_percent).toFixed(1)}%</h2>
              <p>Estimated ROI</p>
            </div>
          </div>

          <section className="panel budget-summary">
            <div className="panel-heading">
              <div>
                <h3>Budget Summary</h3>
                <p>Purchase investment and remaining budget.</p>
              </div>
            </div>

            <div className="budget-values">
              <div>
                <span>Available Budget</span>
                <strong>{formatCurrency(budget)}</strong>
              </div>

              <div>
                <span>Purchase Investment</span>
                <strong>{formatCurrency(result.total_investment)}</strong>
              </div>

              <div>
                <span>Remaining Budget</span>
                <strong className="positive">
                  {formatCurrency(result.remaining_budget)}
                </strong>
              </div>
            </div>

            <div className="budget-progress">
              <div
                className="budget-progress-fill"
                style={{
                  width: `${
                    Number(budget) > 0
                      ? Math.min(
                          100,
                          (result.total_investment / Number(budget)) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Calculation Assumptions</h3>
                <p>Important limitations of this recommendation.</p>
              </div>
            </div>

            {Array.isArray(result.assumptions) &&
            result.assumptions.length > 0 ? (
              <ul>
                {result.assumptions.map((assumption, index) => (
                  <li key={index}>{assumption}</li>
                ))}
              </ul>
            ) : (
              <p className="subheading">
                Estimates assume the recommended units are sold at the
                current selling price.
              </p>
            )}
          </section>
        </>
      )}

      <p className="purchase-disclaimer">
        Predicted demand is an estimate and is not actual sales.
        Expected revenue and gross profit assume every recommended unit
        sells at the current selling price. Supplier offers provide
        recorded prices and minimum order quantities, not guaranteed
        availability. This analysis does not change inventory.
      </p>
    </>
  )
}

export default PurchasePlanner
