from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(
    title="Nutrition Tracker API",
    description="API for nutrition tracking application",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Nutrition Tracker API", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

# TODO: Include API routers
# app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
# app.include_router(foods_router, prefix="/api/v1/foods", tags=["foods"])
# app.include_router(meals_router, prefix="/api/v1/meals", tags=["meals"])
# app.include_router(goals_router, prefix="/api/v1/goals", tags=["goals"])
# app.include_router(inventory_router, prefix="/api/v1/inventory", tags=["inventory"])
# app.include_router(stats_router, prefix="/api/v1/stats", tags=["stats"])
