from datetime import datetime
from typing import List, Optional
from fastapi import HTTPException, status
from app.db.mongodb import get_database
from app.schemas.task import TaskCreate, TaskUpdate, Task
from app.schemas.user import User, UserRole
from bson import ObjectId

async def create_task(task_in: TaskCreate, current_user: User) -> dict:
    db = get_database()
    task_dict = task_in.model_dump()
    task_dict["user_id"] = str(current_user.id)
    task_dict["created_at"] = datetime.utcnow()
    task_dict["updated_at"] = datetime.utcnow()
    
    result = await db.tasks.insert_one(task_dict)
    task_dict["_id"] = str(result.inserted_id)
    return task_dict

async def get_tasks(current_user: User, skip: int = 0, limit: int = 100) -> List[dict]:
    db = get_database()
    query = {}
    if current_user.role != UserRole.ADMIN:
        query["user_id"] = str(current_user.id)
    
    cursor = db.tasks.find(query).skip(skip).limit(limit)
    tasks = await cursor.to_list(length=limit)
    for task in tasks:
        task["_id"] = str(task["_id"])
    return tasks

async def get_task(task_id: str, current_user: User) -> dict:
    db = get_database()
    task = await db.tasks.find_one({"_id": ObjectId(task_id)})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if current_user.role != UserRole.ADMIN and task["user_id"] != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to access this task")
    
    task["_id"] = str(task["_id"])
    return task

async def update_task(task_id: str, task_in: TaskUpdate, current_user: User) -> dict:
    db = get_database()
    task = await get_task(task_id, current_user)
    
    update_data = task_in.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.utcnow()
    
    await db.tasks.update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_data}
    )
    
    updated_task = await db.tasks.find_one({"_id": ObjectId(task_id)})
    updated_task["_id"] = str(updated_task["_id"])
    return updated_task

async def delete_task(task_id: str, current_user: User) -> bool:
    db = get_database()
    # Check if task exists and user has permission
    await get_task(task_id, current_user)
    
    result = await db.tasks.delete_one({"_id": ObjectId(task_id)})
    return result.deleted_count > 0
