from enum import StrEnum


class ResourceType(StrEnum):
    ARTICLE = "article"
    BREATHING = "breathing"
    AUDIO = "audio"


RESOURCE_TYPE_LABELS = {
    ResourceType.ARTICLE: "文章",
    ResourceType.BREATHING: "呼吸练习",
    ResourceType.AUDIO: "正念音频",
}
