import { Button, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, HeartPulse } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { getResource } from '../api/resource';
import type { Resource } from '../types';
import { RESOURCE_TYPE_LABELS, RESOURCE_TYPE_ICONS } from '../constants/resource';
import { MOOD_TAG_LABELS } from '../constants/mood';
import { MOOD_LEVEL_LABELS } from '../constants/mood';
import { moodLevelColor, MOOD_TAG_COLORS } from '../utils/moodColor';

export function ResourceDetail() {
  const { id } = useParams<{ id: string }>();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getResource(parseInt(id, 10))
      .then((item) => setResource(item))
      .catch(() => setResource(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (playing && resource?.duration) {
      const totalSeconds = resource.duration * 60;
      const interval = setInterval(() => {
        setPlayProgress((prev) => {
          const next = prev + (100 / totalSeconds);
          if (next >= 100) {
            setPlaying(false);
            return 100;
          }
          return next;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [playing, resource?.duration]);

  function togglePlay() {
    if (playProgress >= 100) {
      setPlayProgress(0);
    }
    setPlaying(!playing);
  }

  if (loading) {
    return (
      <main className="page">
        <EmptyState title="加载中..." description="请稍候" />
      </main>
    );
  }

  if (!resource) {
    return (
      <main className="page">
        <EmptyState title="资源不存在" description="该资源可能已被删除。" />
      </main>
    );
  }

  const avgLevel = (resource.suitable_mood_level_min + resource.suitable_mood_level_max) / 2;
  const formattedContent = resource.content.split('\n').map((line, index) => {
    if (line.startsWith('## ')) {
      return (
        <h2 key={index} style={{ marginTop: index > 0 ? 24 : 0, marginBottom: 12, color: 'var(--text)' }}>
          {line.replace('## ', '')}
        </h2>
      );
    }
    if (line.startsWith('### ')) {
      return (
        <h3 key={index} style={{ marginTop: 16, marginBottom: 8, color: 'var(--text)' }}>
          {line.replace('### ', '')}
        </h3>
      );
    }
    if (line.startsWith('- ')) {
      return (
        <li key={index} style={{ marginLeft: 20, marginBottom: 4 }}>
          {line.replace('- ', '')}
        </li>
      );
    }
    return line ? (
      <p key={index} style={{ marginBottom: 12, lineHeight: 1.8 }}>
        {line}
      </p>
    ) : (
      <br key={index} />
    );
  });

  return (
    <main className="page">
      <div style={{ marginBottom: 18 }}>
        <Link to="/resources" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--muted)' }}>
          <ArrowLeft size={14} /> 返回资源库
        </Link>
      </div>

      <article className="resource-detail">
        <div className="resource-detail-head">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>{RESOURCE_TYPE_ICONS[resource.type]}</span>
              <Tag color={moodLevelColor(Math.round(avgLevel))}>
                {RESOURCE_TYPE_LABELS[resource.type]}
              </Tag>
              {resource.duration && (
                <Tag icon={<Clock size={12} />}>
                  {resource.duration} 分钟
                </Tag>
              )}
            </div>
            <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.3 }}>{resource.title}</h1>
            <p className="muted" style={{ marginTop: 8, fontSize: 16 }}>
              {resource.description}
            </p>
          </div>
        </div>

        <div className="resource-detail-tags">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <HeartPulse size={14} /> 适合情绪：
            </span>
            <Tag color={moodLevelColor(resource.suitable_mood_level_min)}>
              {MOOD_LEVEL_LABELS[resource.suitable_mood_level_min]}
            </Tag>
            <span className="muted">至</span>
            <Tag color={moodLevelColor(resource.suitable_mood_level_max)}>
              {MOOD_LEVEL_LABELS[resource.suitable_mood_level_max]}
            </Tag>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <span className="muted">相关标签：</span>
            {resource.mood_tags.map((tag) => (
              <Tag key={tag} color={MOOD_TAG_COLORS[tag]}>
                {MOOD_TAG_LABELS[tag]}
              </Tag>
            ))}
          </div>
        </div>

        <div
          className="tone-strip"
          style={{
            height: 12,
            borderRadius: 999,
            marginTop: 20,
            marginBottom: 24,
            background: moodLevelColor(Math.round(avgLevel)),
          }}
        />

        {(resource.type === 'audio' || resource.type === 'breathing') && (
          <div className="panel audio-player" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Button
                type="primary"
                shape="circle"
                size="large"
                onClick={togglePlay}
                style={{ width: 56, height: 56 }}
              >
                {playing ? '⏸' : '▶'}
              </Button>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{playing ? '正在播放...' : '点击开始'}</span>
                  {resource.duration && (
                    <span className="muted">
                      {Math.floor((playProgress / 100) * resource.duration)}:{String(Math.floor(((playProgress / 100) * resource.duration * 60) % 60)).padStart(2, '0')}
                      {' / '}
                      {resource.duration}:00
                    </span>
                  )}
                </div>
                <div
                  style={{
                    height: 6,
                    background: 'var(--surface-strong)',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${playProgress}%`,
                      background: 'var(--primary)',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="panel resource-content">
          {formattedContent}
        </div>
      </article>
    </main>
  );
}
