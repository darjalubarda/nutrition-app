# Nutrition Tracker - Startup Guide

Quick guide to get your project running for the first time.

## Prerequisites Check

Before starting, ensure you have:
- [ ] Python 3.11+ installed (`python --version`)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] MySQL 8.0+ installed and running
- [ ] Git installed

## Step 1: Backend Setup

### 1.1 Create Virtual Environment

```bash
cd backend
python -m venv venv
```

### 1.2 Activate Virtual Environment

**Windows (PowerShell):**
```powershell
venv\Scripts\Activate.ps1
```

**Windows (CMD):**
```cmd
venv\Scripts\activate.bat
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

### 1.3 Install Dependencies

```bash
pip install -r requirements.txt
```

### 1.4 Create .env File

```bash
cp .env.example .env
```

Edit `.env` and update:
- `DATABASE_URL` - Your MySQL connection string
- `SECRET_KEY` - Generate a secure random key (minimum 32 characters)

### 1.5 Create Database

Open MySQL client:
```bash
mysql -u root -p
```

Create database:
```sql
CREATE DATABASE nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 1.6 Run Migrations

```bash
alembic upgrade head
```

### 1.7 Start Backend Server

```bash
uvicorn app.main:app --reload
```

Backend should be running at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

---

## Step 2: Frontend Setup

Open a **new terminal** (keep backend running).

### 2.1 Navigate to Frontend

```bash
cd frontend
```

### 2.2 Install Dependencies

```bash
npm install
```

### 2.3 Create .env File

```bash
cp .env.example .env
```

The default configuration should work:
```
VITE_API_URL=http://localhost:8000
```

### 2.4 Start Frontend Dev Server

```bash
npm run dev
```

Frontend should be running at: `http://localhost:5173`

---

## Step 3: Verify Setup

### Backend Health Check

Open browser to: `http://localhost:8000/health`

Expected response:
```json
{
  "status": "healthy"
}
```

### Frontend Check

Open browser to: `http://localhost:5173`

You should see: "Nutrition Tracker" with "Frontend setup complete" message.

### API Documentation

Visit: `http://localhost:8000/docs`

You should see the Swagger UI with API documentation.

---

## Common Issues

### Backend Issues

**Issue:** `ModuleNotFoundError: No module named 'app'`
- **Solution:** Make sure you're in the `backend` directory and venv is activated

**Issue:** `sqlalchemy.exc.OperationalError: Can't connect to MySQL server`
- **Solution:**
  - Check MySQL is running: `mysql -u root -p`
  - Verify DATABASE_URL in `.env` file
  - Check username/password are correct

**Issue:** `alembic.util.exc.CommandError: Can't locate revision identified by`
- **Solution:** No migrations exist yet. This is expected for initial setup.

### Frontend Issues

**Issue:** `Cannot find module '@tanstack/react-query'`
- **Solution:** Run `npm install` again

**Issue:** `Failed to fetch` when accessing API
- **Solution:**
  - Make sure backend is running on port 8000
  - Check VITE_API_URL in `.env` file
  - Check browser console for CORS errors

**Issue:** Port 5173 already in use
- **Solution:** Kill the process or use different port: `npm run dev -- --port 5174`

---

## Development Workflow

### Daily Startup

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate  # or source venv/bin/activate on macOS/Linux
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Stopping Services

- Press `Ctrl+C` in each terminal to stop the servers
- Deactivate venv: `deactivate`

---

## Next Steps After Startup

Once both services are running:

1. **Review the design document:** `docs/plans/2026-01-27-nutrition-tracker-design.md`
2. **Create an implementation plan:** Break down the work into phases
3. **Start implementing features:** Begin with database models and authentication

See [CLAUDE.md](CLAUDE.md) for development guidelines.

---

**Need Help?**
- Backend docs: [backend/README.md](backend/README.md)
- Frontend docs: [frontend/README.md](frontend/README.md)
- Design document: [docs/plans/2026-01-27-nutrition-tracker-design.md](docs/plans/2026-01-27-nutrition-tracker-design.md)
