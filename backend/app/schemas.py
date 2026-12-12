"""Pydantic request and response schemas for the API."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(default="General", min_length=1, max_length=80)
    cost_price: float = Field(ge=0)
    selling_price: float = Field(ge=0)
    reorder_level: int = Field(default=5, ge=0)


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    category: str | None = Field(default=None, min_length=1, max_length=80)
    cost_price: float | None = Field(default=None, ge=0)
    selling_price: float | None = Field(default=None, ge=0)
    reorder_level: int | None = Field(default=None, ge=0)


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    cost_price: float
    selling_price: float
    reorder_level: int
    created_at: datetime


class InventoryUpdate(BaseModel):
    quantity: int = Field(ge=0)


class InventoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    quantity: int
    updated_at: datetime


class SaleCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)
    unit_price: float | None = Field(default=None, ge=0)


class SaleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    quantity: int
    unit_price: float
    sold_at: datetime


class ExpenseCreate(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    category: str = Field(default="General", min_length=1, max_length=80)
    amount: float = Field(gt=0)
    incurred_at: datetime | None = None


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str
    category: str
    amount: float
    incurred_at: datetime


class SupplierCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    location: str = Field(min_length=1, max_length=160)
    contact_info: str | None = Field(default=None, max_length=200)


class SupplierResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    location: str
    contact_info: str | None
    created_at: datetime


class SupplierProductCreate(BaseModel):
    product_id: int = Field(gt=0)
    unit_price: float = Field(ge=0)
    minimum_order_quantity: int = Field(default=1, ge=1)


class PurchaseAnalysisRequest(BaseModel):
    product_id: int = Field(gt=0)
    predicted_demand: int = Field(ge=0)
    current_stock: int = Field(ge=0)
    safety_stock: int = Field(default=0, ge=0)
    purchase_price: float = Field(gt=0)
    selling_price: float = Field(ge=0)
    budget: float = Field(ge=0)
    minimum_order_quantity: int = Field(default=1, ge=1)


class PurchaseAnalysisResponse(BaseModel):
    product_id: int
    required_stock: int
    required_quantity: int
    affordable_quantity: int
    recommended_quantity: int
    minimum_order_quantity: int
    total_investment: float
    expected_sales_revenue: float
    estimated_gross_profit: float
    profit_margin_percent: float
    roi_percent: float
    remaining_budget: float
    recommendation: str
    assumptions: list[str]


class SupplierComparisonRequest(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)
    budget: float = Field(ge=0)
    location: str | None = Field(default=None, max_length=160)


class SupplierOfferResponse(BaseModel):
    supplier_id: int
    supplier_name: str
    location: str
    unit_price: float
    minimum_order_quantity: int
    requested_quantity: int
    recommended_quantity: int
    total_cost: float
    within_budget: bool
    meets_moq: bool
    recommendation: str


class DashboardSummary(BaseModel):
    total_revenue: float
    total_expenses: float
    estimated_gross_profit: float
    net_profit_after_expenses: float
    best_selling_products: list[dict]
    slow_moving_products: list[dict]
    daily_summary: dict
    monthly_summary: dict
    assumptions: list[str]

class ForecastRequest(BaseModel):
    store_id: int = Field(ge=1, le=10)
    item_id: int = Field(ge=1, le=50)
    days: int = Field(default=7, ge=1, le=7)


class ForecastDayResponse(BaseModel):
    date: str
    predicted_demand: int


class ForecastResponse(BaseModel):
    store_id: int
    item_id: int
    predictions: list[ForecastDayResponse]    