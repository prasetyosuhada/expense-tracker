# Database Schema: Expense Tracker

**Version:** 0.1
**Status:** Draft

---

## 1. Introduction

This document outlines the detailed database schema for the Expense Tracker MVP. The database engine used is **PostgreSQL**.

---

## 2. Enums

To enforce data integrity at the database level, we will use a native PostgreSQL ENUM type for transaction and category types.

**Enum: `transaction_type_enum`**
- `expense`
- `income`

---

## 3. Tables

### 3.1. Table: `categories`

Stores user-defined and default categories used to classify transactions.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | Unique identifier (generated via `uuid4`). |
| `name` | `VARCHAR(100)` | `NOT NULL` | Name of the category (e.g., "Food", "Salary"). |
| `type` | `transaction_type_enum`| `NOT NULL` | The type of transactions this category allows. |
| `color` | `VARCHAR(7)` | `NULL` | Hex color code for UI charts (e.g., `#FF5733`). |
| `is_default` | `BOOLEAN` | `NOT NULL`, `DEFAULT false`| Indicates if the category is system-seeded. |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()`| Timestamp of creation. |

**Indexes:**
- Index on `type` for faster filtering if needed, though the table size might be small.

---

### 3.2. Table: `transactions`

Stores the actual income and expense records.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | Unique identifier (generated via `uuid4`). |
| `category_id` | `UUID` | `NOT NULL`, `FOREIGN KEY` | Refers to `categories.id`. `ON DELETE RESTRICT`. |
| `type` | `transaction_type_enum`| `NOT NULL` | Denormalized type for quick aggregation. |
| `amount` | `NUMERIC(12, 2)` | `NOT NULL`, `CHECK (amount > 0)` | The monetary value of the transaction. |
| `description` | `VARCHAR(255)` | `NULL` | Optional note for the transaction. |
| `transaction_date`| `DATE` | `NOT NULL` | The date the expense/income occurred. |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()`| Timestamp of creation. |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT NOW()`| Timestamp of last update. |

**Indexes:**
- Index on `transaction_date` (crucial for dashboard queries filtering by month/year).
- Index on `category_id` (crucial for join performance and category breakdowns).

**Constraints:**
- Application level (or DB trigger if preferred): Ensure `transactions.type` matches `categories.type` to prevent data mismatch (e.g., assigning an "income" transaction to a "Food (expense)" category).

---

## 4. Initial Seed Data (Default Categories)

Upon initialization, the system should populate the `categories` table with the following defaults (`is_default = true`):

### Expenses
1. **Food & Dining** (color: `#ef4444`)
2. **Transportation** (color: `#f97316`)
3. **Housing & Bills** (color: `#0ea5e9`)
4. **Entertainment** (color: `#8b5cf6`)
5. **Health & Personal Care** (color: `#10b981`)
6. **Shopping** (color: `#ec4899`)
7. **Miscellaneous** (color: `#64748b`)

### Incomes
1. **Salary** (color: `#22c55e`)
2. **Freelance/Business** (color: `#3b82f6`)
3. **Investments** (color: `#f59e0b`)
4. **Other Income** (color: `#94a3b8`)

*(Note: Users can edit colors or names, but `is_default` helps if we ever need to reset or identify system defaults.)*

---

## 5. Deletion Strategy

As mentioned in the PRD Open Questions:
- **Category Deletion**: When a category is deleted, if it is referenced by existing transactions, the database will raise an error due to the `ON DELETE RESTRICT` foreign key constraint. 
- **Application Logic**: The API should handle this by either:
  1. Blocking the deletion entirely and telling the user to reassign transactions first.
  2. Providing a soft-delete mechanism (adding `deleted_at` to `categories`). 
  *For this MVP, we will use option 1: Blocking deletion if transactions exist, as it keeps the data model simple.*
