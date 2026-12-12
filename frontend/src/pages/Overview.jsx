
import { useEffect, useState } from 'react'
import {
  getDashboard,
  getInventory,
  getLowStock,
} from '../services/api'

import {
  StatCard,
  ProductRow,
  StockRow,
} from '../components/Shared'

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function Overview() {
  const [dashboard, setDashboard] = useState(null)
  const [inventory, setInventory] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const [dashboardData, inventoryData, lowStockData] =
          await Promise.all([
            getDashboard(),
            getInventory(),
            getLowStock(),
          ])

        setDashboard(dashboardData)
        setInventory(inventoryData)
        setLowStock(lowStockData)
      } catch (err) {
        setError(err.message || 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) {
    return <div className="panel">Loading business overview...</div>
  }

  if (error) {
    return (
      <section className="panel">
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <p>Check that the FastAPI backend is running.</p>
      </section>
    )
  }

  if (!dashboard) return null

  const bestProducts = dashboard.best_selling_products || []
  const netProfit = dashboard.net_profit_after_expenses || 0
  const monthly = dashboard.monthly_summary || {}
  const daily = dashboard.daily_summary || {}

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">BUSINESS OVERVIEW</p>
          <h1>Good evening, Admin <span>✦</span></h1>
          <p className="subheading">
            Here's what's happening with your business.
          </p>
        </div>

        <span className="date-button">
          All recorded history
        </span>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(dashboard.total_revenue)}
          change="Recorded sales"
          positive
        />

        <StatCard
          title="Total Expenses"
          value={formatCurrency(dashboard.total_expenses)}
          change="Recorded expenses"
        />

        <StatCard
          title="Estimated Net Profit"
          value={formatCurrency(netProfit)}
          change="After recorded expenses"
          positive={netProfit >= 0}
        />

        <StatCard
          title="Low Stock Items"
          value={String(lowStock.length).padStart(2, '0')}
          change="Needs attention"
          warning={lowStock.length > 0}
          positive={lowStock.length === 0}
        />
      </div>

      <div className="content-grid">
        <section className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h3>Financial Summary</h3>
              <p>Actual recorded daily and monthly figures</p>
            </div>
          </div>

          <div className="health-row">
            <span>Today's Revenue</span>
            <strong>{formatCurrency(daily.revenue)}</strong>
          </div>

          <div className="health-row">
            <span>Today's Expenses</span>
            <strong>{formatCurrency(daily.expenses)}</strong>
          </div>

          <div className="health-row">
            <span>Today's Net</span>
            <strong>{formatCurrency(daily.net_after_expenses)}</strong>
          </div>

          <div className="health-row">
            <span>This Month's Revenue</span>
            <strong>{formatCurrency(monthly.revenue)}</strong>
          </div>

          <div className="health-row">
            <span>This Month's Expenses</span>
            <strong>{formatCurrency(monthly.expenses)}</strong>
          </div>

          <div className="health-row">
            <span>This Month's Net</span>
            <strong>{formatCurrency(monthly.net_after_expenses)}</strong>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Business Health</h3>
              <p>Based on recorded business data</p>
            </div>
          </div>

          <div className="health-row">
            <span>Profitability</span>
            <strong className={netProfit >= 0 ? 'positive' : 'negative'}>
              {netProfit >= 0 ? 'Profitable' : 'Operating at a loss'}
            </strong>
          </div>

          <div className="health-row">
            <span>Inventory Records</span>
            <strong>{inventory.length} products</strong>
          </div>

          <div className="health-row">
            <span>Low Stock</span>
            <strong className={lowStock.length ? 'warning-text' : 'positive'}>
              {lowStock.length} items
            </strong>
          </div>

          <div className="health-row">
            <span>Recorded Sales Revenue</span>
            <strong>{formatCurrency(dashboard.total_revenue)}</strong>
          </div>
        </section>
      </div>

      <div className="content-grid lower-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Top Selling Products</h3>
              <p>Ranked by recorded units sold</p>
            </div>
          </div>

          {bestProducts.length > 0 ? (
            bestProducts.slice(0, 5).map((product) => (
              <ProductRow
                key={product.product_id}
                name={product.product_name}
                category={`${product.units_sold} units sold`}
                sales={formatCurrency(product.revenue)}
              />
            ))
          ) : (
            <p>No recorded product sales yet.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Inventory Watchlist</h3>
              <p>Products at or below reorder level</p>
            </div>
          </div>

          {lowStock.length > 0 ? (
            lowStock.slice(0, 5).map((item) => (
              <StockRow
                key={item.inventory_id}
                name={item.product_name}
                stock={`${item.quantity} units`}
              />
            ))
          ) : (
            <p>No low-stock products. Inventory looks good!</p>
          )}
        </section>
      </div>

      <p className="purchase-disclaimer">
        Financial totals include all recorded history. Gross profit is
        estimated using current product cost prices and may differ from
        historical purchase costs.
      </p>
    </>
  )
}

export default Overview
