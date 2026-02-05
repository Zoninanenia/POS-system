# Intern - Software Engineer (Node.js) Assignment

## ✨ How to Run ✨

### Prerequisites!
- Node.js v18+
- PostgreSQL 14+

### Installation!

1.  **Clone this repository**
    ```bash
    git clone https://github.com/Zoninanenia/POS-system.git
    cd POS-system
    ```
2.  **Backend Setup**
    ```bash
    cd backend
    npm install
    Setup .env file (copy from .env.example) 
    # Ensure PostgreSQL is running and DATABASE_URL is correct
    npx prisma migrate dev --name init
    npx ts-node prisma/seed.ts # Mock data of Product and Discount
    npm test # Run unit tests to verify Order and Discount logic
    npm run dev # Start server on port 3000
    ```
3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm run dev # App opens at http://localhost:5173
    ```

### 🎟️ Discounts

The system supports Fixed Amount and Percentage based discounts.

| Code | Type | Value | Condition |
|------|------|-------|-----------|
| **WELCOME20** | Fixed Amount | -฿20 | No minimum (Great for testing low value orders) |
| **SAVE10** | Fixed Amount | -฿10 | Min Order ฿100 |
| **COFFEE5** | Percentage | -5% | Min Order ฿100 |
| **BIGSPENDER** | Percentage | -20% | Min Order ฿500 (Try adding many items!) |
| **EXPIRED** | Fixed Amount | -฿50 | **Expired** (Use to test error handling) |

> **Note:** Discount logic is handled in `backend/src/modules/discounts/discount.service.ts` using `Decimal.js` for precision.

## 🏗️ Design Decisions

### Tech Stack
*   **Node.js & Express:** **Assignment requirement**: "The codebase and system structure support long-term maintainability." So, Express was chosen because: It provides a lightweight structure for building RESTful APIs without enforcing complex architectural patterns.
*   **TypeScript:** Enforced throughout the project for static typing, which reduces runtime errors and improves code maintainability (self-documenting). It also easier for refactoring (Rename a field → TypeScript shows all places to update).
*   **Prisma ORM:** Prisma was chosen as the database ORM because it provides a type-safe database client and a clear schema definition. Prisma also supports transactions and migrations out of the box, which helps ensure atomic operations and data integrity when handling orders and financial records.
*   **PostgreSQL:** It is a relational database that provides full ACID compliance, which is essential for handling transactional data such as orders and payments where accuracy and data integrity are critical. PostgreSQL also offers excellent support for numerical precision, making it suitable for financial calculations when used together with precise data types (e.g., Decimal handling at the application layer).
*   **Decimal.js:** **Assignment requirement**: "Sales totals and financial calculations are always accurate." But, The Native JavaScript `number` (floating point) involves precision errors (e.g., `0.1 + 0.2 !== 0.3`). For a financial POS system, using `Decimal` ensures exact calculation of prices and discounts.
    * With Number: Might get ฿91.00000000000001 → Rounding errors accumulate
    * With Decimal: Always exact → No rounding errors ever

### Architecture
The backend follows a modular Service-Controller-Route pattern. Each feature is organized into its own module (e.g., Orders, Discounts, Products, Reports), where related logic is grouped together to improve readability and maintainability.
> When we need to create new module, just follow the same pattern. -> *Assignment requirement: "The codebase and system structure support long-term maintainability."*
*   **Route:** Defines API endpoints and maps HTTP requests to the corresponding controllers.
*   **Controller:** Handles HTTP requests/responses and input validation (using `zod`).
*   **Service:** Contains the core business logic (calculations, state transitions). **Database transactions (`prisma.$transaction`)** and report generation.
*   **Schema:** Uses Zod schemas to validate incoming request data before it reaches the service layer, preventing invalid data from entering the system.
*   **Utils:** Shared logic like Error Classes (`AppError`) and the Prisma Singleton.

### State Machine
Orders follow a strict state transition flow to prevent invalid operations (e.g., cancelling a completed order) Implementation in `order.service.ts`:
```
PENDING → CONFIRMED → PREPARING → READY → COMPLETED
   ↓          ↓           ↓          ↓
   └──────────┴───────────┴──────────┴──→ CANCELLED
