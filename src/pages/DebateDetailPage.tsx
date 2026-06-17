import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Users,
  MessageCircle,
  Share2,
  UserPlus,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  BarChart3,
  Trophy,
} from 'lucide-react';
import type { Debate, Opinion, Invitation, DebateSide } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi, opinionApi } from '@/api/client';
import { formatNumber, getSideName, copyToClipboard, generateInviteLink } from '@/utils/format';
import { Layout } from '@/components/Layout';
import { CountdownTimer } from '@/components/CountdownTimer';
import { SupportBar } from '@/components/SupportBar';
import { SideSelector } from '@/components/SideSelector';
import { OpinionForm } from '@/components/OpinionForm';
import { OpinionNode } from '@/components/OpinionNode';
import { DebateResult } from '@/components/DebateResult';
import { TagChip } from '@/components/TagChip';
import Empty from '@/components/Empty';
import { useParams, useNavigate } from 'react-router-dom';

interface DebateDetailPageProps {}

interface DebateStats {
  proOpinionCount: number;
  conOpinionCount: number;
  totalOpinionCount: number;
}

export const DebateDetailPage: React.FC<DebateDetailPageProps> = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentUser,
    currentDebate,
    setCurrentDebate,
    opinions,
    setOpinions,
    selectedSide,
    setSelectedSide,
    setReplyToOpinion,
    userParticipation,
    setUserParticipation,
  } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<DebateStats | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteSide, setInviteSide] = useState<DebateSide>('pro');
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);

  useEffect(() => {
    const fetchDebateData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);

        const debateId = parseInt(id, 10);
        const [debateRes, opinionsRes, statsRes] = await Promise.all([
          debateApi.getDebateById(debateId),
          opinionApi.getOpinions(debateId),
          debateApi.getDebateStats(debateId),
        ]);

        if (debateRes.data.success) {
          const debate = debateRes.data.data;
          setCurrentDebate(debate || null);

          if (debate && currentUser) {
            const participationRes = await debateApi.getParticipation(debateId, currentUser.id);
            if (participationRes.data.success && participationRes.data.data) {
              setUserParticipation(debateId, participationRes.data.data);
              setSelectedSide(participationRes.data.data.side);
            }
          }
        }

        if (opinionsRes.data.success) {
          setOpinions(opinionsRes.data.data || []);
        }

        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch debate data:', err);
        setError('加载辩论详情失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchDebateData();

    return () => {
      setCurrentDebate(null);
      setOpinions([]);
      setSelectedSide(null);
      setReplyToOpinion(null);
    };
  }, [id, currentUser, setCurrentDebate, setOpinions, setSelectedSide, setReplyToOpinion, setUserParticipation]);

  const handleCreateInvitation = async () => {
    if (!currentDebate || !currentUser || creatingInvite) return;

    try {
      setCreatingInvite(true);
      const res = await debateApi.createInvitation(currentDebate.id, {
        inviterId: currentUser.id,
        targetSide: inviteSide,
      });

      if (res.data.success && res.data.data) {
        const invitation: Invitation = res.data.data;
        const link = generateInviteLink(invitation.id);
        setInviteLink(link);
      }
    } catch (err) {
      console.error('Failed to create invitation:', err);
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleCopyLink = async () => {
    if (!inviteLink) return;
    const success = await copyToClipboard(inviteLink);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const refreshAllDebateData = async () => {
    if (!currentDebate) return;
    try {
      const [opinionsRes, statsRes, debateRes] = await Promise.all([
        opinionApi.getOpinions(currentDebate.id),
        debateApi.getDebateStats(currentDebate.id),
        debateApi.getDebateById(currentDebate.id),
      ]);
      if (opinionsRes.data.success) {
        setOpinions(opinionsRes.data.data || []);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
      if (debateRes.data.success && debateRes.data.data) {
        setCurrentDebate(debateRes.data.data);
      }
    } catch (err) {
      console.error('Failed to refresh debate data:', err);
    }
  };

  const handleOpinionSuccess = async () => {
    await refreshAllDebateData();
  };

  const proOpinions = opinions.filter((o) => o.side === 'pro' && !o.parentId);
  const conOpinions = opinions.filter((o) => o.side === 'con' && !o.parentId);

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

  if (error || !currentDebate) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-pro" />
            <p className="text-primary-700 font-medium">{error || '辩论不存在'}</p>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              返回首页
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {currentDebate.status === 'ended' ? (
          <DebateResult debate={currentDebate} />
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-card overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-primary-900 to-primary-800 p-8">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="font-display text-3xl font-bold text-white mb-4">
                      {currentDebate.title}
                    </h1>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={currentDebate.creator.avatar}
                          alt={currentDebate.creator.name}
                          className="w-8 h-8 rounded-full border-2 border-gold"
                        />
                        <span className="text-primary-200 text-sm">
                          由 {currentDebate.creator.name} 发起
                        </span>
                      </div>
                      <CountdownTimer
                        endTime={currentDebate.endTime}
                        status={currentDebate.status}
                        showIcon={true}
                        variant="default"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setInviteModalOpen(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      邀请好友
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-colors">
                      <Share2 className="w-4 h-4" />
                      分享
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {currentDebate.tags.map((tag) => (
                    <TagChip key={tag.id} tag={tag} showFollow={false} showCount={false} />
                  ))}
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-pro-50 p-5 rounded-xl border-l-4 border-pro">
                    <p className="text-xs text-pro font-bold mb-2 uppercase tracking-wide">正方立场</p>
                    <p className="text-primary-800 font-medium">{currentDebate.proPosition}</p>
                  </div>
                  <div className="bg-con-50 p-5 rounded-xl border-l-4 border-con">
                    <p className="text-xs text-con font-bold mb-2 uppercase tracking-wide">反方立场</p>
                    <p className="text-primary-800 font-medium">{currentDebate.conPosition}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <SupportBar
                    proCount={currentDebate.proSupportCount}
                    conCount={currentDebate.conSupportCount}
                    showLabels={true}
                    showNumbers={true}
                    size="lg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-primary-50 rounded-xl">
                    <Users className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-primary-900">
                      {formatNumber(currentDebate.proSupportCount + currentDebate.conSupportCount)}
                    </p>
                    <p className="text-sm text-primary-600">参与人数</p>
                  </div>
                  <div className="text-center p-4 bg-primary-50 rounded-xl">
                    <MessageCircle className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-primary-900">
                      {formatNumber(stats?.totalOpinionCount || 0)}
                    </p>
                    <p className="text-sm text-primary-600">观点总数</p>
                  </div>
                  <div className="text-center p-4 bg-primary-50 rounded-xl">
                    <BarChart3 className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-xl font-bold text-pro">
                        {formatNumber(stats?.proOpinionCount || 0)}
                      </span>
                      <span className="text-primary-400">:</span>
                      <span className="text-xl font-bold text-con">
                        {formatNumber(stats?.conOpinionCount || 0)}
                      </span>
                    </div>
                    <p className="text-sm text-primary-600">正/反观点</p>
                  </div>
                </div>

                <SideSelector debate={currentDebate} />
              </div>
            </div>

            <div className="mb-6">
              <OpinionForm debate={currentDebate} onSuccess={handleOpinionSuccess} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-pro"></div>
                  <h3 className="font-display text-xl font-bold text-primary-900">正方观点</h3>
                  <span className="px-2 py-0.5 bg-pro-100 text-pro text-sm rounded-full">
                    {proOpinions.length} 条
                  </span>
                </div>
                {proOpinions.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center">
                    <Empty />
                    <p className="text-primary-500 mt-4">暂无正方观点</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {proOpinions.map((opinion) => (
                      <OpinionNode key={opinion.id} opinion={opinion} depth={0} onLikeSuccess={refreshAllDebateData} />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-con"></div>
                  <h3 className="font-display text-xl font-bold text-primary-900">反方观点</h3>
                  <span className="px-2 py-0.5 bg-con-100 text-con text-sm rounded-full">
                    {conOpinions.length} 条
                  </span>
                </div>
                {conOpinions.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center">
                    <Empty />
                    <p className="text-primary-500 mt-4">暂无反方观点</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {conOpinions.map((opinion) => (
                      <OpinionNode key={opinion.id} opinion={opinion} depth={0} onLikeSuccess={refreshAllDebateData} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {inviteModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-xl font-bold text-primary-900">邀请好友</h3>
                <button
                  onClick={() => {
                    setInviteModalOpen(false);
                    setInviteLink('');
                  }}
                  className="p-2 hover:bg-primary-100 rounded-full transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="text-primary-600 mb-6">
                选择邀请好友加入的阵营，生成专属邀请链接
              </p>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-primary-900 mb-3">
                  选择邀请阵营
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setInviteSide('pro')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      inviteSide === 'pro'
                        ? 'border-pro bg-pro-50'
                        : 'border-primary-200 hover:border-pro'
                    }`}
                  >
                    <p className="font-bold text-pro">正方</p>
                    <p className="text-xs text-primary-600 mt-1 line-clamp-2">
                      {currentDebate.proPosition}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInviteSide('con')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      inviteSide === 'con'
                        ? 'border-con bg-con-50'
                        : 'border-primary-200 hover:border-con'
                    }`}
                  >
                    <p className="font-bold text-con">反方</p>
                    <p className="text-xs text-primary-600 mt-1 line-clamp-2">
                      {currentDebate.conPosition}
                    </p>
                  </button>
                </div>
              </div>

              {inviteLink ? (
                <div className="space-y-4">
                  <div className="bg-primary-50 p-4 rounded-xl">
                    <p className="text-sm text-primary-600 mb-2">邀请链接：</p>
                    <p className="text-sm text-primary-800 break-all font-mono bg-white p-2 rounded border border-primary-200">
                      {inviteLink}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gold text-primary-900 font-semibold rounded-xl hover:bg-gold-400 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        复制链接
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleCreateInvitation}
                  disabled={creatingInvite}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gold text-primary-900 font-semibold rounded-xl hover:bg-gold-400 disabled:bg-primary-300 disabled:cursor-not-allowed transition-colors"
                >
                  {creatingInvite ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      生成邀请链接
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default DebateDetailPage;
