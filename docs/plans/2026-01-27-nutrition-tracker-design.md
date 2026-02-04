# Nutrition Tracker App - Design Document

**Date:** 2026-01-27
**Status:** Approved
**Tech Stack:** FastAPI + MySQL + Alembic (Backend) | React + Vite + TanStack Query + Tailwind (Frontend)

---

## Overview

A nutrition tracking application for small groups (family/friends) that allows users to maintain a food database, track meals, monitor daily calorie/macro intake, and manage pantry inventory. Users can set personal nutrition goals and optionally share meals with others in the group.

### Key Features
- User registration and authentication
- Food catalog (seeded + custom foods)
- Meal logging with macro tracking
- Daily calorie and macro goals with progress tracking
- Pantry inventory management
- Meal sharing between users
- Daily and weekly statistics

---

## User Requirements

- **Target Audience:** Small groups (family/friends) with open registration
- **Core Tracking:** Basic macros only (calories, protein, carbs, fats)
- **Data Sharing:** Personal tracking with optional meal sharing
- **Food Database:** Pre-populated with common foods + user custom additions
- **Meal Creation:** Simple quantity-based (pick foods, specify amounts)
- **Inventory:** Track food quantities in pantry
- **Goals:** Set daily targets with visual progress indicators
- **History:** Clean daily view with weekly/monthly summary stats

---

## Architecture Approach

**Selected:** Simple Relational Architecture

### Why This Approach?
- Clean normalized database structure
- Straightforward REST API matching data model
- Good performance for read/write patterns
- Easy to understand and maintain
- Fits tech stack perfectly (MySQL + FastAPI)
- No over-engineering for MVP requirements

### Alternatives Considered
- **Event-Sourced:** Too complex, overkill for this use case
- **Document-Oriented:** Not ideal with MySQL, harder to query

---

## Database Schema

### Users Table
```sql
users
├── id (PK)
├── email (unique)
├── username
├── password_hash
├── created_at
└── updated_at
```

Simple user model with email-based authentication.

### Foods Table
```sql
foods
├── id (PK)
├── name
├── brand (nullable)
├── serving_size (decimal)
├── serving_unit (varchar: "g", "ml", "piece")
├── calories_per_serving (decimal)
├── protein_per_serving (decimal)
├── carbs_per_serving (decimal)
├── fats_per_serving (decimal)
├── created_by_user_id (FK to users, nullable)
├── is_public (boolean)
├── created_at
└── updated_at
```

**Notes:**
- Seeded foods: `created_by_user_id = NULL`, `is_public = true`
- Custom foods: `created_by_user_id = user_id`, `is_public = false` by default
- All nutrients stored per serving size for consistent calculations

### Meals Table
```sql
meals
├── id (PK)
├── user_id (FK to users)
├── name
├── meal_date (date)
├── meal_time (time, nullable)
├── notes (text, nullable)
├── is_shared (boolean)
├── created_at
└── updated_at
```

Container for meal tracking. `is_shared` controls visibility to other users.

### MealItems Table
```sql
meal_items
├── id (PK)
├── meal_id (FK to meals)
├── food_id (FK to foods)
├── quantity (decimal - number of servings)
├── calories (decimal - calculated snapshot)
├── protein (decimal - calculated snapshot)
├── carbs (decimal - calculated snapshot)
└── fats (decimal - calculated snapshot)
```

**Notes:**
- Denormalized macros stored for historical accuracy
- If food nutritional data changes later, past meals remain unchanged
- Calculation: `quantity * [macro]_per_serving`

### UserGoals Table
```sql
user_goals
├── id (PK)
├── user_id (FK to users, unique)
├── daily_calories_target (decimal, nullable)
├── daily_protein_target (decimal, nullable)
├── daily_carbs_target (decimal, nullable)
├── daily_fats_target (decimal, nullable)
└── updated_at
```

