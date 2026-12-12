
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

function Forecast() {
  const [storeId, setStoreId] = useState('1')
  const [itemId, setItemId] = useState('1')
  const [days, setDays] = useState('7')

  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generateForecast(event) {
    event.preventDefault()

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

      setForecast(result)
    } catch (err) {
      setError(err.message || 'Unable to generate forecast.')
    } finally {
      setLoading(false)
    }
  }

  const predictions = forecast?.predictions || []

  const totalDemand = predictions.reduce(
    (total, item) => total + item.predicted_demand,
    0
  )

  const averageDemand = predictions.length
    ? totalDemand / predictions.length
    : 0

  const peakDay = predictions.length
    ? predictions.reduce((highest, item) =>
        item.predicted_demand > highest.predicted_demand
          ? item
          : highest
      )
    : null

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREDICTIVE INTELLIGENCE</p>
          <h1>Demand Forecast</h1>
          <p className="subheading">
            Generate demand predictions using the trained ML model.
          </p>
        </div>

        <span className="date-button">
          ML-powered forecast
        </span>
      </div>

      <section className="panel forecast-main-panel">
        <div className="panel-heading">
          <div>
            <h3>Forecast Configuration</h3>
            <p>
              Select a store, item and prediction period.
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
          Store IDs: 1–10. Item IDs: 1–50. The model requires at least
          30 historical records for the selected store and item.
        </p>
      </section>

      {error && (
        <section className="panel">
          <h3 className="warning-text">Forecast unavailable</h3>
          <p>{error}</p>
          <p className="subheading">
            Check that the trained model and historical dataset are
            available in the backend ML folder.
          </p>
        </section>
      )}

      {forecast && (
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
              <h2>{totalDemand} Units</h2>
              <p className="positive">Across forecast period</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Average Daily Demand</span>
                <span className="stat-icon">∅</span>
              </div>
              <h2>{averageDemand.toFixed(1)} Units</h2>
              <p>Per day</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Peak Demand</span>
                <span className="stat-icon">!</span>
              </div>
              <h2>{peakDay?.predicted_demand || 0} Units</h2>
              <p>{peakDay?.date || 'No prediction'}</p>
            </div>
          </div>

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
                <LineChart data={predictions}>
                  <CartesianGrid
                    stroke="#293641"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="date"
                    stroke="#82919e"
                  />

                  <YAxis
                    stroke="#82919e"
                    allowDecimals={false}
                  />

                  <Tooltip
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
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel forecast-products-panel">
            <div className="panel-heading">
              <div>
                <h3>Daily Predictions</h3>
                <p>Forecast values returned by the ML backend.</p>
              </div>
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
                  {predictions.map((item) => (
                    <tr key={item.date}>
                      <td>{item.date}</td>
                      <td>{forecast.store_id}</td>
                      <td>{forecast.item_id}</td>
                      <td>
                        <strong>{item.predicted_demand} units</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="purchase-disclaimer">
            These are model-generated demand estimates, not guaranteed
            sales. Store and item IDs refer to the ML training dataset
            and are not yet mapped to the business product catalogue.
          </p>
        </>
      )}
    </>
  )
}

export default Forecast
