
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

const revenueData = [
  { month: 'Jul', revenue: 42000, profit: 12000 },
  { month: 'Aug', revenue: 51000, profit: 16000 },
  { month: 'Sep', revenue: 47000, profit: 14000 },
  { month: 'Oct', revenue: 62000, profit: 21000 },
  { month: 'Nov', revenue: 58000, profit: 19000 },
  { month: 'Dec', revenue: 78000, profit: 28000 },
]

const categoryData = [
  { name: 'Groceries', value: 40 },
  { name: 'Dairy', value: 25 },
  { name: 'Beverages', value: 20 },
  { name: 'Others', value: 15 },
]

const productData = [
  { name: 'Basmati Rice', sales: 24500 },
  { name: 'Sunflower Oil', sales: 18200 },
  { name: 'Sugar', sales: 14800 },
  { name: 'Toor Dal', sales: 11200 },
]

const categoryColors = [
  '#35c9a7',
  '#7396df',
  '#e6b66d',
  '#a78bfa',
]

function Analytics() {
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

        <button className="date-button">
          Last 6 months⌄
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Sales"
          value="₹3,38,000"
          change="+14.2%"
          positive
        />

        <StatCard
          title="Gross Profit"
          value="₹1,10,000"
          change="+11.5%"
          positive
        />

        <StatCard
          title="Average Order Value"
          value="₹485"
          change="+6.8%"
          positive
        />

        <StatCard
          title="Units Sold"
          value="2,840"
          change="+9.3%"
          positive
        />
      </div>

      <div className="analytics-grid">

        {/* Revenue vs Profit */}

        <section className="panel analytics-wide">
          <div className="panel-heading">
            <div>
              <h3>Revenue vs Profit</h3>
              <p>Monthly financial performance</p>
            </div>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid
                  stroke="#293641"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="month"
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

                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#35c9a7"
                  strokeWidth={3}
                  dot={false}
                />

                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#7396df"
                  strokeWidth={3}
                  dot={false}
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
              Profit
            </span>
          </div>
        </section>

        {/* Category Sales */}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Category Sales</h3>
              <p>Sales contribution by category</p>
            </div>
          </div>

          <div className="analytics-chart">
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
                      fill={categoryColors[index]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: '#17232e',
                    border: '1px solid #344450',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="category-legend">
            {categoryData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i
                    style={{
                      background: categoryColors[index],
                    }}
                  />
                  {item.name}
                </span>

                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Product Performance */}

      <section className="panel analytics-products">
        <div className="panel-heading">
          <div>
            <h3>Product Performance</h3>
            <p>Top products ranked by sales revenue</p>
          </div>
        </div>

        <div className="analytics-chart bar-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={productData}
              layout="vertical"
            >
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
                contentStyle={{
                  background: '#17232e',
                  border: '1px solid #344450',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />

              <Bar
                dataKey="sales"
                name="Sales"
                fill="#35c9a7"
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

    </>
  )
}

export default Analytics
