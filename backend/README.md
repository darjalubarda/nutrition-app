# Nutrition Tracker - Backend

FastAPI backend service for the Nutrition Tracker application.

## Tech Stack

- **Framework:** FastAPI
- **Database:** MySQL 8.0+
- **ORM:** SQLAlchemy
- **Migrations:** Alembic
- **Authentication:** JWT (python-jose)
- **Testing:** pytest

## Setup

### Prerequisites

- Python 3.11+
- MySQL 8.0+
- Virtual environment tool (venv)

### Installation

1. Create and activate virtual environment:
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Create database:
```sql
CREATE DATABASE nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

5. Run migrations:
```bash
alembic upgrade head
```

6. (Optional) Seed database:
```bash
python scripts/seed_foods.py
```

### Running the Server

Development mode with auto-reload:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

- API Documentation: `http://localhost:8000/docs`
- Alternative docs: `http://localhost:8000/redoc`

## Development

### Database Migrations

Create a new migration:
```bash
alembic revision --autogenerate -m "description"
```

Apply migrations:
```bash
alembic upgrade head
```

Rollback one migration:
```bash
alembic downgrade -1
```

### Testing

Run all tests:
```bash
pytest
```

Run with coverage:
```bash
pytest --cov=app --cov-report=html
```

Run specific test file:
```bash
pytest tests/integration/test_meals.py
```

### Code Quality

Format code:
```bash
black app tests
```

Lint:
```bash
flake8 app tests
```

Type checking:
```bash
mypy app
```

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── v1/          # API endpoints
│   ├── core/            # Configuration
│   ├── db/              # Database connection
│   ├── models/          # SQLAlchemy models
│   ├── schemas/         # Pydantic schemas
│   └── services/        # Business logic
├── alembic/             # Database migrations
├── tests/
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
└── scripts/             # Utility scripts
```

## API Endpoints

See [design document](../docs/plans/2026-01-27-nutrition-tracker-design.md) for complete API specification.

### Main endpoint groups:
- `/api/v1/auth/` - Authentication
- `/api/v1/foods/` - Food catalog
- `/api/v1/meals/` - Meal tracking
- `/api/v1/goals/` - User goals
- `/api/v1/inventory/` - Pantry inventory
- `/api/v1/stats/` - Statistics

## Environment Variables

See `.env.example` for all configuration options.

Required variables:
- `DATABASE_URL` - MySQL connection string
- `SECRET_KEY` - JWT secret key
- `CORS_ORIGINS` - Allowed frontend origins

## Contributing

See [CLAUDE.md](../CLAUDE.md) for project guidelines and workflow.
