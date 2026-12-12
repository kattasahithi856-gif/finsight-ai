
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from 'recharts'

const forecastData = [
  { day: 'Mon', actual: 42, predicted: 46 },
  { day: 'Tue', actual: 48, predicted: 51 },
  { day: 'Wed', actual: 45, predicted: 49 },
  { day: 'Thu', actual: 55, predicted: 58 },
  { day: 'Fri', actual: 62, predicted: 65 },
  { day: 'Sat', actual: 70, predicted: 76 },
  { day: 'Sun', actual: 65, predicted: 72 },
]

const productForecasts = [
  {
    name: 'Basmati Rice 5kg',
    currentStock: 45,
    predictedDemand: 32,
    recommendedStock: 40,
    risk: 'Low',
  },
  {
    name: 'Sunflower Oil 1L',
    currentStock: 28,
    predictedDemand: 35,
    recommendedStock: 40,
    risk: 'Medium',
  },
  {
    name: 'Toor Dal 1kg',
    currentStock: 4,
    predictedDemand: 25,
    recommendedStock: 30,
    risk: 'High',
  },
  {
    name: 'Milk 500ml',
    currentStock: 6,
    predictedDemand: 42,
    recommendedStock: 45,
    risk: 'High',
  },
  {
    name: 'Sugar 1kg',
    currentStock: 18,
    predictedDemand: 20,
    recommendedStock: 25,
    risk: 'Medium',
  },
]

function Forecast() {
  const highRisk = productForecasts.filter(
    (item) => item.risk === 'High'
  ).length

  const totalDemand = productForecasts.reduce(
    (total, item) => total + item.predictedDemand,
    0
  )

  return (
    <>
      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">PREDICTIVE INTELLIGENCE</p>
          <h1>Demand Forecast</h1>
          <p className="subheading">
            Anticipate customer demand and plan your inventory ahead.
          </p>
        </div>

        <button className="date-button">
          Next 7 Days⌄
        </button>
      </div>

      {/* Forecast Summary */}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Forecast Period</span>
            <span className="stat-icon">◷</span>
          </div>
          <h2>7 Days</h2>
          <p className="positive">Upcoming period</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Predicted Demand</span>
            <span className="stat-icon">↗</span>
          </div>
          <h2>{totalDemand} Units</h2>
          <p className="positive">Across listed products</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>High Risk Products</span>
            <span className="stat-icon">!</span>
          </div>
          <h2>{highRisk}</h2>
          <p className="warning-text">Require attention</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Forecast Status</span>
            <span className="stat-icon">◉</span>
          </div>
          <h2>Sample</h2>
          <p className="warning-text">Demo predictions</p>
        </div>

      </div>

      {/* Forecast Chart */}

      <section className="panel forecast-main-panel">
        <div className="panel-heading">
          <div>
            <h3>Demand Trend</h3>
            <p>Actual sales compared with predicted demand</p>
          </div>
        </div>

        <div className="forecast-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastData}>
              <CartesianGrid
                stroke="#293641"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="day"
                stroke="#82919e"
              />

              <YAxis stroke="#82919e" />

              <Tooltip
                contentStyle={{
                  background: '#17232e',
                  border: '1px solid #344450',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="actual"
                name="Actual Sales"
                stroke="#7396df"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted Demand"
                stroke="#35c9a7"
                strokeWidth={3}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Product Forecast Chart */}

      <section className="panel forecast-products-panel">
        <div className="panel-heading">
          <div>
            <h3>Product Demand Forecast</h3>
            <p>Predicted demand for individual products</p>
          </div>
        </div>

        <div className="forecast-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productForecasts}>
              <CartesianGrid
                stroke="#293641"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="name"
                stroke="#82919e"
                tick={{ fontSize: 11 }}
                interval={0}
              />

              <YAxis stroke="#82919e" />

              <Tooltip
                contentStyle={{
                  background: '#17232e',
                  border: '1px solid #344450',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />

              <Legend />

              <Bar
                dataKey="predictedDemand"
                name="Predicted Demand"
                fill="#35c9a7"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="currentStock"
                name="Current Stock"
                fill="#7396df"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Product Forecast Table */}

      <section className="panel forecast-table-panel">

        <div className="panel-heading">
          <div>
            <h3>Product-wise Forecast</h3>
            <p>Understand upcoming demand and stock risks.</p>
          </div>
        </div>

        <div className="forecast-table-wrapper">
          <table className="forecast-table">

            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CURRENT STOCK</th>
                <th>PREDICTED DEMAND</th>
                <th>RECOMMENDED STOCK</th>
                <th>RISK LEVEL</th>
              </tr>
            </thead>

            <tbody>
              {productForecasts.map((product) => (
                <tr key={product.name}>

                  <td>
                    <strong>{product.name}</strong>
                  </td>

                  <td>{product.currentStock} units</td>

                  <td>{product.predictedDemand} units</td>

                  <td>{product.recommendedStock} units</td>

                  <td>
                    <span
                      className={`forecast-risk ${
                        product.risk === 'High'
                          ? 'risk-high'
                          : product.risk === 'Medium'
                          ? 'risk-medium'
                          : 'risk-low'
                      }`}
                    >
                      {product.risk} Risk
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>

      {/* Forecast Insight */}

      <section className="panel forecast-insight">
        <div>
          <p className="eyebrow">FORECAST INSIGHT</p>
          <h3>Products requiring attention</h3>
          <p>
            Toor Dal and Milk currently have high predicted
            demand risk based on the sample forecast.
            Review their stock before the next replenishment cycle.
          </p>
        </div>
      </section>

    </>
  )
}

export default Forecast
