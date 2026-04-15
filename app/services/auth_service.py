from datetime import timedelta
from fastapi import HTTPException, status

from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.config import settings
from app.db.mongodb import get_database
from app.schemas.user import UserCreate
from app.schemas.token import Token


# 🟢 REGISTER
async def register_user(user_in: UserCreate) -> dict:
    db = get_database()
    
    # 🔍 Check existing user
    existing_user = await db.users.find_one({"email": user_in.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    user_dict = user_in.model_dump()

    # 🔐 SECURITY: remove role from input
    user_dict.pop("role", None)

    # 🔐 Hash password
    user_dict["hashed_password"] = get_password_hash(user_dict.pop("password"))

    # 🔐 Default role
    user_dict["role"] = "user"

    # 💾 Insert into DB
    result = await db.users.insert_one(user_dict)
    user_dict["_id"] = str(result.inserted_id)

    return user_dict


# 🔵 LOGIN
async def authenticate_user(email: str, password: str) -> Token:
    db = get_database()

    # 🔍 Find user in DB
    user_dict = await db.users.find_one({"email": email})
    
    # ❌ Invalid credentials
    if not user_dict or not verify_password(password, user_dict["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # ⏳ Token expiry
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    # 🔐 Create token (ALWAYS ObjectId)
    access_token = create_access_token(
        subject=str(user_dict["_id"]),   # ✅ FIXED
        role=user_dict["role"],
        expires_delta=access_token_expires
    )
    
    return Token(access_token=access_token, token_type="bearer")