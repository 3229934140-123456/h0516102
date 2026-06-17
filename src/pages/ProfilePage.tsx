import React, { useEffect, useState } from 'react';
import {
  User,
  Hash,
  MessageSquare,
  Calendar,
  X,
  Loader2,
  AlertCircle,
  Trophy,
  ThumbsUp,
  ThumbsDown,
  Star,
  LogOut,
} from 'lucide-react';
import type { Debate, Opinion, Tag } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi, userApi, opinionApi } from '@/api/client';
import { formatDate, formatNumber, getSideName, getSideColor } from '@/utils/format';
import { Layout } from '@/components/Layout';
import { TagChip } from '@/components/TagChip';
import Empty from '@/components/Empty';
import { useNavigate } from 'react-router-dom';

interface ProfilePageProps {}

type TabType = 'tags' | 'debates' | 'opinions';

interface UserOpinion extends Opinion {
  debate?: Debate;
}

export const ProfilePage: React.FC<ProfilePageProps> = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    followingTags,
    setFollowingTags,
    toggleTagFollow,
    setCurrentUser,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabType>('tags');
  const [userDebates, setUserDebates] = useState<Debate[]>([]);
  const [userOpinions, setUserOpinions] = useState<UserOpinion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unfollowLoading, setUnfollowLoading] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser) return;

      try {
        setLoading(true);
        setError(null);

        const [debatesRes, followingRes] = await Promise.all([
          debateApi.getUserDebates(currentUser.id),
          userApi.getFollowingTags(currentUser.id),
        ]);

        if (debatesRes.data.success) {
          setUserDebates(debatesRes.data.data || []);
        }

        if (followingRes?.data.success) {
          setFollowingTags(followingRes.data.data || []);
        }

        if (currentUser) {
          const allDebates = debatesRes.data.data || [];
          const opinionsWithDebate: UserOpinion[] = [];

          for (const debate of allDebates) {
            try {
              const opinionsRes = await opinionApi.getOpinions(debate.id);
              if (opinionsRes.data.success) {
                const userOps = opinionsRes.data.data?.filter(
                  (op) => op.userId === currentUser.id
                ) || [];
                opinionsWithDebate.push(
                  ...userOps.map((op) => ({ ...op, debate }))
                );
              }
            } catch {
              // ignore individual errors
            }
          }

          opinionsWithDebate.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

          setUserOpinions(opinionsWithDebate);
        }
      } catch (err) {
        console.error('Failed to fetch user data:', err);
        setError('加载用户数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [currentUser, setFollowingTags]);

  const handleUnfollowTag = async (tag: Tag) => {
    if (!currentUser || unfollowLoading === tag.id) return;

    try {
      setUnfollowLoading(tag.id);
      await userApi.unfollowTag(currentUser.id, tag.id);
      toggleTagFollow(tag);
    } catch (err) {
      console.error('Failed to unfollow tag:', err);
    } finally {
      setUnfollowLoading(null);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/');
  };

  const handleDebateClick = (debate: Debate) => {
    navigate(`/debate/${debate.id}`);
  };

  const tabs = [
    { id: 'tags', label: '关注标签', icon: Hash, count: followingTags.length },
    { id: 'debates', label: '参与辩论', icon: MessageSquare, count: userDebates.length },
    { id: 'opinions', label: '发表观点', icon: MessageSquare, count: userOpinions.length },
  ];

  if (!currentUser) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <User className="w-16 h-16 text-primary-300 mx-auto mb-4" />
            <p className="text-primary-600 mb-4">请先登录后查看个人中心</p>
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              去登录
            </button>
          </div>
        </div>
      </Layout>
    );
  }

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
      <div className="max-w-4xl mx-auto animate-fade-in">
        <div className="bg-white rounded-2xl shadow-card overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-primary-900 to-primary-800 p-8 text-center">
            <div className="relative inline-block mb-4">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-24 h-24 rounded-full border-4 border-gold shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-gold rounded-full flex items-center justify-center">
                <Trophy className="w-4 h-4 text-primary-900" />
              </div>
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-2">
              {currentUser.name}
            </h1>
            <p className="text-primary-300 text-sm mb-4">
              <Calendar className="w-4 h-4 inline mr-1" />
              加入于 {formatDate(currentUser.createdAt)}
            </p>
            <div className="flex items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {formatNumber(userDebates.length)}
                </p>
                <p className="text-primary-300 text-xs">参与辩论</p>
              </div>
              <div className="w-px h-8 bg-primary-700"></div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {formatNumber(userOpinions.length)}
                </p>
                <p className="text-primary-300 text-xs">发表观点</p>
              </div>
              <div className="w-px h-8 bg-primary-700"></div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {formatNumber(followingTags.length)}
                </p>
                <p className="text-primary-300 text-xs">关注标签</p>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-primary-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-primary-600 hover:text-pro transition-colors"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="flex border-b border-primary-100">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-semibold transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-gold'
                    : 'text-primary-600 hover:text-primary-900'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    activeTab === tab.id
                      ? 'bg-gold-100 text-gold'
                      : 'bg-primary-100 text-primary-600'
                  }`}
                >
                  {tab.count}
                </span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold"></div>
                )}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'tags' && (
              <div className="space-y-4">
              {followingTags.length === 0 ? (
                <div className="text-center py-12">
                  <Empty />
                  <p className="text-primary-600 font-medium mt-4">
                    还没有关注任何标签
                  </p>
                  <p className="text-primary-500 text-sm mt-2">
                    关注感兴趣的标签，获取相关辩题推送
                  </p>
                  <button
                    onClick={() => navigate('/archive')}
                    className="mt-4 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                  >
                    浏览标签
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {followingTags.map((tag: Tag) => (
                    <div
                      key={tag.id}
                      className="flex items-center justify-between p-4 bg-primary-50 rounded-lg"
                    >
                      <TagChip tag={tag} showFollow={false} size="md" />
                      <button
                        onClick={() => handleUnfollowTag(tag)}
                        disabled={unfollowLoading === tag.id}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-primary-600 hover:text-pro transition-colors"
                      >
                        {unfollowLoading === tag.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                        取消关注
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {activeTab === 'debates' && (
              <div className="space-y-4">
                {userDebates.length === 0 ? (
                  <div className="text-center py-12">
                    <Empty />
                    <p className="text-primary-600 font-medium mt-4">
                      还没有参与任何辩论
                    </p>
                    <p className="text-primary-500 text-sm mt-2">
                      选择一个感兴趣的辩题，发表你的观点
                    </p>
                    <button
                      onClick={() => navigate('/')}
                      className="mt-4 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                    >
                      浏览辩题
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userDebates.map((debate) => {
                      const winnerColor = debate.winner
                        ? getSideColor(debate.winner)
                        : '#D4AF37';
                      const winnerName = debate.winner
                        ? getSideName(debate.winner)
                        : '平局';

                      return (
                        <div
                          key={debate.id}
                          className="bg-primary-50 rounded-lg p-4 hover:bg-primary-100 transition-colors cursor-pointer"
                          onClick={() => handleDebateClick(debate)}
                        >
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {debate.status === 'ended' && debate.winner && (
                                  <span
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                                    style={{ backgroundColor: winnerColor }}
                                  >
                                    <Trophy className="w-3 h-3" />
                                    {winnerName}胜
                                  </span>
                                )}
                                <span className="text-xs text-primary-500">
                                  {debate.status === 'active' ? '进行中' : '已结束'}
                                </span>
                              </div>
                              <h3 className="font-display font-bold text-primary-900 hover:text-gold transition-colors">
                                {debate.title}
                              </h3>
                            </div>
                            <div className="flex gap-2">
                              <div className="flex items-center gap-1 text-pro">
                                <ThumbsUp className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                  {formatNumber(debate.proSupportCount)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-con">
                                <ThumbsDown className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                  {formatNumber(debate.conSupportCount)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-primary-200">
                            <div className="flex flex-wrap gap-2">
                              {debate.tags.slice(0, 2).map((tag) => (
                                <TagChip
                                  key={tag.id}
                                  tag={tag}
                                  showFollow={false}
                                  showCount={false}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-primary-500">
                              {formatDate(debate.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'opinions' && (
              <div className="space-y-4">
                {userOpinions.length === 0 ? (
                  <div className="text-center py-12">
                    <Empty />
                    <p className="text-primary-600 font-medium mt-4">
                      还没有发表任何观点
                    </p>
                    <p className="text-primary-500 text-sm mt-2">
                      参与辩论，发表你的见解
                    </p>
                    <button
                      onClick={() => navigate('/')}
                      className="mt-4 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                    >
                      浏览辩题
                    </button>
                  </div>
                ) : (
                    <div className="space-y-4">
                      {userOpinions.map((opinion) => {
                        const sideColor = getSideColor(opinion.side);
                        return (
                          <div
                            key={opinion.id}
                            className="bg-primary-50 rounded-lg p-4 cursor-pointer hover:bg-primary-100 transition-colors"
                            onClick={() => opinion.debate && handleDebateClick(opinion.debate)}
                          >
                            {opinion.debate && (
                              <p className="text-sm font-semibold text-primary-900 mb-2 hover:text-gold transition-colors">
                              {opinion.debate.title}
                            </p>
                            )}
                            <div className="flex items-center gap-2 mb-2">
                              <span
                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{
                                  backgroundColor: `${sideColor}20`,
                                  color: sideColor,
                                }}
                              >
                                {getSideName(opinion.side)}
                              </span>
                              <span className="text-xs text-primary-500">
                                {formatDate(opinion.createdAt)}
                              </span>
                              {opinion.isHighlight && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gold-100 text-gold">
                                  <Star className="w-3 h-3 fill-gold" />
                                  优质论点
                                </span>
                              )}
                            </div>
                            <p className="text-primary-800 mb-3">{opinion.content}</p>
                            <div className="flex items-center gap-4 text-sm text-primary-600">
                              <span className="flex items-center gap-1">
                                <ThumbsUp className="w-4 h-4 text-pro" />
                                {formatNumber(opinion.likeCount)} 赞
                              </span>
                              {opinion.children && opinion.children.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="w-4 h-4 text-con" />
                                  {opinion.children.length} 回复
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
