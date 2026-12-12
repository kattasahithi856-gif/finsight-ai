
export function StatCard({ title, value, change, positive, warning }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className="stat-icon">₹</span>
      </div>

      <h2>{value}</h2>

      <p className={
        warning ? 'warning-text' :
        positive ? 'positive' : 'negative'
      }>
        {warning ? '● ' : positive ? '↗ ' : '↘ '}
        {change}
      </p>
    </div>
  )
}

export function ProductRow({ name, category, sales }) {
  return (
    <div className="product-row">
      <div className="product-icon">▣</div>

      <div className="product-details">
        <strong>{name}</strong>
        <small>{category}</small>
      </div>

      <strong>{sales}</strong>
    </div>
  )
}

export function StockRow({ name, stock }) {
  return (
    <div className="stock-row">
      <div>
        <strong>{name}</strong>
        <small>Current stock: {stock}</small>
      </div>

      <span className="stock-badge">Low stock</span>
    </div>
  )
}
