# Nutrition Tracker - Frontend

React frontend application for the Nutrition Tracker.

## Tech Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** TanStack Query + Zustand
- **Forms:** React Hook Form
- **Router:** React Router v6
- **Testing:** Vitest + React Testing Library

## Setup

### Prerequisites

- Node.js 18+
- npm 10+

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your API URL
```

3. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:coverage` - Run tests with coverage report

### Project Structure

```
frontend/
├── src/
│   ├── pages/          # Page components
│   ├── components/     # Reusable components
│   ├── services/       # API services
│   ├── hooks/          # Custom React hooks
│   ├── stores/         # Zustand stores
│   ├── utils/          # Utility functions
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
└── index.html          # HTML template
```

## Features to Implement

See [design document](../docs/plans/2026-01-27-nutrition-tracker-design.md) for complete specification.

### Pages:
- [ ] `/login` - User login
- [ ] `/register` - User registration
- [ ] `/dashboard` - Today's overview (home)
- [ ] `/meals` - Meal history
- [ ] `/foods` - Food catalog
- [ ] `/inventory` - Pantry management
- [ ] `/goals` - Goal settings
- [ ] `/shared` - Shared meals

### Key Components:
- [ ] MealForm - Add/edit meals
- [ ] FoodCatalog - Browse foods
- [ ] ProgressBar - Goal progress
- [ ] InventoryManager - Manage pantry
- [ ] Navigation - App navigation
- [ ] Layout - Page layout wrapper

## API Integration

The frontend connects to the backend API at `http://localhost:8000` (configurable via `VITE_API_URL`).

API client is configured in `src/services/api.js` with:
- Automatic JWT token injection
- Response interceptors for error handling
- 401 redirect to login

## State Management

### TanStack Query (Server State)
Used for all server data: foods, meals, goals, inventory, stats.

Example:
```javascript
import { useQuery } from '@tanstack/react-query'
import api from '@/services/api'

function useMeals() {
  return useQuery({
    queryKey: ['meals'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/meals/')
      return data
    }
  })
}
```

### Zustand (Client State)
Minimal global state for authentication.

See `src/stores/authStore.js`

## Styling

Using Tailwind CSS utility classes.

Common patterns:
- Layout: `flex`, `grid`, `container`, `mx-auto`
- Spacing: `p-4`, `m-2`, `space-y-4`
- Colors: `bg-gray-50`, `text-gray-900`, `border-gray-300`
- Responsive: `md:flex`, `lg:grid-cols-3`

## Testing

Tests are located alongside components with `.test.jsx` extension.

Example test:
```javascript
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />)
    expect(screen.getByText(/Nutrition Tracker/i)).toBeInTheDocument()
  })
})
```

Run tests:
```bash
npm test
```

## Environment Variables

All environment variables must be prefixed with `VITE_` to be exposed to the client.

See `.env.example` for available options:
- `VITE_API_URL` - Backend API URL

**Warning:** Frontend environment variables are public. Never store secrets here.

## Deployment

Build for production:
```bash
npm run build
```

Output will be in `dist/` directory. Deploy to:
- Vercel
- Netlify
- S3 + CloudFront
- Any static hosting service

## Contributing

See [CLAUDE.md](../CLAUDE.md) for project guidelines and workflow.
