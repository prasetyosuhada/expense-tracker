# API Specification: Expense Tracker

**Version:** 0.1
**Status:** Draft

---

## 1. Overview

This document defines the RESTful API endpoints for the Expense Tracker MVP. The backend is built using FastAPI.

**Base URL:** `/api`
**Content-Type:** `application/json`

### Standard Response Formats
- **Success (200/201):** Returns the requested JSON object or an array of objects.
- **Error (400/404/422/500):** 
  ```json
  {
    "detail": "Error message description"
  }
  ```

---

## 2. Categories API

### 2.1. List Categories
- **Endpoint:** `GET /categories`
- **Description:** Retrieve a list of all categories.
- **Response (200 OK):**
  ```json
  [
    {
      "id": "uuid",
      "name": "Food",
      "type": "expense",
      "color": "#ef4444",
      "is_default": true,
      "created_at": "2026-08-01T12:00:00Z"
    }
  ]
  ```

### 2.2. Create Category
- **Endpoint:** `POST /categories`
- **Request Body:**
  ```json
  {
    "name": "Subscriptions",
    "type": "expense",
    "color": "#123456"
  }
  ```
- **Response (201 Created):** Returns the created Category object.

### 2.3. Update Category
- **Endpoint:** `PUT /categories/{id}`
- **Request Body:**
  ```json
  {
    "name": "Food & Dining",
    "color": "#ff0000"
  }
  ```
- **Response (200 OK):** Returns the updated Category object.

### 2.4. Delete Category
- **Endpoint:** `DELETE /categories/{id}`
- **Description:** Deletes a category. Will return an error if transactions are still linked to this category.
- **Response (204 No Content)**
- **Error (400 Bad Request):** If category is still in use.

---

## 3. Transactions API

### 3.1. List Transactions
- **Endpoint:** `GET /transactions`
- **Query Parameters (Optional):**
  - `start_date` (YYYY-MM-DD)
  - `end_date` (YYYY-MM-DD)
  - `category_id` (UUID)
  - `type` (expense | income)
  - `sort_by` (date | amount)
  - `sort_order` (asc | desc) - Default: desc (newest first)
- **Response (200 OK):**
  ```json
  [
    {
      "id": "uuid",
      "category_id": "uuid",
      "category_name": "Food",
      "type": "expense",
      "amount": 150.50,
      "description": "Lunch at cafe",
      "transaction_date": "2026-08-03",
      "created_at": "2026-08-03T12:00:00Z"
    }
  ]
  ```

### 3.2. Get Transaction Detail
- **Endpoint:** `GET /transactions/{id}`
- **Response (200 OK):** Returns a single Transaction object.
- **Error (404 Not Found):** If transaction doesn't exist.

### 3.3. Create Transaction
- **Endpoint:** `POST /transactions`
- **Request Body:**
  ```json
  {
    "category_id": "uuid",
    "type": "expense",
    "amount": 150.50,
    "description": "Lunch at cafe",
    "transaction_date": "2026-08-03"
  }
  ```
- **Response (201 Created):** Returns the created Transaction object.

### 3.4. Update Transaction
- **Endpoint:** `PUT /transactions/{id}`
- **Request Body:** (All fields optional, updates only provided fields)
  ```json
  {
    "amount": 160.00,
    "description": "Lunch and coffee"
  }
  ```
- **Response (200 OK):** Returns the updated Transaction object.

### 3.5. Delete Transaction
- **Endpoint:** `DELETE /transactions/{id}`
- **Response (204 No Content)**

### 3.6. Export Transactions
- **Endpoint:** `GET /transactions/export`
- **Query Parameters:** Same as `GET /transactions`
- **Response (200 OK):** Returns a `text/csv` file download.

---

## 4. Dashboard API

### 4.1. Monthly Summary
- **Endpoint:** `GET /dashboard/summary`
- **Query Parameters:**
  - `month` (1-12, default: current month)
  - `year` (YYYY, default: current year)
- **Response (200 OK):**
  ```json
  {
    "total_income": 5000.00,
    "total_expense": 2100.00,
    "net_balance": 2900.00
  }
  ```

### 4.2. Expense Breakdown by Category
- **Endpoint:** `GET /dashboard/by-category`
- **Query Parameters:**
  - `month` (1-12, default: current month)
  - `year` (YYYY, default: current year)
- **Description:** Only returns aggregations for `expense` type transactions.
- **Response (200 OK):**
  ```json
  [
    {
      "category_id": "uuid",
      "category_name": "Food",
      "color": "#ef4444",
      "total_amount": 800.00
    },
    {
      "category_id": "uuid",
      "category_name": "Housing & Bills",
      "color": "#0ea5e9",
      "total_amount": 1300.00
    }
  ]
  ```

### 4.3. Monthly Trend
- **Endpoint:** `GET /dashboard/trend`
- **Query Parameters:**
  - `months` (Integer, default: 6) - Number of past months to retrieve.
- **Response (200 OK):**
  ```json
  [
    {
      "month": "2026-03",
      "total_income": 5000.00,
      "total_expense": 4100.00
    },
    {
      "month": "2026-04",
      "total_income": 5000.00,
      "total_expense": 3800.00
    }
  ]
  ```
