import { Button, List, Segmented, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import { ResourceCard } from '../components/common/ResourceCard';
import { EmptyState } from '../components/common/EmptyState';
import { getRecommendedResources, getResources } from '../api/resource';
import { useAuth } from '../hooks/useAuth';
import type { Resource, ResourceRecommendResult } from '../types';
import { RESOURCE_TYPE_LABELS } from '../constants/resource';
import { moodLevelColor, moodLevelText } from '../utils/moodColor';
import { MOOD_TAG_LABELS } from '../constants/mood';

type FilterType = 'all' | 'article' | 'breathing' | 'audio';

export function Resources() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>([]);
  const [recommendResult, setRecommendResult] = useState<ResourceRecommendResult | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(false);
  const [showRecommended, setShowRecommended] = useState(true);

  useEffect(() => {
    if (!token) return;
    loadResources();
  }, [token, filter]);

  useEffect(() => {
    if (!token) return;
    loadRecommendations();
  }, [token]);

  function loadResources() {
    setLoading(true);
    const params = filter !== 'all' ? { type: filter } : undefined;
    getResources(params)
      .then((items) => setResources(items))
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
  }

  function loadRecommendations() {
    getRecommendedResources(6)
      .then((result) => setRecommendResult(result))
      .catch(() => setRecommendResult(null));
  }

  const filterOptions = [
    { label: '全部', value: 'all' },
    { label: RESOURCE_TYPE_LABELS.article, value: 'article' },
    { label: RESOURCE_TYPE_LABELS.breathing, value: 'breathing' },
    { label: RESOURCE_TYPE_LABELS.audio, value: 'audio' },
  ];

  return (
    <main className="page">
      <h1 className="page-title">心理资源库</h1>
      <p className="page-kicker">
        根据你的情绪状态和测评结果，为你推荐适合的文章、呼吸练习与正念音频。
      </p>

      {recommendResult && recommendResult.resources.length > 0 && (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="toolbar">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              为你推荐
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {recommendResult.is_low_mood && (
                <Tag color={moodLevelColor(Math.round(recommendResult.avg_mood_level))}>
                  {moodLevelText(Math.round(recommendResult.avg_mood_level))}
                </Tag>
              )}
              {recommendResult.dominant_tags.length > 0 && (
                <span className="muted">
                  主要感受：
                  {recommendResult.dominant_tags.map((tag) => (
                    <Tag key={tag} color={MOOD_TAG_COLORS[tag]} style={{ marginLeft: 4 }}>
                      {MOOD_TAG_LABELS[tag]}
                    </Tag>
                  ))}
                </span>
              )}
              <Button size="small" onClick={() => setShowRecommended(!showRecommended)}>
                {showRecommended ? '收起' : '展开'}
              </Button>
            </div>
          </div>
          {showRecommended && (
            <List
              grid={{ gutter: 16, column: 2 }}
              dataSource={recommendResult.resources}
              renderItem={(resource) => (
                <List.Item>
                  <ResourceCard resource={resource} />
                </List.Item>
              )}
            />
          )}
        </section>
      )}

      <section className="panel">
        <div className="toolbar">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={18} />
            全部资源
          </h2>
          <Segmented
            options={filterOptions}
            value={filter}
            onChange={(value) => setFilter(value as FilterType)}
          />
        </div>
        {resources.length ? (
          <List
            grid={{ gutter: 16, column: 2 }}
            dataSource={resources}
            loading={loading}
            renderItem={(resource) => (
              <List.Item>
                <ResourceCard resource={resource} />
              </List.Item>
            )}
          />
        ) : (
          <EmptyState title="暂无资源" description="请稍后再试。" />
        )}
      </section>
    </main>
  );
}
