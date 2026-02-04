# Nutrition Tracking Application - Project Guide

## Overview

A **nutrition tracking web application** that helps users manage their food supplies, compile meals, and monitor their nutritional intake. Users can register food items with detailed nutrient information, create meal compositions, view meal history, and analyze daily calorie consumption and macro/micronutrients. Built as a **monorepo** with separate backend (FastAPI) and frontend (React) services.

**Technology Stack:**
- **Backend**: FastAPI + Python + MySQL + Alembic
- **Frontend**: React + Vite + Tailwind CSS + TanStack Query

---

## Project Structure

```
nutrition-app/                       # Root monorepo
├── backend/                         # FastAPI backend service
│   ├── app/                         # Application code
│   │   ├── api/                     # API endpoints
│   │   ├── models/                  # Database models
│   │   ├── schemas/                 # Pydantic schemas
│   │   ├── services/                # Business logic
│   │   └── core/                    # Config, security, etc.
│   ├── alembic/                     # Database migrations
│   ├── tests/                       # Backend tests
│   ├── CLAUDE.md                    # Backend-specific guide
│   └── README.md                    # Backend documentation
│
├── frontend/                        # React user interface
│   ├── src/                         # Source code
│   │   ├── pages/                   # Page components
│   │   ├── components/              # Reusable components
│   │   ├── services/                # API client services
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── store/                   # State management
│   │   └── utils/                   # Utility functions
│   ├── public/                      # Static assets
│   ├── CLAUDE.md                    # Frontend-specific guide (TODO)
│   └── README.md                    # Frontend documentation
│
├── .gitignore                       # Git ignore rules
├── CLAUDE.md                        # This file (project-wide rules)
├── architecture.md                  # Detailed technical architecture
├── PROJECT_SETUP.md                 # Implementation roadmap
└── README.md                        # Project overview
```

**Documentation Hierarchy:**
- **`CLAUDE.md`** (this file) - Project-wide rules and standards
- **`backend/CLAUDE.md`** - Backend-specific technical guide
- **`frontend/CLAUDE.md`** - Frontend-specific technical guide (TODO)

---

## Plan and Review Workflow

This workflow is **MANDATORY** for all engineers working on this project, whether backend or frontend.

### Before Starting to Work

1. ✅ **ALWAYS** start in plan mode to create a detailed plan
2. ✅ **ALWAYS** write the plan to `.claude/tasks/TASK_NAME.md`
3. ✅ The plan **MUST** include:
   - **Detailed implementation steps** with clear tasks
   - **Reasoning** behind technical decisions
   - **Task breakdown** with dependencies
   - **List of files** to be created/modified
   - **Testing strategy** (if applicable)
4. ✅ If the task requires **external knowledge** or specific packages:
   - Research first using the Task tool
   - Document findings in the plan
   - Include version numbers and compatibility notes
5. ✅ **Think MVP** - Don't overplan or over-engineer
   - Focus on minimum viable solution first
   - Note future improvements separately
6. ✅ **MANDATORY**: Ask for user approval before implementing
   - Present the plan clearly
   - Wait for explicit approval
   - **Do NOT continue until approved**

### While Implementing

1. ✅ **Update the plan** in `.claude/tasks/TASK_NAME.md` as you work
   - Mark completed tasks with checkmarks
   - Add new subtasks if discovered
   - Document any deviations from original plan
2. ✅ **Keep the plan current** for easy handover
   - Other engineers should understand progress at a glance
   - Include inline comments for complex decisions
3. ✅ **Document blockers** immediately
   - What is blocking progress?
   - What is needed to unblock?
   - Have you asked for help?

### After Completion

1. ✅ **Final update** to `.claude/tasks/TASK_NAME.md` with:
   - **Summary of all changes** (what was done)
   - **Files created/modified** (complete list)
   - **Testing results** (what was tested, results)
   - **Follow-up tasks** or technical debt
   - **Handover notes** for other engineers
