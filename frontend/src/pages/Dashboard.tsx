import { Alert, Button, List, Statistic, Tag } from 'antd';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { AssessmentCard } from '../components/common/AssessmentCard';
import { EmptyState } from '../components/common/EmptyState';
import { MoodSelector } from '../components/common/MoodSelector';
import { MoodTrendChart } from '../components/common/MoodTrendChart';
import { ResourceCard } from '../components/common/ResourceCard';
import { getAssessments } from '../api/assessment';
import { getRecommendedResources } from '../api/resource';
import { useAuth } from '../hooks/useAuth';
import { useMoodStats } from '../hooks/useMoodStats';
import { useMoodStore } from '../stores/moodStore';
import type { Assessment, ResourceRecommendResult } from '../types';
import { useState } from 'react';
import { moodLevelColor, moodLevelText, MOOD_TAG_COLORS } from '../utils/moodColor';
import { MOOD_TAG_LABELS } from '../constants/mood';
import { RESOURCE_TYPE_ICONS } from '../constants/resource';

export function Dashboard() {
  const { token } = useAuth();
  const { moods, trend, loadMoods, loadTrend, createMood } = useMoodStore();
  const stats = useMoodStats(moods);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [recommendResult, setRecommendResult] = useState<ResourceRecommendResult | null>(null);
  const [loadingRecommend, setLoadingRecommend] = useState(false);

  useEffect(() => {
    if (!token) return;
    loadMoods();
    loadTrend();
    getAssessments().then((items) => setAssessments(items.slice(0, 2))).catch(() => setAssessments([]));
    setLoadingRecommend(true);
    getRecommendedResources(4)
      .then((result) => setRecommendResult(result))
      .catch(() => setRecommendResult(null))
      .finally(() => setLoadingRecommend(false));
  }, [token, loadMoods, loadTrend]);

  return (
    <main className="page">
      <h1 className="page-title">心情花园</h1>
      <p className="page-kicker">用每日情绪、测评和日记把心理状态从模糊感受变成可以观察的线索。</p>

      {recommendResult?.is_low_mood && (
        <Alert
          className="low-mood-alert"
          showIcon
          icon={<HeartPulse size={24} />}
          type="warning"
          message={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span>
                <strong>最近情绪有些低落</strong>
                <Tag color={moodLevelColor(Math.round(recommendResult.avg_mood_level))}>
                  {moodLevelText(Math.round(recommendResult.avg_mood_level))}
                </Tag>
                {recommendResult.dominant_tags.length > 0 && (
                  <span className="muted" style={{ marginLeft: 8 }}>
                    主要感受：
                    {recommendResult.dominant_tags.map((tag) => (
                      <Tag key={tag} color={MOOD_TAG_COLORS[tag]} style={{ marginLeft: 4 }}>
                        {MOOD_TAG_LABELS[tag]}
                      </Tag>
                    ))}
                  </span>
                )}
              </span>
              <Button type="primary" size="small">
                <Link to="/resources">看看有什么可以帮助你的 →</Link>
              </Button>
            </div>
          }
          description="我们为你准备了一些心理资源，希望能帮你度过这段时间。"
          style={{ marginBottom: 18 }}
        />
      )}

      <section className="grid three" style={{ marginBottom: 18 }}>
        <div className="panel">
          <Statistic title="平均情绪" value={stats.avgMood} suffix="/ 10" />
        </div>
        <div className="panel">
          <Statistic title="记录次数" value={stats.total} />
        </div>
        <div className="panel">
          <Statistic title="主要标签" value={stats.dominantTag} />
        </div>
      </section>

      {recommendResult?.is_low_mood && recommendResult.resources.length > 0 && (
        <section style={{ marginBottom: 18 }} className="panel">
          <div className="toolbar">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <HeartPulse size={18} style={{ color: 'var(--danger)' }} />
              为你推荐
            </h2>
            <Button>
              <Link to="/resources">查看全部资源</Link>
            </Button>
          </div>
          <List
            grid={{ gutter: 16, column: 2 }}
            dataSource={recommendResult.resources.slice(0, 2)}
            renderItem={(resource) => (
              <List.Item>
                <ResourceCard resource={resource} />
              </List.Item>
            )}
          />
        </section>
      )}

      <section className="grid two">
        <div className="panel">
          <h2>本周情绪曲线</h2>
          {trend.length ? <MoodTrendChart data={trend} /> : <EmptyState title="暂无曲线" description="记录一次心情后会生成趋势。" />}
        </div>
        <div className="panel">
          <h2>快速记录</h2>
          <MoodSelector compact onSubmit={createMood} />
        </div>
      </section>

      {!recommendResult?.is_low_mood && recommendResult?.resources.length > 0 && (
        <section style={{ marginTop: 18 }} className="panel">
          <div className="toolbar">
            <h2>心理资源库</h2>
            <Button>
              <Link to="/resources">查看全部</Link>
            </Button>
          </div>
          <List
            grid={{ gutter: 16, column: 2 }}
            dataSource={recommendResult.resources.slice(0, 2)}
            renderItem={(resource) => (
              <List.Item>
                <ResourceCard resource={resource} />
              </List.Item>
            )}
          />
        </section>
      )}

      <section style={{ marginTop: 18 }} className="panel">
        <div className="toolbar">
          <h2>最新测评推荐</h2>
          <Button>
            <Link to="/assessments">查看全部</Link>
          </Button>
        </div>
        {assessments.length ? (
          <List
            grid={{ gutter: 16, column: 2 }}
            dataSource={assessments}
            renderItem={(assessment) => (
              <List.Item>
                <AssessmentCard assessment={assessment} onStart={() => { location.href = '/assessments'; }} />
              </List.Item>
            )}
          />
        ) : (
          <EmptyState title="暂无测评" description="后端初始化后会写入焦虑和睡眠测评。" />
        )}
      </section>
    </main>
  );
}

