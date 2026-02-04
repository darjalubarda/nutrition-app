# Nutrition Tracker

A comprehensive nutrition tracking application for small groups (family/friends) to manage food inventory, log meals, and monitor daily nutritional intake.

## Features

- **User Management:** Registration and authentication for family/friends
- **Food Catalog:** Pre-populated database of common foods + custom food entries
- **Meal Tracking:** Log meals with multiple ingredients and quantities
- **Daily Goals:** Set and track daily calorie and macro targets (protein, carbs, fats)
- **Pantry Inventory:** Track what's available in your kitchen
- **Meal Sharing:** Share meals with others in your group
- **Statistics:** Daily and weekly views of nutritional intake

## Tech Stack

### Backend
- **Framework:** FastAPI (Python)
- **Database:** MySQL 8.0+
- **ORM:** SQLAlchemy
- **Migrations:** Alembic
- **Authentication:** JWT (python-jose)
- **Testing:** pytest

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State:** TanStack Query + Zustand
- **Forms:** React Hook Form
- **Router:** React Router v6
- **Testing:** Vitest + React Testing Library

## Project Structure

```
nutrition-tracker/
├── backend/                 # FastAPI backend service
│   ├── app/                # Application code
│   │   ├── api/           # API endpoints
│   │   ├── core/          # Configuration
│   │   ├── db/            # Database setup
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   └── services/      # Business logic
│   ├── alembic/           # Database migrations
│   ├── tests/             # Backend tests
│   └── README.md          # Backend documentation
│
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── services/      # API services
│   │   ├── hooks/         # Custom hooks
│   │   ├── stores/        # Zustand stores
│   │   └── utils/         # Utilities
│   └── README.md          # Frontend documentation
│
├── docs/                   # Documentation
│   └── plans/             # Design documents
│
├── CLAUDE.md              # Project guidelines
└── README.md              # This file
```

## Quick Start

### Prerequisites

**Backend:**
- Python 3.11+
- MySQL 8.0+
- pip and virtualenv

**Frontend:**
- Node.js 18+
- npm 10+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nutrition-tracker
```

2. Set up backend:
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your configuration

# Create database
mysql -u root -p
> CREATE DATABASE nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
> EXIT;

# Run migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload
```

Backend API will be available at `http://localhost:8000`

3. Set up frontend (new terminal):
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with API URL

# Start dev server
npm run dev
```

Frontend will be available at `http://localhost:5173`

## Development

### Backend Development

Run tests:
```bash
cd backend
pytest
```

Create migration:
```bash
alembic revision --autogenerate -m "description"
```

Apply migrations:
```bash
alembic upgrade head
```

Format code:
```bash
black app tests
```

### Frontend Development

Run tests:
```bash
cd frontend
npm test
```

Build for production:
```bash
npm run build
```

Lint:
```bash
npm run lint
```

## API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Database Schema

### Core Tables
- **users** - User accounts
- **foods** - Food catalog (seeded + custom)
- **meals** - Meal records
- **meal_items** - Foods in each meal
- **user_goals** - Daily nutrition targets
- **user_inventory** - Pantry tracking

See [design document](docs/plans/2026-01-27-nutrition-tracker-design.md) for complete schema.

## Contributing

### Workflow

1. Create a feature branch:
```bash
git checkout -b feature/description
```

2. Make changes and commit:
```bash
git add .
git commit -m "feat: Description of changes"
```

3. Push and create PR:
```bash
git push origin feature/description
```

See [CLAUDE.md](CLAUDE.md) for detailed guidelines.

### Commit Convention

Use conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Code refactoring
- `docs:` - Documentation only
- `test:` - Test additions
- `chore:` - Maintenance tasks

## Documentation

- **Project Guidelines:** [CLAUDE.md](CLAUDE.md)
- **Design Document:** [docs/plans/2026-01-27-nutrition-tracker-design.md](docs/plans/2026-01-27-nutrition-tracker-design.md)
- **Backend Docs:** [backend/README.md](backend/README.md)
- **Frontend Docs:** [frontend/README.md](frontend/README.md)

## Testing

### Backend Tests
```bash
cd backend
pytest --cov=app --cov-report=html
```

Target: 80% coverage

### Frontend Tests
```bash
cd frontend
npm run test:coverage
```

Target: 70% coverage

## Deployment

### Backend
- Recommended: AWS, Azure, or DigitalOcean
- Use Gunicorn + Nginx
- Managed MySQL (AWS RDS, PlanetScale)

### Frontend
- Recommended: Vercel, Netlify, or S3+CloudFront
- Build: `npm run build`
- Deploy `dist/` directory

## Security

- Never commit `.env` files
- Store secrets server-side only
- Use strong JWT secrets
- Validate all user input
- Implement rate limiting
- Keep dependencies updated

## License

[Specify license here]

## Support

For issues or questions, please refer to:
- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)
- [Design Document](docs/plans/2026-01-27-nutrition-tracker-design.md)

---

**Status:** ✅ Project scaffolding complete, ready for implementation
