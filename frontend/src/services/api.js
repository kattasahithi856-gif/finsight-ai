
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://finsight-ai-aqrd.onrender.com'
// Reusable function to communicate with the backend
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail || `API Error: ${response.status}`
    )
  }

  return data
}

// Dashboard
export const getDashboard = () =>
  apiRequest('/api/dashboard')

// Products
export const getProducts = () =>
  apiRequest('/api/products')

export const addProduct = (product) =>
  apiRequest('/api/products', {
    method: 'POST',
    body: JSON.stringify(product),
  })

// Inventory
export const getInventory = () =>
  apiRequest('/api/inventory')

export const getLowStock = () =>
  apiRequest('/api/inventory/low-stock')

// Receive new stock
export const receiveStock = (
  productId,
  quantity,
  unitCost,
  supplierId
) => {
  const params = new URLSearchParams({
    quantity: String(quantity),
    unit_cost: String(unitCost),
  })

  if (supplierId) {
    params.append('supplier_id', String(supplierId))
  }

  return apiRequest(
    `/api/inventory/${productId}/receive?${params.toString()}`,
    {
      method: 'POST',
    }
  )
}

// Sales
export const getSales = () =>
  apiRequest('/api/sales')

export const addSale = (sale) =>
  apiRequest('/api/sales', {
    method: 'POST',
    body: JSON.stringify(sale),
  })

// Expenses
export const getExpenses = () =>
  apiRequest('/api/expenses', {
    method: 'GET',
  })

export const addExpense = (expense) =>
  apiRequest('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(expense),
  })

// Purchase Planner
export const analysePurchase = (purchaseData) =>
  apiRequest('/api/purchase/analyse', {
    method: 'POST',
    body: JSON.stringify(purchaseData),
  })

// Suppliers
export const getSuppliers = () =>
  apiRequest('/api/suppliers')

export const compareSuppliers = (comparisonData) =>
  apiRequest('/api/suppliers/compare', {
    method: 'POST',
    body: JSON.stringify(comparisonData),
  })

// Add a product offer for a supplier
export const addSupplierProduct = (supplierId, offerData) =>
  apiRequest(`/api/suppliers/${supplierId}/products`, {
    method: 'POST',
    body: JSON.stringify(offerData),
  })

// Get products offered by a supplier
export const getSupplierProducts = (supplierId) =>
  apiRequest(`/api/suppliers/${supplierId}/products`)
