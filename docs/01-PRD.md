# PRD: Expense Tracker

**Version:** 0.1
**Date:** August 3, 2026
**Status:** Draft

---

## 1. Overview

A simple web application for logging expenses (and optionally income) on a daily basis, grouped by category, with a monthly visual summary. Built for personal use, with a lean MVP focus: fast entry, clear categories, and easy-to-read reports.

## 2. Problem Statement

Personal need to:
- Log day-to-day expenses without hassle, without enterprise-level features that aren't needed (multi-bank accounts, auto-sync, etc.).
- Understand spending patterns by category and by month through visuals.
- Keep a data history that can be exported for other purposes (e.g., a yearly recap).

## 3. Target User

Single-user (personal use). No need for multi-tenancy or collaboration (e.g., shared family budget) in the MVP.

## 4. Goals & Success Criteria

- User can log a transaction (expense/income) quickly, ideally in under 10 seconds per entry.
- User can view an expense breakdown by category and by month in chart form.
- User can export transaction data to CSV.
- The application runs stably in a local Docker Compose environment.

---

## 5. Core Features (MVP)

### 5.1 Transaction Management
- Create, read, update, delete transactions
- Fields: amount, type (expense/income), category, description/note (optional), date
- List transactions with filters: date range, category, type (expense/income)
- Sort by date or amount

### 5.2 Category Management
- Create, read, update, delete custom categories (e.g., Food, Transport, Entertainment, Bills, Salary)
- Default categories are seeded on initial setup; user can add/edit/delete their own
- Each category has an implicit type (expense or income) so aggregation doesn't get mixed up

### 5.3 Monthly Summary & Chart
- Total expense & income per month
- Expense breakdown by category (pie/bar chart) for the current month
- Monthly spending trend (line/bar chart, last several months)
- Net balance (income - expense) per month

### 5.4 Export
- Export transactions (respecting active filters) to a CSV file

### 5.5 Basic Navigation
- Pages: Dashboard (summary + chart), Transactions (list + CRUD), Categories (manage)
- No multi-user authentication needed in MVP (single-user, optional simple password gate)

---

## 6. Nice to Have (Post-MVP)

- Budget per category with alerts when approaching/exceeding the limit
- Recurring transactions (e.g., monthly bills auto-logged)
- Multi-currency support
- Receipt photo/attachment per transaction
- Advanced filtering & search (e.g., keyword search in description)
- Dark mode
- Multi-user with full authentication (JWT/session) for shared budgets

---

## 7. Data Model (Rough Draft)

```
Category
- id
- name
- type (enum: expense, income)
- color (nullable, for chart UI)
- is_default (boolean)
- created_at

Transaction
- id
- category_id (FK -> Category)
- type (enum: expense, income)
- amount (decimal)
- description (nullable)
- transaction_date (date)
- created_at
- updated_at
```

Note: `type` is stored on both `Category` and `Transaction` to keep validation consistent (an expense transaction can't use an income-type category), and to keep aggregation queries simple without excessive joins.

---

## 8. API Contract (Outline)

```
Transactions
GET    /api/transactions              -> list transactions (query filters: start_date, end_date, category_id, type, sort)
POST   /api/transactions              -> create transaction
GET    /api/transactions/{id}         -> transaction detail
PUT    /api/transactions/{id}         -> update transaction
DELETE /api/transactions/{id}         -> delete transaction
GET    /api/transactions/export       -> export CSV (with the same query filters)

Categories
GET    /api/categories                -> list categories
POST   /api/categories                -> create category
PUT    /api/categories/{id}           -> update category
DELETE /api/categories/{id}           -> delete category (guard: fail if still used by transactions, or reassign)

Dashboard
GET    /api/dashboard/summary         -> total income/expense for current month, net balance
GET    /api/dashboard/by-category     -> expense breakdown by category (query: month, year)
GET    /api/dashboard/trend           -> monthly trend data (query: number of past months)
```

---

## 9. Tech Stack

Consistent with the setup already used in the reconai project:

- **Backend:** FastAPI + `uv` for dependency management, `uvicorn` as ASGI server
- **Database:** PostgreSQL
- **Frontend:** React + Vite
- **Containerization:** Docker Compose (services: db, backend, frontend)
- **ORM:** SQLAlchemy (async) + Alembic for migrations — *suggested, adjust if there's a different preference*
- **Chart library (FE):** Recharts (for category pie chart & monthly trend)

## 10. Project Structure (Suggested)

```
expense-tracker/
├── docker-compose.yml
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   ├── crud/
│   │   └── db.py
│   ├── alembic/
│   └── pyproject.toml
└── frontend/
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── api/
    │   └── App.jsx
    └── vite.config.js
```

---

## 11. Out of Scope (MVP)

- Multi-user & full authentication
- Budget/limit per category & alerts
- Automatic recurring transactions
- Multi-currency support
- Bank/e-wallet integration (open banking API, etc.)
- Native mobile app

---

## 12. Open Questions

- Does the MVP need a simple password gate, or will the app only be deployed for local/private access?
- Will amounts be stored in a single currency only (e.g., IDR), or should multi-currency be anticipated from the start (even though the feature itself is post-MVP)?
- For a category that's deleted but still has related transactions — should those transactions be deleted too, reassigned to an "Uncategorized" category, or should the category deletion be blocked?

---

## 13. Milestone Breakdown

1. **Setup:** Docker Compose skeleton (db + backend + frontend), initial migration, seed default categories
2. **Backend Category API:** category CRUD
3. **Backend Transaction API:** transaction CRUD + filter/sort
4. **Backend Dashboard API:** summary, by-category, trend endpoints
5. **Frontend Transactions Page:** list, create, edit, delete, filter UI
6. **Frontend Categories Page:** list, create, edit, delete
7. **Frontend Dashboard:** summary card + pie chart + trend chart
8. **CSV Export:** endpoint + download button on FE
9. **Polish:** form validation, error handling, loading states