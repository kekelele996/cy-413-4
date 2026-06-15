export enum ResourceType {
  ARTICLE = 'article',
  BREATHING = 'breathing',
  AUDIO = 'audio',
}

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  [ResourceType.ARTICLE]: '文章',
  [ResourceType.BREATHING]: '呼吸练习',
  [ResourceType.AUDIO]: '正念音频',
};

export const RESOURCE_TYPE_ICONS: Record<ResourceType, string> = {
  [ResourceType.ARTICLE]: '📖',
  [ResourceType.BREATHING]: '🌬️',
  [ResourceType.AUDIO]: '🎧',
};
