from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from app.schemas.user import User, UserUpdate
from app.core.dependencies import check_admin
from app.db.mongodb import get_database
from bson import ObjectId

router = APIRouter()

@router.get("/", response_model=List[User])
async def read_users(
    skip: int = 0,
    limit: int = 100,
    admin: User = Depends(check_admin)
):
    db = get_database()
    cursor = db.users.find().skip(skip).limit(limit)
    users = await cursor.to_list(length=limit)
    for user in users:
        user["_id"] = str(user["_id"])
    return users

@router.get("/{user_id}", response_model=User)
async def read_user(
    user_id: str,
    admin: User = Depends(check_admin)
):
    db = get_database()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["_id"] = str(user["_id"])
    return user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: str,
    admin: User = Depends(check_admin)
):
    db = get_database()
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return None