2. ✅ Ensure the task is **fully documented** for knowledge transfer

---

## Git Workflow - MUST Follow

### Branching Strategy

- ⛔ **NEVER** commit directly to `main`
- ✅ **ALWAYS** create a feature branch before starting work
- ✅ **Ask for approval** before creating a branch (if uncertain about naming or scope)
- ✅ Branch naming convention:
  - `feature/description` - New features
    - Example: `feature/add-food-item-crud`
    - Example: `feature/meal-composition`
    - Example: `feature/daily-nutrition-dashboard`
  - `fix/description` - Bug fixes
    - Example: `fix/calorie-calculation`
    - Example: `fix/meal-history-pagination`
  - `refactor/description` - Code refactoring
    - Example: `refactor/nutrient-calculation-service`
    - Example: `refactor/dashboard-layout`
  - `docs/description` - Documentation only
    - Example: `docs/update-api-docs`
    - Example: `docs/add-setup-guide`
  - `test/description` - Test additions
    - Example: `test/add-unit-tests`

### Commit Messages

**CRITICAL RULES:**
- ⛔ **DO NOT** reference AI assistants in commit messages
- ⛔ **DO NOT** include "Claude Code attribution"
- ⛔ **DO NOT** include "Generated with Claude Code"
- ⛔ **DO NOT** include "Co-Authored-By: Claude" or similar
- ⛔ **DO NOT** include any Claude-related content

**Required Format:**
- ✅ Write clear, descriptive commit messages
- ✅ Keep commits focused on single logical changes
- ✅ Use conventional commit format: `<type>: <description>`

**Commit Types:**
- `feat:` - New feature
  - Example: `feat: Add food item CRUD API endpoints`
  - Example: `feat: Implement meal composition interface`
  - Example: `feat: Add daily nutrition dashboard`
- `fix:` - Bug fix
  - Example: `fix: Correct calorie calculation for meals`
  - Example: `fix: Resolve meal history pagination issue`
- `refactor:` - Code refactoring (no functional changes)
  - Example: `refactor: Improve nutrient calculation service`
  - Example: `refactor: Simplify meal form component`
- `docs:` - Documentation only
  - Example: `docs: Update API documentation`
  - Example: `docs: Add nutrition data model documentation`
- `test:` - Test additions or modifications
  - Example: `test: Add unit tests for nutrient calculation`
  - Example: `test: Add integration tests for meal API`
- `chore:` - Maintenance tasks
  - Example: `chore: Update dependencies`
  - Example: `chore: Configure ESLint rules`
- `style:` - Code style/formatting (no logic changes)
  - Example: `style: Format code with Prettier`
  - Example: `style: Fix linting errors`
- `perf:` - Performance improvements
  - Example: `perf: Optimize meal history query`
  - Example: `perf: Add memoization to nutrition calculations`

### Pull Requests

- ✅ Create PRs for **all changes** to `main`
- ⛔ **NEVER** force push to `main`
- ⛔ **NEVER** merge without review (unless explicitly authorized)
- ✅ Include clear PR description with:
  - **What changed**: Summary of modifications
  - **Why it changed**: Business/technical justification
  - **How to test**: Step-by-step testing instructions
  - **Screenshots**: For UI changes (frontend)
  - **Breaking changes**: If any, clearly documented
- ✅ **Request code review** before merging
- ✅ Ensure **all tests pass** before merging
- ✅ Squash commits if needed for clean history

### Example Workflow

```bash
# 1. Ensure main is up to date
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/add-food-item-crud

# 3. Make changes and commit (clean messages only)
git add backend/app/api/v1/foods.py
git commit -m "feat: Add food item CRUD API endpoints"

git add backend/tests/integration/test_foods.py
git commit -m "test: Add integration tests for food item API"

# 4. Push to remote
git push origin feature/add-food-item-crud

# 5. Create PR (no Claude attribution in PR description)
# - Use GitHub/GitLab UI
# - Include clear description
# - Request review

# 6. Address review comments if any
git add .
git commit -m "fix: Address PR review comments"
git push origin feature/add-food-item-crud

# 7. Merge after approval
# - Use "Squash and merge" for clean history
# - Delete branch after merge
```