```
1. Prevents Invalid Operations
    * Can't CANCELLED a COMPLETED order.
    * Can't go backwards (COMPLETED → PENDING).

2. Auditability -> ***Assignment requirement**: "When issues occur, the system helps identify the root cause quickly."*
    * Every state change is logged to order_logs table.
    * If an order is in wrong state, logs show who changed it and when.

### ⚖️ Which parts of the system you prioritized the most, and why?

1.Data Integrity & Accuracy
Because, Assignment explicitly states: "Sales totals and financial calculations are always accurate."
So, If the money calculations are wrong, the entire system is useless. Fix by:
* Used Decimal.js for all money calculations.
* Used PostgreSQL with DECIMAL(10,2) columns.
* Wrapped multi-step operations in database transactions.
* Added validation to prevent negative prices or quantities.
* Unit tests for Discount calculation and Order state transitions.

2.**Code Structure:** Modular and clean code, separate from the framework logic. because, *Assignment requirement: "The codebase and system structure support long-term maintainability."*

3.**Logging/Auditing:** `OrderLog` table tracks every status change for auditability. because, *Assignment requirement: "When issues occur, the system helps identify the root cause quickly."*

4.**Discount System:** Implemented Fixed Amount and Percentage based discounts. because, *Assignment requires: "Support discount calculation within orders"*

### Deprioritized
1.  **Frontend UI:** Implemented as a functional "Developer UI" using basic HTML/CSS.
2.  **Authentication:** Not included in MVP scope to focus on core business logic.
3.  **Complex Discount Rules:** Only implemented Percentage and Fixed Amount logic to save time.

## 📊 Reports
> Assignment requirement: "You may design the format and contents of the reports yourself and should explain why the chosen reports are valuable for real-world usage."

The reporting module is designed as a sales dashboard with date range filtering, providing both high-level business metrics and product-level insights.
The report consists of two main sections: summary metrics and popular items analysis.

### 1. Summary Metrics

The dashboard displays the following key metrics:

* **Total Revenue**
  Represents the total income within the selected date range.
  This is the most important indicator of business performance and allows store owners to quickly assess overall sales.

* **Total Orders**
  Shows the number of orders placed during the selected period.
  This helps evaluate customer activity and transaction volume.

* **Average Order Value (AOV)**
  Calculated as total revenue divided by the number of orders.
  This metric is valuable for understanding customer spending behavior and is commonly used in retail and e-commerce to measure business efficiency.

* **Total Discounts Given**
  Indicates how much revenue was reduced due to discounts.
  This allows business owners to evaluate the impact of discount strategies and promotions on profitability.

These metrics are grouped together to provide a quick executive-level overview of the business performance.

**For Restaurant Owners (Daily Monitoring)**

* Use case: "How much money did we make today?"
* Action: Compare to yesterday/last week to spot trends.
* Example: "Revenue down 20% today → Check if there's a local event affecting foot traffic."


**For Managers (Performance Tracking)**

* Use case: "Are we hitting monthly targets?"
* Action: Track progress toward revenue goals.
* Example: "15 days into month, ฿450,000 revenue → On track for ฿900,000 monthly goal."


**For Finance Team (Discount Impact Analysis)**

* Use case: "Are discounts hurting or helping revenue?"
* Metric: totalDiscountGiven / totalRevenue = discount rate
* Example: "Giving 15% in discounts but order count up 30% → Promotions are working!"


### 2. Popular Items Report

The report also includes a table of **popular items**, showing:

> * **Product name**
> * **Sold quantity**
> * **Revenue generated per product**

This section is valuable because it:

* Identifies best-selling products.
* Helps in inventory planning and restocking decisions.
* Supports business decisions such as promotions, pricing strategies, and product prioritization.

By combining quantity sold and revenue, the report avoids relying on a single metric and gives a more balanced view of product performance.

**For Inventory Management**
  * Use case: "What ingredients should we stock up on?"
  * Action: Order more supplies for popular items.
  * Example: "Iced Latte sells 450/month → Need 450 cups, 20kg coffee beans, 50L milk."

**For Menu Optimization**
  * Use case: "Which items should we promote/remove?"
  * Action: Promote best-sellers on menu covers, Consider removing items that sell <10 units/month.
  * Example: "Green Tea sells only 5/month → Remove to simplify kitchen operations."


**For Pricing Strategy**

  * Use case: "Can we increase prices without losing customers?"
  * Metric: totalRevenue / totalQuantitySold = average price
  * Example: "Croissant sells well at ฿30 → Test ฿35 price point to increase revenue."

**For Cross-Selling**

  * Use case: "What combos should we offer?"
  * Action: Bundle popular items together.
  * Example: "70% of Iced Latte buyers also buy Croissant → Create 'Coffee + Pastry' combo."


### 3. Date Range Filtering

All reports support filtering by a custom date range.
This enables:

* Daily, weekly, or monthly performance analysis.
* Comparison of different time periods.
* Seasonal or promotional campaign evaluation.

Date-based filtering reflects real-world POS usage, where business owners often need to analyze performance over specific periods.



## 📘 API Documentation

The API documentation is generated using **Swagger UI** and can be accessed via:

```
http://localhost:3000/api-docs/
```

This interactive interface allows users and developers to explore, test, and understand all available API endpoints directly from the browser.


### 📦 Products API

Provides full CRUD (Create, Read, Update, Delete) operations for managing products.

* Create a new product
* Retrieve all products
* Retrieve product details by ID
* Update existing products
* Delete products

This module supports basic product management required for a POS system.


### 🧾 Orders API

Handles the core transaction flow of the system.

Available operations include:

* **Create Order** (place an order with multiple items and optional discount code)
* **List Orders** (view all orders)
* **Get Order Detail** (view a specific order by ID)
* **Update Order Status** (e.g. PENDING → CONFIRMED → PREPARING → READY → COMPLETED)

This ensures that order processing follows a controlled and valid state transition.

### 📊 Reports API

Provides business insights through four main reports:

* **Sales Report** – total revenue and order count
* **Popular Items Report** – most sold products by quantity and revenue
* **Discount Usage Report** – summary of discounts applied
* **Daily Revenue Report** – revenue grouped by day

These reports help simulate real-world POS analytics for business decision-making.

### 🏷 Discounts Handling (Design Decision)

There is **no separate Discounts API** (e.g. create/edit discount endpoints).
For this MVP version, discount rules are **hardcoded in the service layer** based on predefined logic.

Therefore:

* There is **no Discounts section** in the API documentation.
* However, the **Create Order API** still accepts a `discountCode` field.
* Discount validation and calculation are handled internally in the Order/Discount service.

This approach simplifies the system while demonstrating discount logic and validation as part of order processing.

### 📦 Database Schema (ERD)

![ERD](image.png)

## 🔮 Future Improvements
>Assignment requirement: "If this system were used in production, which part you would choose to develop next, and for what reason."

1. **Security, User Roles, and Discount Management**
The system currently does not support authentication or role-based access. In a real-world POS system, different user roles such as cashier and manager should be introduced, with restricted access to sensitive features like order status management and reporting.
In addition, discount logic is currently hardcoded as part of the MVP design. This could be improved by introducing a dedicated discount management module backed by the database, allowing administrators to create, update, and expire discount rules dynamically without modifying source code.

2. **Inventory, Payments, and Data Consistency**
Inventory management could be added to track product stock levels and prevent overselling when multiple orders are created concurrently.
Payment handling could also be extended by simulating or integrating real payment methods and storing payment status and transaction references in the order records.
These features should be implemented using proper transactional control to ensure data consistency across orders, order items, and inventory updates.

3. **Reporting, Performance, and Scalability**
Reporting functionality could be expanded to support custom date ranges, profit analysis, and trend-based insights over time. Exporting reports to formats such as CSV or PDF would also make the system more practical for business use.
From a technical perspective, performance optimizations such as query indexing, pagination for large result sets, and caching frequently accessed reports could be introduced to improve scalability as data volume grows.

4. **Observability, Testing, and Maintainability**
The system could benefit from improved structured logging, error categorization, and health-check endpoints to support production readiness and easier debugging.
Test coverage could be expanded from unit tests to include integration tests for API endpoints and edge cases related to financial calculations and order state transitions, helping ensure long-term maintainability and correctness of the system.

## 🤖 AI Usage

I used AI tools including **ChatGPT**, **Gemini**, and **Claude** to assist me throughout the development of this project. Their usage can be summarized as follows:

* **ChatGPT and Gemini** were used as the primary tools for:

  * Consulting on system design and backend architecture.
  * Helping generate project structure and implementation plans.
  * Assisting in debugging errors and resolving runtime and logic issues.
  * Supporting test case design and unit test implementation.

* **Claude** was mainly used for:

  * Refining and organizing the README content to improve clarity and readability.
  * Translating and rewriting my original explanations (written in Thai) into clear and professional English.

* All code and suggestions generated by AI were **reviewed and validated manually** by me.

* For topics I was not familiar with, I further:

  * Asked AI for explanations and guidance.
  * Studied additional references and documentation related to those topics to ensure correct understanding and implementation.

This approach allowed me to use AI as a productivity and learning aid rather than a direct replacement for engineering judgment.


## 📝 License
This project is created for educational purposes as part of LINE MAN Wongnai Backend Intern Assignment.