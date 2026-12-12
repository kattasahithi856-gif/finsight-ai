"""Create sample business data for local development."""

from app.database import SessionLocal, create_tables
from app.models import Expense, Inventory, Product, Sale, Supplier, SupplierProduct


def seed_sample_data() -> None:
    """Insert sample products, stock, sales, expenses, and supplier offers."""
    create_tables()
    db = SessionLocal()

    try:
        if db.query(Product).first() is not None:
            print("Sample data was not added: products already exist.")
            return

        notebook = Product(
            name="Notebook",
            category="Stationery",
            cost_price=30.00,
            selling_price=45.00,
            reorder_level=10,
        )
        pen = Product(
            name="Ballpoint Pen",
            category="Stationery",
            cost_price=5.00,
            selling_price=10.00,
            reorder_level=20,
        )
        db.add_all([notebook, pen])
        db.flush()

        db.add_all(
            [
                Inventory(product_id=notebook.id, quantity=8),
                Inventory(product_id=pen.id, quantity=50),
            ]
        )

        supplier = Supplier(
            name="Central Wholesale",
            location="Central Market",
            contact_info="Sample supplier",
        )
        db.add(supplier)
        db.flush()

        db.add_all(
            [
                SupplierProduct(
                    supplier_id=supplier.id,
                    product_id=notebook.id,
                    unit_price=28.00,
                    minimum_order_quantity=5,
                ),
                SupplierProduct(
                    supplier_id=supplier.id,
                    product_id=pen.id,
                    unit_price=4.50,
                    minimum_order_quantity=10,
                ),
                Sale(product_id=notebook.id, quantity=4, unit_price=45.00),
                Sale(product_id=pen.id, quantity=12, unit_price=10.00),
                Expense(
                    description="Sample shop electricity bill",
                    category="Utilities",
                    amount=250.00,
                ),
            ]
        )

        db.commit()
        print("Sample data added: 2 products, 1 supplier, 2 sales, and 1 expense.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_sample_data()