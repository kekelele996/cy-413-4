from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.config.database import get_db
from src.controllers import resource_controller
from src.middlewares.auth import get_current_user
from src.models.resource import Resource
from src.models.user import User
from src.schemas.resource import ResourceCreate, ResourceRead, ResourceRecommendResult, ResourceUpdate

router = APIRouter()


@router.get("", response_model=list[ResourceRead])
def list_resources(
    type: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Resource]:
    return resource_controller.list_resources(db, type)


@router.get("/recommend", response_model=ResourceRecommendResult)
def get_recommended_resources(
    limit: int = 6,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ResourceRecommendResult:
    return resource_controller.get_recommended_resources(db, current_user, limit)


@router.get("/{resource_id}", response_model=ResourceRead)
def get_resource(
    resource_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Resource:
    return resource_controller.get_resource(db, resource_id)


@router.post("", response_model=ResourceRead)
def create_resource(
    payload: ResourceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Resource:
    return resource_controller.create_resource(db, payload)


@router.put("/{resource_id}", response_model=ResourceRead)
def update_resource(
    resource_id: int,
    payload: ResourceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Resource:
    return resource_controller.update_resource(db, resource_id, payload)


@router.delete("/{resource_id}")
def delete_resource(
    resource_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, str]:
    return resource_controller.delete_resource(db, resource_id)
