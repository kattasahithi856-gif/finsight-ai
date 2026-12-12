
import { useEffect, useState } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'

import { StatCard } from '../components/Shared'

import {
  getDashboard,
  getSales,
  getExpenses,
  getProducts,
} from '../services/api'

const categoryColors = [
  '#35c9a7',
  '#7396df',
  '#e6b66d',
  '#a78bfa',
  '#e879a9',
  '#65b8d6',
]

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function Analytics() {
  const [dashboard, setDashboard] = useState(null)
  const [sales, setSales] = useState([])
  const [expenses, setExpenses] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true)
        setError('')

        const [
          dashboardData,
          salesData,
          expenseData,
          productData,
        ] = await Promise.all([
          getDashboard(),
          getSales(),
          getExpenses(),
          getProducts(),
        ])

        setDashboard(dashboardData)
        setSales(salesData)
        setExpenses(expenseData)
        setProducts(productData)
      } catch (err) {
        setError(err.message || 'Unable to load analytics.')
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [])

  if (loading) {
    return <div className="panel">Loading business analytics...</div>
  }

  if (error) {
    return (
      <section className="panel">
        <h3>Unable to load analytics</h3>
        <p>{error}</p>
        <p>Check that the backend is running.</p>
      </section>
    )
  }

  const productMap = Object.fromEntries(
    products.map((product) => [product.id, product])
  )

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + sale.quantity * sale.unit_price,
    0
  )

  const totalUnits = sales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  )

  const estimatedGrossProfit = sales.reduce((sum, sale) => {
    const product = productMap[sale.product_id]
    if (!product) return sum

    return sum + sale.quantity * (sale.unit_price - product.cost_price)
  }, 0)

  const averageSaleValue = sales.length
    ? totalRevenue / sales.length
    : 0

  // Build the last six calendar months from actual sales records.
  const now = new Date()
  const months = []

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)

    months.push({
      key: getMonthKey(date),
      month: date.toLocaleString('en-IN', { month: 'short' }),
      revenue: 0,
      profit: 0,
    })
  }

  const monthMap = Object.fromEntries(
    months.map((month) => [month.key, month])
  )

  sales.forEach((sale) => {
    const date = new Date(sale.sold_at)
    const month = monthMap[getMonthKey(date)]

    if (!month) return

    const product = productMap[sale.product_id]
    const revenue = sale.quantity * sale.unit_price
    const profit = product
      ? sale.quantity * (sale.unit_price - product.cost_price)
      : 0

    month.revenue += revenue
    month.profit += profit
  })

  // Category revenue from actual sales and product categories.
  const categoryMap = {}

  sales.forEach((sale) => {
    const product = productMap[sale.product_id]
    if (!product) return

    const category = product.category || 'General'

    categoryMap[category] =
      (categoryMap[category] || 0) +
      sale.quantity * sale.unit_price
  })

  const categoryData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Product revenue from actual sales.
  const productSales = {}

  sales.forEach((sale) => {
    const product = productMap[sale.product_id]
    if (!product) return

    productSales[product.id] =
      (productSales[product.id] || 0) +
      sale.quantity * sale.unit_price
  })

  const productData = Object.entries(productSales)
    .map(([id, revenue]) => ({
      name: productMap[id]?.name || 'Unknown product',
      sales: revenue,
    }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5)

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">BUSINESS INTELLIGENCE</p>
          <h1>Analytics</h1>
          <p className="subheading">
            Understand your sales, profitability and product performance.
          </p>
        </div>

        <span className="date-button">
          Last 6 months
        </span>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Sales"
          value={formatCurrency(totalRevenue)}
          change="Recorded sales revenue"
          positive
        />

        <StatCard
          title="Estimated Gross Profit"
          value={formatCurrency(estimatedGrossProfit)}
          change="Based on current product costs"
          positive={estimatedGrossProfit >= 0}
        />

        <StatCard
          title="Average Sale Value"
          value={formatCurrency(averageSaleValue)}
          change="Average per recorded sale"
          positive
        />

        <StatCard
          title="Units Sold"
          value={totalUnits.toLocaleString('en-IN')}
          change="Recorded units"
          positive
        />
      </div>

      <div className="analytics-grid">
        <section className="panel analytics-wide">
          <div className="panel-heading">
            <div>
              <h3>Revenue vs Estimated Gross Profit</h3>
              <p>Monthly performance from recorded sales</p>
            </div>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={months}>
                <CartesianGrid
                  stroke="#293641"
                  strokeDasharray="4 4"
                />

                <XAxis dataKey="month" stroke="#82919e" />
                <YAxis stroke="#82919e" />

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    background: '#17232e',
                    border: '1px solid #344450',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#35c9a7"
                  strokeWidth={3}
                  dot
                />

                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Estimated Gross Profit"
                  stroke="#7396df"
                  strokeWidth={3}
                  dot
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-revenue" />
              Revenue
            </span>

            <span>
              <i className="legend-profit" />
              Estimated Gross Profit
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Category Sales</h3>
              <p>Revenue contribution by category</p>
            </div>
          </div>

          <div className="analytics-chart">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={categoryColors[index % categoryColors.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      background: '#17232e',
                      border: '1px solid #344450',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p>No category sales recorded yet.</p>
            )}
          </div>

          <div className="category-legend">
            {categoryData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i
                    style={{
                      background: categoryColors[index % categoryColors.length],
                    }}
                  />
                  {item.name}
                </span>

                <strong>{formatCurrency(item.value)}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel analytics-products">
        <div className="panel-heading">
          <div>
            <h3>Product Performance</h3>
            <p>Top products ranked by recorded sales revenue</p>
          </div>
        </div>

        <div className="analytics-chart bar-chart">
          {productData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productData} layout="vertical">
                <CartesianGrid
                  stroke="#293641"
                  strokeDasharray="4 4"
                />

                <XAxis
                  type="number"
                  stroke="#82919e"
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#82919e"
                  width={105}
                />

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    background: '#17232e',
                    border: '1px solid #344450',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />

                <Bar
                  dataKey="sales"
                  name="Sales Revenue"
                  fill="#35c9a7"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No product sales recorded yet.</p>
          )}
        </div>
      </section>

      <p className="purchase-disclaimer">
        All figures use recorded sales and expenses. Estimated gross profit
        uses current product cost prices, not necessarily historical purchase
        costs. The monthly chart shows the last six calendar months.
      </p>
    </>
  )
}

export default Analytics
