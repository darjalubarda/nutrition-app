# Login System Design

**Date:** 2026-02-04
**Status:** Approved
**Scope:** Email + Google + Apple authentication for existing users

---

## Overview

A complete login system supporting three authentication methods:
- Email/password login with "Remember me"
- Google OAuth
- Apple OAuth

Magic link verification will be used for email signup (separate feature).

---

## Database Schema

### Users Table
```sql
users
├── id (UUID, PK)
├── email (unique, not null)
├── password_hash (nullable - null for OAuth-only users)
├── is_email_verified (boolean, default false)
├── auth_provider (enum: 'email', 'google', 'apple')
├── oauth_provider_id (nullable - for Google/Apple user IDs)
├── created_at
└── updated_at
```

### Magic Link Tokens Table
```sql
magic_link_tokens
├── id (UUID, PK)
├── user_id (FK to users)
├── token (unique, hashed)
├── expires_at (timestamp)
├── used_at (nullable timestamp)
└── created_at
```

**Notes:**
- Password hash is nullable because Google/Apple users won't have passwords
- `auth_provider` tracks how the user signed up
- OAuth users can later add a password if they want email login too

---

## Backend API Endpoints

### Email Auth
```
POST /api/v1/auth/login
  Body: { email, password, remember_me }
  Returns: { access_token, refresh_token, user }

POST /api/v1/auth/logout
  Header: Authorization: Bearer <token>
  Returns: { success: true }

GET  /api/v1/auth/me
  Header: Authorization: Bearer <token>
  Returns: { user }
```

### OAuth
```
GET  /api/v1/auth/google
  → Redirects to Google consent screen

GET  /api/v1/auth/google/callback
  → Google redirects here with code
  → Creates/finds user, returns tokens

GET  /api/v1/auth/apple
  → Redirects to Apple consent screen

GET  /api/v1/auth/apple/callback
  → Apple redirects here with code
  → Creates/finds user, returns tokens
```

### Token Management
```
POST /api/v1/auth/refresh
  Body: { refresh_token }
  Returns: { access_token }
```

### JWT Strategy
- Access token: 15 min expiry (short-lived)
- Refresh token: 7 days (or 30 days if "Remember me")
- Stored in httpOnly cookies for security

---

## Frontend Components

### LoginEmail.jsx Layout
```
┌─────────────────────────────────┐
│          Log In                 │
│    Enter your credentials       │
│                                 │
│  ┌───────────────────────────┐  │
│  │ Email                     │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │ Password            👁    │  │
│  └───────────────────────────┘  │
│                                 │
│  ☐ Remember me                  │
│                                 │
│  ┌───────────────────────────┐  │
│  │        Log In             │  │ (sage button)
│  └───────────────────────────┘  │
│                                 │
│       Forgot password?          │
│                                 │
│       ← Back to options         │
└─────────────────────────────────┘
```

### Features
- Email input with validation
- Password input with show/hide toggle
- "Remember me" checkbox
- Form validation using React Hook Form
- Error messages under fields
- Loading state on submit button
- Links to forgot password and back

### Password Validation Rules
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 special character

---

## Implementation Plan

### Phase 1 - Backend Foundation
- [ ] Create User model + migration
- [ ] Create magic_link_tokens model + migration
- [ ] Set up password hashing (bcrypt)
- [ ] Set up JWT utilities

### Phase 2 - Email Auth Endpoints
- [ ] POST `/auth/login` endpoint
- [ ] POST `/auth/logout` endpoint
- [ ] GET `/auth/me` endpoint
- [ ] POST `/auth/refresh` endpoint

### Phase 3 - Frontend Login
- [ ] Create `LoginEmail.jsx` component
- [ ] Set up auth store (Zustand)
- [ ] Create API service for auth
- [ ] Wire up form to backend

### Phase 4 - OAuth (Google)
- [ ] Set up Google OAuth credentials
- [ ] GET `/auth/google` + callback endpoints
- [ ] Frontend Google button integration

### Phase 5 - OAuth (Apple)
- [ ] Set up Apple OAuth credentials
- [ ] GET `/auth/apple` + callback endpoints
- [ ] Frontend Apple button integration

---

## Files to Create/Modify

### Backend
- `backend/app/models/user.py` - User model
- `backend/app/models/magic_link_token.py` - Magic link model
- `backend/app/schemas/auth.py` - Pydantic schemas
- `backend/app/api/v1/auth.py` - Auth endpoints
- `backend/app/services/auth.py` - Auth business logic
- `backend/app/core/security.py` - JWT + password utilities
- `backend/alembic/versions/xxxx_create_users_table.py` - Migration

### Frontend
- `frontend/src/pages/LoginEmail.jsx` - Email login form
- `frontend/src/stores/authStore.js` - Update auth state
- `frontend/src/services/auth.js` - Auth API calls

---

## Technical Decisions

| Decision | Choice | Reasoning |
|----------|--------|-----------|
| Password hashing | bcrypt | Industry standard, built-in salting |
| JWT storage | httpOnly cookies | More secure than localStorage |
| OAuth approach | Backend flow | Full control, no Firebase dependency |
| Form validation | React Hook Form | Already in dependencies, performant |
| State management | Zustand | Already in dependencies, simple API |

---

**Document Status:** ✅ Approved and ready for implementation
