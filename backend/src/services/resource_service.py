from collections import Counter
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.constants.error_codes import ERROR_CODES
from src.constants.log_templates import LOG_TEMPLATES
from src.middlewares.error_handler import AppError
from src.models.assessment import UserAssessment
from src.models.mood import Mood
from src.models.resource import Resource
from src.models.user import User
from src.schemas.resource import ResourceCreate, ResourceRecommendResult, ResourceUpdate
from src.utils.logger import app_logger


def list_resources(db: Session, type: str | None = None) -> list[Resource]:
    app_logger.info(LOG_TEMPLATES["RESOURCE_LIST"].format(type=type or "all"))
    query = select(Resource).order_by(Resource.id.asc())
    if type:
        query = query.where(Resource.type == type)
    return list(db.scalars(query).all())


def get_resource(db: Session, resource_id: int) -> Resource:
    resource = db.get(Resource, resource_id)
    if not resource:
        raise AppError(
            "RESOURCE_NOT_FOUND",
            f"Resource[id={resource_id}] detail failed: {ERROR_CODES['RESOURCE_NOT_FOUND']}",
            404,
        )
    app_logger.info(LOG_TEMPLATES["RESOURCE_DETAIL"].format(resource_id=resource_id))
    return resource


def create_resource(db: Session, payload: ResourceCreate) -> Resource:
    app_logger.info(LOG_TEMPLATES["RESOURCE_CREATE"].format(title=payload.title, type=payload.type))
    resource = Resource(**payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


def update_resource(db: Session, resource_id: int, payload: ResourceUpdate) -> Resource:
    resource = get_resource(db, resource_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(resource, field, value)
    app_logger.info(LOG_TEMPLATES["RESOURCE_UPDATE"].format(resource_id=resource_id, title=resource.title))
    db.commit()
    db.refresh(resource)
    return resource


def delete_resource(db: Session, resource_id: int) -> None:
    resource = get_resource(db, resource_id)
    app_logger.info(LOG_TEMPLATES["RESOURCE_DELETE"].format(resource_id=resource_id))
    db.delete(resource)
    db.commit()


def get_recommended_resources(db: Session, user: User, limit: int = 6) -> ResourceRecommendResult:
    seven_days_ago = date.today() - timedelta(days=7)

    moods = list(
        db.scalars(
            select(Mood)
            .where(Mood.user_id == user.id)
            .where(Mood.record_date >= seven_days_ago)
            .order_by(Mood.record_date.desc())
        ).all()
    )

    user_assessments = list(
        db.scalars(
            select(UserAssessment)
            .where(UserAssessment.user_id == user.id)
            .order_by(UserAssessment.created_at.desc())
            .limit(3)
        ).all()
    )

    all_resources = list(db.scalars(select(Resource)).all())

    avg_mood_level = 5.0
    dominant_tags: list[str] = []
    is_low_mood = False

    if moods:
        avg_mood_level = sum(m.mood_level for m in moods) / len(moods)
        all_tags = [tag for m in moods for tag in m.mood_tags]
        tag_counter = Counter(all_tags)
        dominant_tags = [tag for tag, _ in tag_counter.most_common(3)]
        is_low_mood = avg_mood_level <= 4

    assessment_results: list[dict] = []
    for ua in user_assessments:
        assessment_results.append(
            {
                "assessment_id": ua.assessment_id,
                "result_level": ua.result_level,
                "score": ua.score,
            }
        )

    scored_resources: list[tuple[Resource, float]] = []
    for resource in all_resources:
        score = 0.0

        if moods:
            if resource.suitable_mood_level_min <= avg_mood_level <= resource.suitable_mood_level_max:
                score += 2.0

            common_tags = set(resource.mood_tags) & set(dominant_tags)
            if common_tags:
                score += len(common_tags) * 1.5

            if is_low_mood and resource.suitable_mood_level_max >= 4:
                score += 2.0

        assessment_categories = [ua.assessment.category for ua in user_assessments]
        resource_categories = set(resource.assessment_categories)
        matching_categories = resource_categories & set(assessment_categories)
        if matching_categories:
            score += len(matching_categories) * 1.0

        for ar in assessment_results:
            if ar["result_level"] == "high":
                score += 1.5
            elif ar["result_level"] == "medium":
                score += 0.5

        if score > 0:
            scored_resources.append((resource, score))

    scored_resources.sort(key=lambda x: x[1], reverse=True)
    recommended = [resource for resource, _ in scored_resources[:limit]]

    if not recommended:
        recommended = all_resources[:limit]

    app_logger.info(
        LOG_TEMPLATES["RESOURCE_RECOMMEND"].format(
            user_id=user.id, count=len(recommended)
        )
    )

    return ResourceRecommendResult(
        resources=recommended,
        is_low_mood=is_low_mood,
        avg_mood_level=round(avg_mood_level, 2),
        dominant_tags=dominant_tags,
        assessment_results=assessment_results,
    )
