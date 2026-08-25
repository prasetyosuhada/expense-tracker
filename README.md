# Expense Tracker

A simple, lightweight web application for logging daily expenses and incomes, categorized and presented with monthly visual summaries.

## 🚀 Tech Stack

- **Backend:** FastAPI (Python), Async SQLAlchemy, Alembic, Uvicorn
- **Database:** PostgreSQL
- **Frontend:** React, Vite, Recharts
- **Containerization:** Docker & Docker Compose

## 🛠️ Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) & Docker Compose installed on your system.

### Environment Setup

1. Copy `.env.example` to create your local `.env` file:
   ```bash
   cp .env.example .env
   ```
2. Adjust environment variables in `.env` if necessary.

### Running with Docker Compose

To start all services (PostgreSQL Database, FastAPI Backend, React Frontend):

```bash
docker-compose up --build
```

Access the application:
- **Frontend UI:** `http://localhost:5173`
- **Backend API Docs (Swagger):** `http://localhost:8000/docs`

## 📁 Project Structure

```text
expense-tracker/
├── docker-compose.yml
├── README.md
├── .env.example
├── docs/               # Product and Architecture Documentation
├── backend/            # FastAPI Application
└── frontend/           # React + Vite Application
```