One-to-one with users. Goals are optional (nullable fields).

### UserInventory Table
```sql
user_inventory
├── id (PK)
├── user_id (FK to users)
├── food_id (FK to foods)
├── quantity (decimal)
├── unit (varchar)
└── updated_at

UNIQUE(user_id, food_id)
```

Tracks current pantry inventory. Users manually update quantities.

---

## Backend API Design

**Base URL:** `/api/v1/`

### Authentication Endpoints (`/auth/`)
- `POST /register` - Create new user account
- `POST /login` - Returns JWT token
- `POST /logout` - Invalidate token (optional)
- `GET /me` - Get current user info

### Foods Endpoints (`/foods/`)
- `GET /` - List all accessible foods (public + user's custom), with pagination and search
- `GET /{id}` - Get specific food details
- `POST /` - Create custom food
- `PUT /{id}` - Update custom food (authorization: created_by_user_id matches)
- `DELETE /{id}` - Delete custom food (authorization: created_by_user_id matches)

### Meals Endpoints (`/meals/`)
- `GET /` - List user's meals (query params: start_date, end_date)
- `GET /{id}` - Get meal details with all items
- `POST /` - Create new meal with items
- `PUT /{id}` - Update meal (authorization: user_id matches)
- `DELETE /{id}` - Delete meal (authorization: user_id matches)
- `GET /shared` - List shared meals from other users
- `POST /{id}/copy` - Copy a shared meal to user's history

### Goals Endpoints (`/goals/`)
- `GET /` - Get current user's goals
- `PUT /` - Update goals (upsert)

### Inventory Endpoints (`/inventory/`)
- `GET /` - List user's inventory
- `POST /` - Add item to inventory
- `PUT /{id}` - Update quantity (authorization: user_id matches)
- `DELETE /{id}` - Remove from inventory (authorization: user_id matches)

### Stats Endpoints (`/stats/`)
- `GET /daily?date=YYYY-MM-DD` - Daily totals and goal progress
- `GET /weekly?start_date=YYYY-MM-DD` - Weekly summary (7 days)

---

## Data Flow Examples

### Meal Logging Flow
1. User clicks "Add Meal" on dashboard
2. MealForm component loads, searches foods: `GET /api/v1/foods?search=chicken`
3. User selects foods and enters quantities (e.g., 1.5 servings)
4. Frontend calculates preview totals: `quantity * calories_per_serving`
5. User submits → `POST /api/v1/meals` with meal data and items array
6. Backend creates Meal record, then MealItems with calculated macros stored
7. Returns created meal
8. Frontend invalidates TanStack Query cache, dashboard refreshes

### Daily Stats Calculation
Backend endpoint `GET /api/v1/stats/daily?date=2026-01-27`:
- Query all meals for user on specified date
- Sum all MealItems: calories, protein, carbs, fats
- Fetch UserGoals for that user
- Return:
  ```json
  {
    "consumed": { "calories": 1850, "protein": 120, "carbs": 180, "fats": 65 },
    "goals": { "calories": 2000, "protein": 150, "carbs": 200, "fats": 70 },
    "percentage": { "calories": 92.5, "protein": 80, "carbs": 90, "fats": 92.8 }
  }
  ```

### Shared Meal Copy Flow
1. User browses `GET /api/v1/meals/shared` (meals where is_shared=true, user_id != current_user)
2. Clicks "Copy to My Meals" on a meal
3. Frontend calls `POST /api/v1/meals/{id}/copy`
4. Backend:
   - Creates new Meal for current user with today's date
   - Copies all MealItems with same food_id, quantity, and calculated macros
5. Returns new meal
6. Frontend redirects to dashboard showing copied meal

---

## Frontend Architecture

### Tech Stack
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** TanStack Query (server state) + Zustand/Context (auth state)
- **Forms:** React Hook Form
- **Routing:** React Router

### Main Pages (Routes)
- `/login` - Authentication page
- `/register` - User registration page
- `/dashboard` - Today's overview with quick meal logging (default/home)
- `/meals` - Meal history with date picker/calendar
- `/foods` - Browse and manage food catalog
- `/inventory` - Manage pantry inventory
- `/goals` - Set daily nutrition targets
- `/shared` - Browse meals shared by others

### Key Components

**Dashboard Page:**
- Progress bars for calories/protein/carbs/fats vs goals
- List of today's logged meals with totals
- Quick "Add Meal" button
- Mini calendar to jump to other dates

**MealForm Component:**
- Meal name input
- Date/time picker
- Food search/selector (autocomplete)
- For each selected food: quantity input with unit
- Live calculation showing total macros
- "Share this meal" checkbox
- Save/Cancel buttons

**FoodCatalog Component:**
- Searchable/filterable table/grid of foods
- Shows public foods + user's custom foods
- Displays: name, brand, serving size, macros
- "Add Custom Food" button → opens FoodForm modal

**InventoryManager Component:**
- List of pantry items with quantities
- Search/filter foods to add
- Quantity adjustment controls
- Delete button for each item

**ProgressBar Component:**
- Visual progress bar with percentage
- Color coding: green (on track), yellow (approaching), red (exceeded)
- Shows: consumed / goal

### State Management Strategy
- **TanStack Query:** All server data (foods, meals, goals, inventory, stats)
- **Zustand/Context:** Minimal global state (current user, auth token)
- **React Hook Form:** Local form state
- **URL State:** Date selection for meal history

---

## Error Handling and Validation

### Backend Validation (Pydantic)
All API inputs validated via Pydantic schemas:
- Email format on registration
- Positive numbers for quantities, calories, macros
- Date ranges (can't log meals in far future)
- Food serving_size > 0
- Meal must have at least one item

### Error Response Format
```json
{
  "detail": "Human readable message",
  "error_code": "FOOD_NOT_FOUND",
  "field": "food_id"
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Validation error
- `401` - Not authenticated
- `403` - Forbidden (authorization failure)
- `404` - Resource not found
- `422` - Unprocessable entity (Pydantic validation)
- `500` - Internal server error

### Frontend Error Handling
- TanStack Query automatic loading/error states
- Form validation with React Hook Form before submission
- Toast notifications for success/error feedback
- Network errors: "Unable to connect, please try again"
- Validation errors: Display under specific form fields
- Global error boundary for uncaught errors

### Authorization Rules
- Users can only view/edit their own meals, inventory, goals
- Users can view public foods + their own custom foods
- Users can view shared meals from others (read-only)
- Users can only edit/delete custom foods they created
- Backend enforces all authorization checks

---

## Testing Strategy

### Backend Testing (pytest)

**Unit Tests:**
- Service layer functions (macro calculations, goal progress)
- Validation logic (Pydantic schemas)
- Utility functions (date handling, unit conversions)
- **Target:** 80% coverage minimum

**Integration Tests:**
- All API endpoints with test database
- Authentication flow end-to-end
- Meal creation with multiple items
- Sharing and copying meals
- Authorization checks (user can't edit others' data)
- Use fixtures for test users and seed data

**Test Structure:**
```
backend/tests/
├── unit/
│   ├── test_calculations.py
│   └── test_validators.py
└── integration/
    ├── test_auth.py
    ├── test_meals.py
    ├── test_foods.py
    ├── test_inventory.py
    └── test_goals.py
```

### Frontend Testing (Vitest + RTL)

**Component Tests:**
- MealForm: adding foods, calculating totals, form validation
- FoodCatalog: search and filtering
- ProgressBar: visual goal tracking
- InventoryManager: CRUD operations
- **Target:** 70% coverage minimum

**Integration Tests:**
- Critical user flows (login → add meal → view dashboard)
- Form submission and error handling
- Mock API responses with MSW (Mock Service Worker)

### Manual Testing Checklist
- Test on Chrome, Firefox, Safari
- Mobile responsive design
- All CRUD operations
- Share and copy meals between two test users
- Goal progress calculations accuracy
- Inventory quantity updates
- Search and filter functionality

---

## Deployment and Setup

### Database Seeding

Create Alembic migration or seed script to populate initial foods (~50-100 common items):

**Categories:**
- **Proteins:** Chicken breast, eggs, salmon, tofu, protein powder, ground beef
- **Carbs:** Rice (white/brown), pasta, bread, oats, potatoes, quinoa
- **Fats:** Olive oil, butter, avocado, nuts (almonds, walnuts), cheese
- **Vegetables:** Broccoli, spinach, tomatoes, onions, peppers, carrots
- **Fruits:** Banana, apple, berries, orange, grapes
- **Dairy:** Milk, yogurt, cottage cheese, Greek yogurt

All with accurate nutritional data per 100g serving (reference: USDA FoodData Central).

### Environment Configuration

**Backend `.env`:**
```bash
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/nutrition_db
SECRET_KEY=your-secret-key-here-min-32-chars
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:5173
```

**Frontend `.env`:**
```bash
VITE_API_URL=http://localhost:8000
```

### Development Setup

**Backend:**
1. Create virtual environment: `python -m venv venv`
2. Activate: `source venv/bin/activate` (Windows: `venv\Scripts\activate`)
3. Install dependencies: `pip install -r requirements.txt`
4. Set up `.env` file
5. Run migrations: `alembic upgrade head`
6. Seed database: `python scripts/seed_foods.py`
7. Start server: `uvicorn app.main:app --reload`

**Frontend:**
1. Install dependencies: `npm install`
2. Set up `.env` file
3. Start dev server: `npm run dev`

**Database:**
- Local MySQL instance or Docker container
- Create database: `CREATE DATABASE nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

### Production Considerations (Future)

**Backend:**
- Deploy to cloud (AWS, Azure, DigitalOcean)
- Use Gunicorn with multiple workers
- Nginx reverse proxy
- Managed MySQL (AWS RDS, PlanetScale)
- Redis for caching (optional optimization)

**Frontend:**
- Static build: `npm run build`
- Deploy to Vercel, Netlify, or S3+CloudFront
- Environment variables via deployment platform

**Security:**
- HTTPS for all connections
- Strong JWT secret (rotate regularly)
- Database backups
- Rate limiting on authentication endpoints
- CORS properly configured

---

## Future Enhancements (Out of Scope for MVP)

- Auto-deduct inventory when logging meals
- Barcode scanning for food entry
- Recipe builder (multi-step meal templates)
- Micronutrient tracking (vitamins, minerals)
- Weekly meal planning calendar
- Social features (groups, challenges)
- Mobile app (React Native)
- Export data (CSV, PDF reports)
- Integration with fitness trackers
- AI-powered meal suggestions

---

## Success Criteria

MVP is complete when:
- ✅ Users can register and log in
- ✅ Users can browse seeded foods and add custom foods
- ✅ Users can log meals with multiple foods and quantities
- ✅ Daily calorie and macro totals are accurate
- ✅ Users can set goals and see progress
- ✅ Users can manage pantry inventory
- ✅ Users can share meals and copy from others
- ✅ Dashboard shows today's overview with stats
- ✅ Meal history is viewable by date
- ✅ All features work on desktop and mobile
- ✅ Backend tests pass with 80%+ coverage
- ✅ Frontend tests pass with 70%+ coverage

---

## Next Steps

1. Set up project structure (backend/frontend directories)
2. Initialize git repository
3. Update CLAUDE.md to remove multi-tenant references
4. Create implementation plan with detailed tasks
5. Set up git worktree for isolated development
6. Begin implementation following plan

---

**Document Status:** ✅ Approved and ready for implementation planning
