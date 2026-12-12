
import {
  StatCard,
  ProductRow,
  StockRow
} from '../components/Shared'

function Overview() {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">BUSINESS OVERVIEW</p>
          <h1>Good evening, Admin <span>✦</span></h1>
          <p className="subheading">
            Here's what's happening with your business today.
          </p>
        </div>

        <button className="date-button">
          Last 30 days⌄
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Revenue"
          value="₹2,48,500"
          change="+12.8%"
          positive
        />

        <StatCard
          title="Total Expenses"
          value="₹1,42,800"
          change="+4.2%"
        />

        <StatCard
          title="Net Profit"
          value="₹1,05,700"
          change="+18.6%"
          positive
        />

        <StatCard
          title="Low Stock Items"
          value="08"
          change="Needs attention"
          warning
        />
      </div>

      <div className="content-grid">

        <section className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h3>Revenue & Profit</h3>
              <p>Financial performance over time</p>
            </div>

            <button className="select-button">
              This month⌄
            </button>
          </div>

          <div className="chart-placeholder">

            <div className="chart-y-labels">
              <span>₹80k</span>
              <span>₹60k</span>
              <span>₹40k</span>
              <span>₹20k</span>
              <span>₹0</span>
            </div>

            <svg
              viewBox="0 0 600 220"
              preserveAspectRatio="none"
            >
              {[20, 65, 110, 155, 200].map(y => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="600"
                  y2={y}
                  className="grid-line"
                />
              ))}

              <polyline
                points="0,160 75,125 150,140 225,85 300,105 375,55 450,75 525,25 600,45"
                className="revenue-line"
              />

              <polyline
                points="0,190 75,165 150,175 225,140 300,150 375,115 450,130 525,90 600,105"
                className="profit-line"
              />
            </svg>

          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-revenue" />
              Revenue
            </span>

            <span>
              <i className="legend-profit" />
              Profit
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Business Health</h3>
              <p>Current performance snapshot</p>
            </div>
          </div>

          <div className="health-score">
            <div className="score-ring">
              <strong>82</strong>
              <small>/100</small>
            </div>

            <div>
              <strong>Healthy performance</strong>
              <p>Your business is performing well.</p>
            </div>
          </div>

          <div className="health-row">
            <span>Profitability</span>
            <strong>Good</strong>
          </div>

          <div className="health-row">
            <span>Inventory</span>
            <strong className="warning-text">
              Attention
            </strong>
          </div>

          <div className="health-row">
            <span>Sales growth</span>
            <strong>Strong</strong>
          </div>
        </section>

      </div>

      <div className="content-grid lower-grid">

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Top Selling Products</h3>
              <p>Your best performers</p>
            </div>

            <button className="text-button">
              View all →
            </button>
          </div>

          <ProductRow
            name="Basmati Rice 5kg"
            category="Groceries"
            sales="₹24,500"
          />

          <ProductRow
            name="Sunflower Oil 1L"
            category="Cooking essentials"
            sales="₹18,200"
          />

          <ProductRow
            name="Sugar 1kg"
            category="Groceries"
            sales="₹14,800"
          />
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Inventory Watchlist</h3>
              <p>Products that need attention</p>
            </div>

            <button className="text-button">
              View inventory →
            </button>
          </div>

          <StockRow
            name="Toor Dal 1kg"
            stock="4 units"
          />

          <StockRow
            name="Milk 500ml"
            stock="6 units"
          />

          <StockRow
            name="Tea Powder 250g"
            stock="8 units"
          />
        </section>

      </div>
    </>
  )
}

export default Overview
