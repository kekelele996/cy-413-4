import { Tag } from 'antd';
import { Link } from 'react-router-dom';
import { MOOD_TAG_LABELS } from '../../constants/mood';
import { RESOURCE_TYPE_ICONS, RESOURCE_TYPE_LABELS } from '../../constants/resource';
import type { Resource } from '../../types';
import { moodLevelColor, MOOD_TAG_COLORS } from '../../utils/moodColor';

interface Props {
  resource: Resource;
  footer?: React.ReactNode;
}

export function ResourceCard({ resource, footer }: Props) {
  const avgLevel = (resource.suitable_mood_level_min + resource.suitable_mood_level_max) / 2;

  return (
    <article className="resource-card">
      <div className="mood-card-head">
        <div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{RESOURCE_TYPE_ICONS[resource.type]}</span>
            <span>{resource.title}</span>
          </strong>
          <div className="muted">
            {RESOURCE_TYPE_LABELS[resource.type]}
            {resource.duration && ` · ${resource.duration} 分钟`}
          </div>
        </div>
        <div>
          {resource.mood_tags.map((tag) => (
            <Tag key={tag} color={MOOD_TAG_COLORS[tag]}>
              {MOOD_TAG_LABELS[tag]}
            </Tag>
          ))}
        </div>
      </div>
      <p>{resource.description}</p>
      <div
        className="tone-strip"
        style={{ background: moodLevelColor(Math.round(avgLevel)) }}
      />
      {footer || (
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Link to={`/resources/${resource.id}`}>查看详情 →</Link>
        </div>
      )}
    </article>
  );
}
