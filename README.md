# POS System MVP (Backend Intern Assignment)

This project is a Proof of Concept (POC) for a Point of Sale (POS) system, designed to demonstrate backend engineering skills, including system architecture, data integrity, and maintainability.

## 🚀 How to Run

### Prerequisites
- Node.js v18+
- PostgreSQL 14+
- npm

### Installation

1.  **Clone the repository**
2.  **Backend Setup**
    ```bash
    cd backend
    npm install
    # Setup .env file (copy from .env.example)
    # Ensure PostgreSQL is running and DATABASE_URL is correct
    npx prisma migrate dev --name init
    npx ts-node prisma/seed.ts # <--- Run this to seed the database
    npm test # Run unit tests to verify logic
    npm run dev # Start server on port 3000
    ```
3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm run dev # Start React app
    ```

## 🏗️ Design Decisions

### Tech Stack
*   **Node.js & Express:** Chosen for their lightweight nature and vast ecosystem, allowing for rapid development of RESTful APIs.
*   **TypeScript:** Enforced throughout the project for static typing, which reduces runtime errors and improves code maintainability (self-documenting).
*   **Prisma ORM:** Selected for its strong type-safety integration with TypeScript and intuitive schema definition.
*   **PostgreSQL:** Used for its **ACID compliance**, which is critical for financial transactions (Orders).
*   **Decimal.js:** **Crucial Decision.** Native JavaScript `number` (floating point) involves precision errors (e.g., `0.1 + 0.2 !== 0.3`). For a financial POS system, using `Decimal` ensures exact calculation of prices and discounts.

### Architecture
The backend follows a modular Service-Controller-Route pattern:
*   **Controller:** Handles HTTP requests/responses and input validation (using `zod`).
*   **Service:** Contains the core business logic (calculations, state transitions). **Database transactions (`prisma.$transaction`)** are handled here to ensure data consistency (e.g., creating an order and its items must happen atomically).
*   **Utils:** Shared logic like Error Classes (`AppError`) and the Prisma Singleton.

### State Machine
Orders follow a strict state transition flow to prevent invalid operations (e.g., cancelling a completed order):
`PENDING` -> `CONFIRMED` -> `PREPARING` -> `READY` -> `COMPLETED`
(All states except `COMPLETED` can transition to `CANCELLED`)

### ⚖️ Prioritization

### 🎟️ Promotions & Discounts (Try these codes!)

The system supports Fixed Amount and Percentage based discounts.

| Code | Type | Value | Condition |
|------|------|-------|-----------|
| **WELCOME20** | Fixed Amount | -฿20 | No minimum (Great for testing low value orders) |
| **SAVE10** | Fixed Amount | -฿10 | Min Order ฿100 |
| **COFFEE5** | Percentage | -5% | Min Order ฿100 |
| **BIGSPENDER** | Percentage | -20% | Min Order ฿500 (Try adding many items!) |
| **EXPIRED** | Fixed Amount | -฿50 | **Expired** (Use to test error handling) |

> **Note:** Discount logic is handled in `backend/src/modules/discounts/discount.service.ts` using `Decimal.js` for precision.

### High Priority (Implemented)
1.  **Data Integrity:** Use of Transactions and `Decimal` types.
2.  **Correctness:** Unit tests for Discount calculation and Order state transitions.
3.  **Code Structure:** Modular and clean code, separate from the framework logic.
4.  **Logging/Auditing:** `OrderLog` table tracks every status change for auditability.

### Deprioritized (Trade-offs)
1.  **Frontend UI:** Implemented as a functional "Developer UI" using basic HTML/CSS without a component library (Ant Design was removed per request).
2.  **Authentication:** Not included in MVP scope to focus on core business logic.
3.  **Complex Discount Rules:** Only implemented Percentage and Fixed Amount logic.

## 📊 Reports
*   **Sales Summary:** Aggregates revenue and order counts.
*   **Popular Items:** Uses **Raw SQL** to efficiently group and sort order items from completed orders.
*   **Discount Usage:** Tracks how often codes are used and the total amount discounted.
*   **Daily Revenue:** Revenue grouped by day (required by assignment).

## 📘 API Documentation

### Orders

**POST /api/orders** - Create a new order
```json
{
  "items": [
    { "productName": "Coffee", "quantity": 2, "price": 45.50 },
    { "productName": "Cake", "quantity": 1, "price": 120.00 }
  ],
  "discountCode": "SAVE10"
}
```
Response: `{ "success": true, "data": { "id": "...", "finalPrice": "189.45", ... } }`

**GET /api/orders** - List all orders (supports `?status=COMPLETED`)

**GET /api/orders/:id** - Get order details with items and logs

**PATCH /api/orders/:id/status** - Update order status
```json
{ "status": "COMPLETED" }
```

### Reports

**GET /api/reports/sales-summary** - Total revenue, order count, average value
Query params: `?startDate=2024-01-01&endDate=2024-12-31`

**GET /api/reports/daily-revenue** - Revenue grouped by day
Query params: `?startDate=2024-01-01&endDate=2024-12-31`

**GET /api/reports/popular-items** - Top selling products
Query params: `?limit=10`

**GET /api/reports/discount-usage** - Discount code usage statistics

## 🔮 Future Improvements
1.  **Authentication (JWT):** Secure the API for staff/admin use.
2.  **Rate Limiting:** Protect API from abuse.
3.  **Inventory Management:** Deduct stock when orders are confirmed.
4.  **WebSocket:** Real-time updates for the Kitchen Display System (KDS).