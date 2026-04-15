from fastapi import APIRouter, Depends, status, Query
from typing import List
from app.schemas.task import Task, TaskCreate, TaskUpdate
from app.schemas.user import User
from app.services import task_service
from app.core.dependencies import get_current_user

router = APIRouter()

@router.post("/", response_model=Task, status_code=status.HTTP_201_CREATED)
async def create_new_task(
    task_in: TaskCreate,
    current_user: User = Depends(get_current_user)
):
    return await task_service.create_task(task_in, current_user)

@router.get("/", response_model=List[Task])
async def read_tasks(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    return await task_service.get_tasks(current_user, skip, limit)

@router.get("/{task_id}", response_model=Task)
async def read_task(
    task_id: str,
    current_user: User = Depends(get_current_user)
):
    return await task_service.get_task(task_id, current_user)

@router.put("/{task_id}", response_model=Task)
async def update_existing_task(
    task_id: str,
    task_in: TaskUpdate,
    current_user: User = Depends(get_current_user)
):
    return await task_service.update_task(task_id, task_in, current_user)

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_existing_task(
    task_id: str,
    current_user: User = Depends(get_current_user)
):
    await task_service.delete_task(task_id, current_user)
    return None
