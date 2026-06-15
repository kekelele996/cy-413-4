from sqlalchemy.orm import Session

from src.models.resource import Resource
from src.models.user import User
from src.schemas.resource import ResourceCreate, ResourceRecommendResult, ResourceUpdate
from src.services import resource_service


def list_resources(db: Session, type: str | None = None) -> list[Resource]:
    return resource_service.list_resources(db, type)


def get_resource(db: Session, resource_id: int) -> Resource:
    return resource_service.get_resource(db, resource_id)


def create_resource(db: Session, payload: ResourceCreate) -> Resource:
    return resource_service.create_resource(db, payload)


def update_resource(db: Session, resource_id: int, payload: ResourceUpdate) -> Resource:
    return resource_service.update_resource(db, resource_id, payload)


def delete_resource(db: Session, resource_id: int) -> dict[str, str]:
    resource_service.delete_resource(db, resource_id)
    return {"message": "Resource deleted successfully"}


def get_recommended_resources(db: Session, user: User, limit: int = 6) -> ResourceRecommendResult:
    return resource_service.get_recommended_resources(db, user, limit)
