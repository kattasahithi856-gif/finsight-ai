
import { useMemo, useState } from 'react'

const products = [
  {
    id: 1,
    name: 'Basmati Rice 5kg',
    currentStock: 12,
    predictedDemand: 40,
    safetyStock: 5,
    purchasePrice: 520,
    sellingPrice: 650,
  },
  {
    id: 2,
    name: 'Sunflower Oil 1L',
    currentStock: 8,
    predictedDemand: 35,
    safetyStock: 5,
    purchasePrice: 115,
    sellingPrice: 145,
  },
  {
    id: 3,
    name: 'Toor Dal 1kg',
    currentStock: 4,
    predictedDemand: 30,
    safetyStock: 5,
    purchasePrice: 105,
    sellingPrice: 130,
  },
  {
    id: 4,
    name: 'Sugar 1kg',
    currentStock: 18,
    predictedDemand: 25,
    safetyStock: 5,
    purchasePrice: 40,
    sellingPrice: 48,
  },
  {
    id: 5,
    name: 'Tea Powder 250g',
    currentStock: 6,
    predictedDemand: 20,
    safetyStock: 4,
    purchasePrice: 85,
    sellingPrice: 110,
  },
]

function formatCurrency(value) {
  return `₹${value.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function PurchasePlanner() {
  const [selectedProduct, setSelectedProduct] = useState('1')
  const [budget, setBudget] = useState('10000')

  const product = products.find(
    (item) => item.id === Number(selectedProduct)
  )

  const result = useMemo(() => {
    const availableBudget = Math.max(0, Number(budget) || 0)

    const requiredStock =
      product.predictedDemand + product.safetyStock

    const requiredQuantity = Math.max(
      0,
      requiredStock - product.currentStock
    )

    const affordableQuantity = Math.floor(
      availableBudget / product.purchasePrice
    )

    const recommendedQuantity = Math.min(
      requiredQuantity,
      affordableQuantity
    )

    const investment =
      recommendedQuantity * product.purchasePrice

    const expectedRevenue =
      recommendedQuantity * product.sellingPrice

    const estimatedProfit = expectedRevenue - investment

    const profitMargin =
      expectedRevenue > 0
        ? (estimatedProfit / expectedRevenue) * 100
        : 0

    const roi =
      investment > 0
        ? (estimatedProfit / investment) * 100
        : 0

    const remainingBudget = availableBudget - investment

    return {
      requiredStock,
      requiredQuantity,
      affordableQuantity,
      recommendedQuantity,
      investment,
      expectedRevenue,
      estimatedProfit,
      profitMargin,
      roi,
      remainingBudget,
    }
  }, [product, budget])

  return (
    <>
      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">PURCHASE INTELLIGENCE</p>
          <h1>Purchase Planner</h1>
          <p className="subheading">
            Make smarter purchasing decisions within your budget.
          </p>
        </div>
      </div>

      {/* Input Section */}

      <section className="panel purchase-input-panel">
        <div className="panel-heading">
          <div>
            <h3>Plan Your Purchase</h3>
            <p>
              Select a product and enter your available budget.
            </p>
          </div>
        </div>

        <div className="purchase-input-grid">

          <div className="purchase-field">
            <label htmlFor="product-select">
              Select Product
            </label>

            <select
              id="product-select"
              value={selectedProduct}
              onChange={(e) =>
                setSelectedProduct(e.target.value)
              }
            >
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="purchase-field">
            <label htmlFor="budget-input">
              Available Budget (₹)
            </label>

            <input
              id="budget-input"
              type="number"
              min="0"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Enter your budget"
            />
          </div>

        </div>
      </section>

      {/* Selected Product Details */}

      <section className="panel purchase-product-panel">
        <div className="panel-heading">
          <div>
            <h3>{product.name}</h3>
            <p>Current product information</p>
          </div>
        </div>

        <div className="purchase-product-details">
          <div>
            <span>Current Stock</span>
            <strong>{product.currentStock} units</strong>
          </div>

          <div>
            <span>Predicted Demand</span>
            <strong>{product.predictedDemand} units</strong>
          </div>

          <div>
            <span>Safety Stock</span>
            <strong>{product.safetyStock} units</strong>
          </div>

          <div>
            <span>Purchase Price</span>
            <strong>
              {formatCurrency(product.purchasePrice)}
            </strong>
          </div>

          <div>
            <span>Selling Price</span>
            <strong>
              {formatCurrency(product.sellingPrice)}
            </strong>
          </div>
        </div>
      </section>

      {/* Purchase Recommendation */}

      <section className="panel purchase-recommendation">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">RECOMMENDED PURCHASE</p>
            <h3>Purchase Recommendation</h3>
            <p>
              Based on predicted demand, current inventory and budget.
            </p>
          </div>

          <span className="recommendation-tag">
            Budget-aware
          </span>
        </div>

        <div className="recommendation-quantity">
          <span>Recommended Quantity</span>
          <strong>
            {result.recommendedQuantity} units
          </strong>
          <small>
            Out of {result.requiredQuantity} units required
          </small>
        </div>

        <div className="purchase-calculation-grid">

          <div className="calculation-item">
            <span>Required Stock</span>
            <strong>{result.requiredStock} units</strong>
          </div>

          <div className="calculation-item">
            <span>Required Purchase</span>
            <strong>{result.requiredQuantity} units</strong>
          </div>

          <div className="calculation-item">
            <span>Affordable Quantity</span>
            <strong>{result.affordableQuantity} units</strong>
          </div>

          <div className="calculation-item">
            <span>Investment Required</span>
            <strong>{formatCurrency(result.investment)}</strong>
          </div>

        </div>
      </section>

      {/* Financial Projection */}

      <div className="purchase-results-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Expected Sales Revenue</span>
            <span className="stat-icon">₹</span>
          </div>

          <h2>
            {formatCurrency(result.expectedRevenue)}
          </h2>

          <p>Estimated sales value</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Estimated Gross Profit</span>
            <span className="stat-icon">↗</span>
          </div>

          <h2>
            {formatCurrency(result.estimatedProfit)}
          </h2>

          <p className="positive">Estimated profit</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Profit Margin</span>
            <span className="stat-icon">%</span>
          </div>

          <h2>{result.profitMargin.toFixed(1)}%</h2>

          <p>Estimated gross margin</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Return on Investment</span>
            <span className="stat-icon">◎</span>
          </div>

          <h2>{result.roi.toFixed(1)}%</h2>

          <p>Estimated ROI</p>
        </div>

      </div>

      {/* Budget Summary */}

      <section className="panel budget-summary">
        <div className="panel-heading">
          <div>
            <h3>Budget Summary</h3>
            <p>How your available budget is allocated.</p>
          </div>
        </div>

        <div className="budget-values">
          <div>
            <span>Available Budget</span>
            <strong>{formatCurrency(Math.max(0, Number(budget) || 0))}</strong>
          </div>

          <div>
            <span>Purchase Investment</span>
            <strong>{formatCurrency(result.investment)}</strong>
          </div>

          <div>
            <span>Remaining Budget</span>
            <strong className="positive">
              {formatCurrency(result.remainingBudget)}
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
                      (result.investment / Number(budget)) * 100
                    )
                  : 0
              }%`,
            }}
          />
        </div>

        <p className="budget-note">
          {result.recommendedQuantity === 0
            ? 'Your current budget is insufficient for the required purchase.'
            : result.recommendedQuantity < result.requiredQuantity
            ? 'Your budget covers only part of the required purchase.'
            : 'Your budget is sufficient to cover the required purchase.'}
        </p>
      </section>

      <p className="purchase-disclaimer">
        Estimates are based on sample demand and pricing data.
        Actual sales, costs and profits may differ.
      </p>
    </>
  )
}

export default PurchasePlanner
