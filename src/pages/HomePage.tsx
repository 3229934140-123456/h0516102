import React, { useEffect, useState } from 'react';
import { Flame, TrendingUp, Bell, Loader2, AlertCircle } from 'lucide-react';
import type { Debate, Tag } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi, tagApi } from '@/api/client';
import { Layout } from '@/components/Layout';
import { DebateCard } from '@/components/DebateCard';
import { TagChip } from '@/components/TagChip';
import Empty from '@/components/Empty';
import { useNavigate } from 'react-router-dom';

interface HomePageProps {}

export const HomePage: React.FC<HomePageProps> = () => {
  const navigate = useNavigate();
  const { currentUser, followingTags, setFollowingTags, setTags } = useAppStore();
  const [hotDebates, setHotDebates] = useState<Debate[]>([]);
  const [feedDebates, setFeedDebates] = useState<Debate[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const requests: Promise<any>[] = [
          debateApi.getDebates({ status: 'active', sortBy: 'popular', pageSize: 8 }),
          tagApi.getPopularTags(12),
        ];

        if (currentUser) {
          requests.push(
            debateApi.getUserFeed(currentUser.id),
            tagApi.getAllTags()
          );
        }

        const [hotDebatesRes, popularTagsRes, feedRes, allTagsRes] = await Promise.all(requests);

        if (hotDebatesRes.data.success) {
          setHotDebates(hotDebatesRes.data.data?.debates || []);
        }

        if (popularTagsRes.data.success) {
          setPopularTags(popularTagsRes.data.data || []);
        }

        if (feedRes?.data.success) {
          setFeedDebates(feedRes.data.data || []);
        }

        if (allTagsRes?.data.success && currentUser) {
          setTags(allTagsRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch home data:', err);
        setError('加载数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser, setTags]);

  useEffect(() => {
    if (currentUser) {
      const fetchFollowingTags = async () => {
        try {
          const res = await tagApi.getAllTags();
          if (res.data.success) {
            const allTags = res.data.data || [];
            setFollowingTags(allTags.slice(0, 3));
          }
        } catch (err) {
          console.error('Failed to fetch following tags:', err);
        }
      };
      fetchFollowingTags();
    }
  }, [currentUser, setFollowingTags]);

  const handleDebateClick = (debate: Debate) => {
    navigate(`/debate/${debate.id}`);
  };

  const handleTagClick = (tag: Tag) => {
    navigate(`/archive?tagId=${tag.id}`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-gold animate-spin" />
            <p className="text-primary-600 font-medium">加载中...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-pro" />
            <p className="text-primary-700 font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              重新加载
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-pro-100 rounded-lg">
              <Flame className="w-6 h-6 text-pro" />
            </div>
            <h2 className="font-display text-2xl font-bold text-primary-900">热门辩论</h2>
            <span className="px-2 py-1 bg-primary-100 text-primary-600 text-sm rounded-full">
              进行中
            </span>
          </div>

          {hotDebates.length === 0 ? (
            <div className="bg-white rounded-xl p-8">
              <Empty />
              <p className="text-center text-primary-500 mt-4">暂无热门辩论</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {hotDebates.map((debate) => (
                <DebateCard
                  key={debate.id}
                  debate={debate}
                  onClick={() => handleDebateClick(debate)}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gold-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-gold" />
            </div>
            <h2 className="font-display text-2xl font-bold text-primary-900">热门标签</h2>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-card">
            <div className="flex flex-wrap gap-3">
              {popularTags.length === 0 ? (
                <p className="text-primary-500">暂无热门标签</p>
              ) : (
                popularTags.map((tag) => (
                  <TagChip
                    key={tag.id}
                    tag={tag}
                    size="md"
                    onClick={() => handleTagClick(tag)}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        {currentUser && (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-con-100 rounded-lg">
                <Bell className="w-6 h-6 text-con" />
              </div>
              <h2 className="font-display text-2xl font-bold text-primary-900">关注推送</h2>
              {followingTags.length > 0 && (
                <span className="px-2 py-1 bg-con-100 text-con text-sm rounded-full">
                  基于你关注的 {followingTags.length} 个标签
                </span>
              )}
            </div>

            {feedDebates.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-primary-400" />
                </div>
                <p className="text-primary-600 font-medium mb-2">暂无关注推送</p>
                <p className="text-primary-500 text-sm">
                  关注更多标签，获取相关辩题推送
                </p>
                <button
                  onClick={() => navigate('/archive')}
                  className="mt-4 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                >
                  浏览更多辩题
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {feedDebates.map((debate) => (
                  <DebateCard
                    key={debate.id}
                    debate={debate}
                    onClick={() => handleDebateClick(debate)}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </Layout>
  );
};

export default HomePage;