---

## Security - MUST Follow

### Environment Variables

- ⛔ **NEVER** expose environment variables to the client
- ⛔ **NEVER** commit `.env`, `.env.local`, or any file containing secrets
- ✅ **ALWAYS** use `.env.example` as template (with dummy values)
- ✅ **ALWAYS** use environment variables for:
  - Database credentials
  - JWT secrets
  - Email service credentials (if applicable)
  - Any sensitive configuration

**Backend:**
```bash
# .env (NEVER COMMIT)
DATABASE_URL=mysql+asyncmy://user:password@localhost:3306/nutrition_db
JWT_SECRET_KEY=your_super_secret_jwt_key_here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=30
```

**Frontend:**
```bash
# .env (NEVER COMMIT)
VITE_API_URL=http://localhost:8000
# Note: Frontend env vars are public - never put secrets here
```

### Secrets Management

- ✅ Secrets are **server-side only** (backend)
- ✅ Frontend only stores **non-sensitive configuration**
- ✅ Use secret management tools in production:
  - AWS Secrets Manager
  - Azure Key Vault
  - HashiCorp Vault
- ✅ Rotate secrets regularly
- ✅ Never log secrets

### Input Validation

- ✅ **ALWAYS** validate and sanitize user input
- ✅ Use validation libraries:
  - **Backend**: Pydantic models
  - **Frontend**: React Hook Form + Zod/Yup
- ✅ Never trust client-side validation alone
- ✅ Implement rate limiting
- ✅ Protect against common attacks:
  - SQL injection (use parameterized queries)
  - XSS (sanitize output)
  - CSRF (use tokens)
  - File upload attacks (validate type, size)

---

## Code Quality Standards

### General Principles

1. ✅ **Write clean, readable code**
   - Self-documenting variable/function names
   - Clear logic flow
   - Minimal complexity
   - Consistent style

