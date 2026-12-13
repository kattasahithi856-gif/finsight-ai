
import { useState } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import { apiRequest } from '../services/api'

function formatDemand(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })
}

function Forecast() {
  const [storeId, setStoreId] = useState('1')
  const [itemId, setItemId] = useState('1')
  const [days, setDays] = useState('7')

  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generateForecast(event) {
    event.preventDefault()

    if (
      !Number.isInteger(Number(storeId)) ||
      !Number.isInteger(Number(itemId)) ||
      !Number.isInteger(Number(days)) ||
      Number(storeId) < 1 ||
      Number(storeId) > 10 ||
      Number(itemId) < 1 ||
      Number(itemId) > 50
    ) {
      setError('Please enter valid store and item IDs.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setForecast(null)

      const result = await apiRequest('/api/forecast', {
        method: 'POST',
        body: JSON.stringify({
          store_id: Number(storeId),
          item_id: Number(itemId),
          days: Number(days),
        }),
      })

      if (!Array.isArray(result?.predictions)) {
        throw new Error('Invalid forecast response received.')
      }

      setForecast(result)
    } catch (err) {
      setError(err.message || 'Unable to generate forecast.')
    } finally {
      setLoading(false)
    }
  }

  const predictions = forecast?.predictions || []

  const totalDemand = predictions.reduce(
    (total, item) =>
      total + Number(item.predicted_demand || 0),
    0
  )

  const averageDemand = predictions.length
    ? totalDemand / predictions.length
    : 0

  const peakDay = predictions.length
    ? predictions.reduce((highest, item) =>
        Number(item.predicted_demand) >
        Number(highest.predicted_demand)
          ? item
          : highest
      )
    : null

  const lowestDay = predictions.length
    ? predictions.reduce((lowest, item) =>
        Number(item.predicted_demand) <
        Number(lowest.predicted_demand)
          ? item
          : lowest
      )
    : null

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREDICTIVE INTELLIGENCE</p>
          <h1>Demand Forecast</h1>
          <p className="subheading">
            Anticipate future demand using your trained machine learning model.
          </p>
        </div>

        <span className="date-button">
          ML-powered forecast
        </span>
      </div>

      {/* Forecast Configuration */}
      <section className="panel forecast-main-panel">
        <div className="panel-heading">
          <div>
            <h3>Forecast Configuration</h3>
            <p>
              Choose the dataset store, item and prediction period.
            </p>
          </div>
        </div>

        <form
          onSubmit={generateForecast}
          className="inventory-filters"
        >
          <label>
            <span>Store ID</span>
            <input
              type="number"
              min="1"
              max="10"
              step="1"
              required
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
            />
          </label>

          <label>
            <span>Item ID</span>
            <input
              type="number"
              min="1"
              max="50"
              step="1"
              required
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
            />
          </label>

          <label>
            <span>Forecast Period</span>
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
            >
              <option value="1">1 day</option>
              <option value="3">3 days</option>
              <option value="5">5 days</option>
              <option value="7">7 days</option>
            </select>
          </label>

          <button
            type="submit"
            className="date-button"
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Generate Forecast'}
          </button>
        </form>

        <p className="subheading">
          Store IDs: 1–10. Item IDs: 1–50.
          At least 30 historical records are required for the selected
          store and item.
        </p>
      </section>

      {/* Errors */}
      {error && (
        <section className="panel">
          <h3 className="warning-text">Forecast unavailable</h3>
          <p>{error}</p>
          <p className="subheading">
            Check the backend ML model and historical dataset.
          </p>
        </section>
      )}

      {/* Forecast Results */}
      {forecast && (
        predictions.length > 0 ? (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Forecast Period</span>
                  <span className="stat-icon">◷</span>
                </div>
                <h2>{predictions.length} Days</h2>
                <p className="positive">Generated successfully</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Predicted Demand</span>
                  <span className="stat-icon">↗</span>
                </div>
                <h2>{formatDemand(totalDemand)} Units</h2>
                <p>Across forecast period</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Average Daily Demand</span>
                  <span className="stat-icon">∅</span>
                </div>
                <h2>{formatDemand(averageDemand)} Units</h2>
                <p>Per day</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Peak Demand</span>
                  <span className="stat-icon">↑</span>
                </div>
                <h2>
                  {formatDemand(peakDay?.predicted_demand)} Units
                </h2>
                <p>{peakDay?.date}</p>
              </div>
            </div>

            {/* Demand Trend */}
            <section className="panel forecast-main-panel">
              <div className="panel-heading">
                <div>
                  <h3>Predicted Demand Trend</h3>
                  <p>
                    Store {forecast.store_id} · Item {forecast.item_id}
                  </p>
                </div>
              </div>

              <div className="forecast-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={predictions}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 5,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      stroke="#293641"
                      strokeDasharray="4 4"
                    />

                    <XAxis
                      dataKey="date"
                      stroke="#82919e"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      stroke="#82919e"
                      allowDecimals={false}
                    />

                    <Tooltip
                      formatter={(value) => [
                        `${formatDemand(value)} units`,
                        'Predicted Demand',
                      ]}
                      contentStyle={{
                        background: '#17232e',
                        border: '1px solid #344450',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="predicted_demand"
                      name="Predicted Demand"
                      stroke="#35c9a7"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Forecast Insights */}
            <section className="panel forecast-main-panel">
              <div className="panel-heading">
                <div>
                  <h3>Forecast Insights</h3>
                  <p>Highlights from the generated predictions.</p>
                </div>
              </div>

              <div className="purchase-calculation-grid">
                <div className="calculation-item">
                  <span>Highest Demand Day</span>
                  <strong>{peakDay?.date}</strong>
                  <small>
                    {formatDemand(peakDay?.predicted_demand)} units
                  </small>
                </div>

                <div className="calculation-item">
                  <span>Lowest Demand Day</span>
                  <strong>{lowestDay?.date}</strong>
                  <small>
                    {formatDemand(lowestDay?.predicted_demand)} units
                  </small>
                </div>

                <div className="calculation-item">
                  <span>Average Daily Demand</span>
                  <strong>{formatDemand(averageDemand)} units</strong>
                </div>

                <div className="calculation-item">
                  <span>Total Forecast Demand</span>
                  <strong>{formatDemand(totalDemand)} units</strong>
                </div>
              </div>
            </section>

            {/* Daily Predictions */}
            <section className="panel forecast-products-panel">
              <div className="panel-heading">
                <div>
                  <h3>Daily Predictions</h3>
                  <p>Forecast values returned by the ML backend.</p>
                </div>

                <span className="inventory-count">
                  {predictions.length} predictions
                </span>
              </div>

              <div className="inventory-table-wrapper">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>DATE</th>
                      <th>STORE ID</th>
                      <th>ITEM ID</th>
                      <th>PREDICTED DEMAND</th>
                    </tr>
                  </thead>

                  <tbody>
                    {predictions.map((item, index) => (
                      <tr key={`${item.date}-${index}`}>
                        <td>{item.date}</td>
                        <td>{forecast.store_id}</td>
                        <td>{forecast.item_id}</td>
                        <td>
                          <strong>
                            {formatDemand(item.predicted_demand)} units
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <section className="panel">
            <h3>No predictions returned</h3>
            <p className="subheading">
              The model returned an empty forecast for this selection.
              Try another store or item.
            </p>
          </section>
        )
      )}

      <p className="purchase-disclaimer">
        Forecasts are model-generated estimates, not guaranteed sales.
        Store and item IDs refer to the ML training dataset and are not
        yet mapped to the business product catalogue. Predictions should
        be evaluated against actual sales before making purchase decisions.
      </p>
    </>
  )
}

export default Forecast
