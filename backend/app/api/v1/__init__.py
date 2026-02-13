from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.profile import router as profile_router
from app.api.v1.dietary import router as dietary_router
from app.api.v1.nutrition import router as nutrition_router
from app.api.v1.settings import router as settings_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(profile_router)
api_router.include_router(dietary_router)
api_router.include_router(nutrition_router)
api_router.include_router(settings_router)