2. ✅ **DRY (Don't Repeat Yourself)**
   - Extract common logic into reusable functions
   - Use shared utilities
   - Avoid copy-paste code

3. ✅ **KISS (Keep It Simple, Stupid)**
   - Simple solutions over complex ones
   - Don't over-engineer
   - Think MVP first

4. ✅ **Separation of Concerns**
   - **Backend**: Routes → Services → Models → Database
   - **Frontend**: Pages → Components → Services → State
   - Each module has a single responsibility

5. ✅ **Document complex logic**
   - Add comments for non-obvious code
   - Use docstrings/JSDoc for functions
   - Keep documentation up to date

### Code Reviews

**For Reviewers:**
- ✅ Check code quality and readability
- ✅ Verify tests are included
- ✅ Ensure no security issues
- ✅ Check for performance problems
- ✅ Be constructive in feedback

**For Authors:**
- ✅ Keep PRs small and focused
- ✅ Respond to all feedback
- ✅ Don't take feedback personally
- ✅ Explain your reasoning if needed

---

## Testing Requirements

### Backend Testing

**Required:**
- ✅ **Unit tests** for all services, utilities
- ✅ **Integration tests** for all API endpoints
- ✅ **Minimum 80% code coverage**
- ✅ **100% coverage** for security-critical code (auth, permissions)

**Framework:**
- pytest

**Example:**
```python
# tests/unit/test_nutrient_service.py
async def test_calculate_meal_nutrients():
    # Test nutrient calculation for a meal with multiple food items
    pass

# tests/integration/test_meals_api.py
async def test_create_meal_success():
    # Test successful meal creation with food items
    pass
```

### Frontend Testing

**Required:**
- ✅ **Component tests** for all reusable components
- ✅ **Integration tests** for critical user flows
- ✅ **Minimum 70% code coverage**

**Framework:**
- Vitest + React Testing Library

**Example:**
```javascript
// tests/components/MealForm.test.jsx
describe('MealForm', () => {
  it('should add food items to meal', () => {
    // Test adding food items
  });

  it('should calculate total calories correctly', () => {
    // Test nutrient calculation
  });
});
```

### Manual Testing

- ✅ Test all changes locally before pushing
- ✅ Test on different browsers (frontend)
- ✅ Test error cases, not just happy path
- ✅ Test with realistic data

---

## Documentation Standards

### Code Documentation

**Backend (Python):**
```python
def create_food_item(data: FoodItemCreate, user_id: int) -> FoodItem:
    """
    Create a new food item in user's supply.

    Args:
        data: Food item creation data (name, nutrients, etc.)
        user_id: ID of the user creating the food item

    Returns:
        Created food item instance

    Raises:
        ValidationError: If nutrient values are invalid
        DuplicateFoodItemError: If food item already exists for user
    """
    pass
```

**Frontend (JavaScript):**
```javascript
/**
 * Fetch all food items from user's supply
 * @returns {Promise<FoodItem[]>} Array of food items with nutrient data
 * @throws {Error} If API request fails
 */
async function fetchFoodItems() {
  // Implementation
}
```

### README Files

- ✅ Each major directory should have a README.md
- ✅ Include:
  - Purpose/overview
  - Setup instructions
  - Usage examples
  - Common tasks
  - Troubleshooting

### API Documentation

- ✅ Backend: Auto-generated via FastAPI (Swagger UI)
- ✅ Keep schema definitions up to date
- ✅ Include request/response examples
- ✅ Document error codes

---

## Development Environment

### Prerequisites

**Backend:**
- Python 3.11+
- MySQL 8.0+

**Frontend:**
- Node.js 18+
- npm 10+

### Running the Stack

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn app.main:app --reload
# Runs on: http://localhost:8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Runs on: http://localhost:5173
```

### Environment Setup

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# Edit .env with API URL
npm install
```

---

## Communication & Collaboration

### Best Practices

1. ✅ **Communicate blockers early**
   - Don't wait until deadline
   - Ask for help when stuck
   - Update team on progress

2. ✅ **Document decisions**
   - Why did you choose this approach?
   - What alternatives were considered?
   - Keep team informed

3. ✅ **Code reviews are mandatory**
   - All PRs need review
   - Be responsive to feedback
   - Learn from reviews

4. ✅ **Knowledge sharing**
   - Document complex solutions
   - Help teammates understand
   - Share learnings

### When to Ask for Help

- ❓ Stuck on a problem for > 30 minutes
- ❓ Unsure about architectural decision
- ❓ Security or performance concern
- ❓ Need clarification on requirements
- ❓ Blocked by external dependency

---

## Project-Specific Rules

### User Data Isolation

- ✅ **ALWAYS** filter by `user_id` in backend queries
- ✅ **NEVER** expose one user's data to another user
- ✅ Verify user ownership before any update/delete operations
- ✅ Include user authentication on all protected routes

### Nutrient Data Management

- ✅ **ALWAYS** validate nutrient values (calories, protein, carbs, fats, etc.)
- ✅ Ensure nutrient values are non-negative
- ✅ Support common units (grams, mg, mcg, kcal)
- ✅ Store nutrient values per 100g for standardization
- ✅ Calculate meal nutrients by summing ingredient portions

### Meal Composition Rules

- ✅ A meal must have at least one food item
- ✅ Track portion sizes for each food item in a meal
- ✅ Calculate total meal nutrients from all ingredients
- ✅ Store meal timestamp for daily tracking
- ✅ Allow users to edit/delete their own meals only

### Daily Nutrition Tracking

- ✅ Aggregate meals by date for daily totals
- ✅ Calculate: total calories, protein, carbs, fats, and micronutrients
- ✅ Support date range queries for historical analysis
- ✅ Handle timezone considerations for daily boundaries

### API Design

- ✅ RESTful conventions
- ✅ Proper HTTP status codes
- ✅ Consistent error format
- ✅ API versioning (`/v1/`)

### State Management

**Backend:**
- ✅ Stateless API servers
- ✅ State in database only
- ✅ No in-memory session state
- ✅ JWT-based authentication

**Frontend:**
- ✅ Use Zustand for global state (user auth, app settings)
- ✅ Use TanStack Query for server state (food items, meals, nutrition data)
- ✅ Minimize global state
- ✅ Cache food item data for better UX

### Performance

- ✅ **Backend**: Use async/await for I/O
- ✅ **Backend**: Index user_id, date columns
- ✅ **Backend**: Paginate list endpoints (food items, meal history)
- ✅ **Frontend**: Code splitting
- ✅ **Frontend**: Lazy load components
- ✅ **Frontend**: Debounce search inputs
- ✅ **Database**: Index frequently queried columns (user_id, created_at)
- ✅ **Database**: Avoid N+1 queries (use joins for meal composition)

---

## Common Mistakes to Avoid

### Security Mistakes
- ❌ Committing secrets to git
- ❌ Exposing API keys to frontend
- ❌ Not validating user input
- ❌ Using string concatenation for SQL

### Git Mistakes
- ❌ Committing directly to main
- ❌ Force pushing to main
- ❌ Including Claude attribution in commits
- ❌ Large commits with multiple unrelated changes

### Code Quality Mistakes
- ❌ Not writing tests
- ❌ Copy-pasting code instead of abstracting
- ❌ Over-engineering simple solutions
- ❌ Not documenting complex logic

### Process Mistakes
- ❌ Starting implementation without a plan
- ❌ Not updating task plans during work
- ❌ Not asking for help when stuck
- ❌ Not testing changes before pushing

---

## Quick Reference

### Important Files

- **Project-wide**: This file (CLAUDE.md)
- **Backend guide**: `backend/CLAUDE.md`
- **Frontend guide**: `frontend/CLAUDE.md` (TODO)
- **Architecture**: `architecture.md`
- **Setup guide**: `PROJECT_SETUP.md`

### Important Commands

**Backend:**
```bash
# Start server
uvicorn app.main:app --reload

# Run tests
pytest

# Create migration
alembic revision --autogenerate -m "NNNN_description"

# Apply migrations
alembic upgrade head
```

**Frontend:**
```bash
# Start dev server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Lint
npm run lint
```

**Git:**
```bash
# Create branch
git checkout -b feature/description

# Commit (clean message)
git commit -m "feat: Description"

# Push
git push origin feature/description
```

---

## Additional Resources

### Documentation
- **High-level architecture**: `architecture.md`
- **Project setup**: `PROJECT_SETUP.md`
- **Backend docs**: `backend/README.md`
- **Frontend docs**: `frontend/README.md`

### External Resources
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Alembic Documentation](https://alembic.sqlalchemy.org/)

### Support
- Refer to specific CLAUDE.md files for technical details
- Review architecture.md for system design
- Ask team for help when blocked

---

## Summary

**Key Takeaways:**

1. ✅ **Always plan first** - Write to `.claude/tasks/TASK_NAME.md`
2. ⛔ **Never commit to main** - Use feature branches
3. ⛔ **Never include Claude attribution** - Clean commit messages only
4. ✅ **Security first** - Never commit secrets
5. ✅ **Test everything** - 80% backend, 70% frontend coverage
6. ✅ **Document decisions** - Help future developers
7. ✅ **Ask for help** - Don't stay blocked
8. ✅ **Code reviews required** - Learn and improve together

---

*Document Version: 1.0*
*Last Updated: January 2026*
*Maintained by: Engineering Team*

**Note:** For backend-specific technical details, see `backend/CLAUDE.md`
**Note:** For frontend-specific technical details, see `frontend/CLAUDE.md` (TODO)
