from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from app.schemas.user import UserCreate, User
from app.schemas.token import Token
from app.services import auth_service
from app.core.dependencies import get_current_user

router = APIRouter()


# 🟢 REGISTER (ONLY NORMAL USERS)
@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate):
    return await auth_service.register_user(user_in)


# 🔵 LOGIN (OAuth2 FORM → username + password)
@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Login using form-data:
    - username → email
    - password → password
    """
    return await auth_service.authenticate_user(
        email=form_data.username,
        password=form_data.password
    )


# 🟡 CURRENT USER
@router.get("/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user