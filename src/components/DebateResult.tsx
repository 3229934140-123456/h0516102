import React, { useState, useEffect } from 'react';
import { Trophy, Crown, Star, TrendingUp, Award, Share2 } from 'lucide-react';
import type { Debate, Opinion } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { opinionApi } from '@/api/client';
import { calculatePercentage, formatNumber, getSideName, getSideColor, copyToClipboard, generateInviteLink } from '@/utils/format';
import { SupportBar } from '@/components/SupportBar';

interface DebateResultProps {
  debate: Debate;
}

export const DebateResult: React.FC<DebateResultProps> = ({ debate }) => {
  const [topOpinions, setTopOpinions] = useState<Opinion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const { pro, con } = calculatePercentage(debate.proSupportCount, debate.conSupportCount);
  const totalVotes = debate.proSupportCount + debate.conSupportCount;
  const winner = debate.winner;
  const winnerColor = winner ? getSideColor(winner) : '#D4AF37';
  const winnerName = winner ? getSideName(winner) : '';

  useEffect(() => {
    const fetchTopOpinions = async () => {
      try {
        const response = await opinionApi.getHighlights(debate.id);
        if (response.data.success) {
          setTopOpinions(response.data.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch top opinions:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTopOpinions();
  }, [debate.id]);

  const handleShare = async () => {
    const link = generateInviteLink(debate.id.toString());
    const success = await copyToClipboard(link);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const proOpinions = topOpinions.filter((o) => o.side === 'pro');
  const conOpinions = topOpinions.filter((o) => o.side === 'con');

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in">
      <div className="relative bg-gradient-to-r from-primary-900 to-primary-800 p-8 text-center">
        <div className="absolute top-4 right-4">
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm transition-colors"
          >
            <Share2 className="w-4 h-4" />
            {copied ? '已复制' : '分享'}
          </button>
        </div>

        <div className="mb-4">
          <Trophy className="w-16 h-16 text-gold mx-auto animate-pulse-soft" />
        </div>

        <h2 className="font-display text-3xl font-bold text-white mb-2">辩论结束</h2>

        {winner ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-lg" style={{ backgroundColor: winnerColor }}>
            <Crown className="w-6 h-6" />
            {winnerName}获胜
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold rounded-full text-primary-900 font-bold text-lg">
            <Award className="w-6 h-6" />
            平局
          </div>
        )}
      </div>

      <div className="p-6">
        <h3 className="font-display text-xl font-bold text-primary-900 mb-4 text-center">
          {debate.title}
        </h3>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-pro-50 rounded-xl">
            <p className="text-sm text-pro mb-1">正方支持</p>
            <p className="text-2xl font-bold text-pro">{pro}%</p>
            <p className="text-xs text-primary-500">{formatNumber(debate.proSupportCount)} 人</p>
          </div>
          <div className="text-center p-4 bg-primary-50 rounded-xl">
            <p className="text-sm text-primary-600 mb-1">总参与</p>
            <p className="text-2xl font-bold text-primary-900">{formatNumber(totalVotes)}</p>
            <p className="text-xs text-primary-500">
              <TrendingUp className="w-3 h-3 inline mr-1" />
              {formatNumber(topOpinions.length)} 条优质论点
            </p>
          </div>
          <div className="text-center p-4 bg-con-50 rounded-xl">
            <p className="text-sm text-con mb-1">反方支持</p>
            <p className="text-2xl font-bold text-con">{con}%</p>
            <p className="text-xs text-primary-500">{formatNumber(debate.conSupportCount)} 人</p>
          </div>
        </div>

        <div className="mb-6">
          <SupportBar
            proCount={debate.proSupportCount}
            conCount={debate.conSupportCount}
            showLabels={true}
            showNumbers={false}
            size="lg"
          />
        </div>

        <div className="border-t border-primary-200 pt-6">
          <h4 className="font-display text-lg font-bold text-primary-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-gold fill-gold" />
            优质论点
          </h4>

          {isLoading ? (
            <div className="text-center py-8 text-primary-500">加载中...</div>
          ) : topOpinions.length === 0 ? (
            <div className="text-center py-8 text-primary-500">暂无优质论点</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="text-sm font-semibold text-pro mb-3">正方论点</h5>
                <div className="space-y-3">
                  {proOpinions.slice(0, 3).map((opinion) => (
                    <div
                      key={opinion.id}
                      className="bg-pro-50 p-3 rounded-lg border-l-4 border-pro"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <img
                          src={opinion.user.avatar}
                          alt={opinion.user.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm font-medium text-primary-900">
                          {opinion.user.name}
                        </span>
                      </div>
                      <p className="text-sm text-primary-700 line-clamp-3">
                        {opinion.content}
                      </p>
                      <p className="text-xs text-pro mt-2">
                        {formatNumber(opinion.likeCount)} 赞
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="text-sm font-semibold text-con mb-3">反方论点</h5>
                <div className="space-y-3">
                  {conOpinions.slice(0, 3).map((opinion) => (
                    <div
                      key={opinion.id}
                      className="bg-con-50 p-3 rounded-lg border-l-4 border-con"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <img
                          src={opinion.user.avatar}
                          alt={opinion.user.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm font-medium text-primary-900">
                          {opinion.user.name}
                        </span>
                      </div>
                      <p className="text-sm text-primary-700 line-clamp-3">
                        {opinion.content}
                      </p>
                      <p className="text-xs text-con mt-2">
                        {formatNumber(opinion.likeCount)} 赞
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
