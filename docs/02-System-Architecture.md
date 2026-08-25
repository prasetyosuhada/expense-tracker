# System Architecture: Expense Tracker

**Version:** 0.1
**Status:** Draft

---

## 1. Introduction

This document outlines the system architecture and technical design for the **Expense Tracker MVP**. The application is designed to be a lightweight, single-user system deployed locally via Docker Compose.

---

## 2. High-Level Architecture

The system follows a standard 3-tier architecture:

1. **Presentation Layer (Frontend):** A Single Page Application (SPA) built with React and Vite, responsible for UI rendering, state management, and user interaction.
2. **Application Layer (Backend API):** A RESTful API built with FastAPI that processes business logic, handles data validation, and communicates with the database.
3. **Data Layer (Database):** A PostgreSQL relational database to persist user categories and transaction records.

These three tiers will be containerized and orchestrated using Docker Compose to ensure consistency across development and production/local deployment environments.

```mermaid
graph TD
    Client[Web Browser] -->|HTTP / REST| Frontend[Frontend Container<br>React + Vite]
    Frontend -->|HTTP / REST| Backend[Backend Container<br>FastAPI + Uvicorn]
    Backend -->|Async SQLAlchemy| DB[(Database Container<br>PostgreSQL)]
```

---

## 3. Technology Stack

- **Frontend:**
  - Framework: React.js
  - Build Tool: Vite
  - Styling: Vanilla CSS (or preferred lightweight framework if needed)
  - Data Visualization: Recharts
- **Backend:**
  - Framework: FastAPI (Python)
  - Dependency Management: `uv`
  - ASGI Server: Uvicorn
  - ORM: SQLAlchemy (Async)
  - Migrations: Alembic
- **Database:**
  - Engine: PostgreSQL
- **Infrastructure:**
  - Containerization: Docker & Docker Compose

---

## 4. Component Design

### 4.1. Frontend Components
- **API Client:** Handles HTTP requests to the Backend API (using `fetch` or `axios`).
- **Pages/Views:**
  - `Dashboard`: Displays monthly summaries, charts (pie for category breakdown, line/bar for trends).
  - `Transactions`: Renders the data table, filters, and CRUD forms (modals).
  - `Categories`: Renders category management and CRUD forms.

### 4.2. Backend Components
- **Routers (`routers/`):** Define the API endpoints for `/transactions`, `/categories`, and `/dashboard`.
- **Schemas (`schemas/`):** Pydantic models for request validation and response serialization.
- **CRUD Operations (`crud/`):** Functions encapsulating database queries (SQLAlchemy).
- **Models (`models/`):** SQLAlchemy ORM representations of the database tables.
- **Database Module (`db.py`):** Handles connection pooling and session management.

---

## 5. Database Architecture (Data Model)

The MVP data model is intentionally simple, consisting of two main entities: `Category` and `Transaction`.

```mermaid
erDiagram
    CATEGORY {
        uuid id PK
        string name
        string type "enum: expense, income"
        string color "nullable"
        boolean is_default
        datetime created_at
    }
    TRANSACTION {
        uuid id PK
        uuid category_id FK
        string type "enum: expense, income"
        decimal amount
        string description "nullable"
        date transaction_date
        datetime created_at
        datetime updated_at
    }

    CATEGORY ||--o{ TRANSACTION : "has many"
```

*Note: The `type` field is duplicated on `Transaction` to simplify and optimize analytical queries (like dashboard aggregations) without requiring table joins in every query, while keeping application-level validation consistent.*

---

## 6. Project Directory Structure

```text
expense-tracker/
├── docker-compose.yml          # Orchestrates FE, BE, and DB services
├── README.md                   # Setup and run instructions
├── docs/                       # Project documentation
│   ├── 01-PRD.md
│   └── 02-System-Architecture.md
├── backend/                    # FastAPI application
│   ├── pyproject.toml          # uv dependencies
│   ├── alembic.ini             # Migration config
│   ├── alembic/                # Migration scripts
│   ├── app/
│   │   ├── main.py             # FastAPI application instance
│   │   ├── db.py               # Database connection
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── crud/               # Database operations
│   │   └── routers/            # API route definitions
│   └── Dockerfile              # Backend container build instructions
└── frontend/                   # React application
    ├── package.json
    ├── vite.config.js
    ├── src/
    │   ├── App.jsx             # Main React component & Router
    │   ├── api/                # API communication functions
    │   ├── components/         # Reusable UI components
    │   └── pages/              # View components (Dashboard, etc.)
    └── Dockerfile              # Frontend container build instructions
```

---

## 7. Deployment Strategy (Local)

The application relies on `docker-compose.yml` for isolated execution. 
- **`db` service:** Runs the official PostgreSQL image. Data will be persisted using a named Docker volume.
- **`backend` service:** Builds from the `backend/Dockerfile`. Exposes the FastAPI server on port 8000. It depends on the `db` service.
- **`frontend` service:** Builds from the `frontend/Dockerfile`. In development mode, it uses Vite's dev server with hot module replacement (HMR), exposing port 5173. It includes a proxy configuration to route `/api` requests to the `backend` service.

On initial startup, database migrations (`alembic upgrade head`) and default category seeding will be executed to initialize the schema.
