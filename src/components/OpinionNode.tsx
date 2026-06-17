import React, { useState } from 'react';
import { Heart, Reply, Quote, ChevronDown, ChevronUp, Star } from 'lucide-react';
import type { Opinion } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { opinionApi } from '@/api/client';
import { formatDate, formatNumber, getSideName, getSideColor } from '@/utils/format';

interface OpinionNodeProps {
  opinion: Opinion;
  depth?: number;
  onReply?: (opinion: Opinion) => void;
  onLikeSuccess?: () => void;
}

export const OpinionNode: React.FC<OpinionNodeProps> = ({ opinion, depth = 0, onReply, onLikeSuccess }) => {
  const { currentUser, likedOpinions, setLiked, updateOpinion, setReplyToOpinion } = useAppStore();
  const [showChildren, setShowChildren] = useState(true);
  const [isLikeLoading, setIsLikeLoading] = useState(false);

  const isLiked = likedOpinions.has(opinion.id);
  const sideColor = getSideColor(opinion.side);
  const maxDepth = 3;

  const handleLike = async () => {
    if (!currentUser || isLikeLoading) return;

    setIsLikeLoading(true);
    try {
      const response = await opinionApi.likeOpinion(opinion.id, currentUser.id);
      if (response.data.success) {
        setLiked(opinion.id, response.data.data.liked);
        updateOpinion(opinion.id, { likeCount: response.data.data.likeCount });
        if (onLikeSuccess) {
          onLikeSuccess();
        }
      }
    } catch (error) {
      console.error('Failed to like opinion:', error);
    } finally {
      setIsLikeLoading(false);
    }
  };

  const handleReply = () => {
    if (onReply) {
      onReply(opinion);
    } else {
      setReplyToOpinion(opinion);
    }
  };

  const handleQuote = () => {
    setReplyToOpinion(opinion);
  };

  const borderStyle = depth > 0 ? {
    borderLeft: `2px solid ${depth % 2 === 0 ? '#FF6B3530' : '#1E40AF30'}`,
  } : {};

  return (
    <div className="animate-fade-in">
      <div
        className={`bg-white rounded-lg p-4 ${depth > 0 ? 'ml-6' : ''} relative`}
        style={borderStyle}
      >
        {opinion.isHighlight && (
          <div className="absolute -top-2 -right-2">
            <Star className="w-5 h-5 text-gold fill-gold" />
          </div>
        )}

        <div className="flex items-start gap-3">
          <img
            src={opinion.user.avatar}
            alt={opinion.user.name}
            className="w-10 h-10 rounded-full flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-semibold text-primary-900">{opinion.user.name}</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${sideColor}20`, color: sideColor }}
              >
                {getSideName(opinion.side)}
              </span>
              <span className="text-xs text-primary-400">{formatDate(opinion.createdAt)}</span>
            </div>

            {opinion.referencedOpinion && (
              <div className="bg-primary-50 border-l-2 border-gold p-2 mb-2 rounded text-sm text-primary-600">
                <div className="flex items-center gap-1 mb-1">
                  <Quote className="w-3 h-3 text-gold" />
                  <span className="text-xs font-medium">
                    引用 @{opinion.referencedOpinion.user.name}
                  </span>
                </div>
                <p className="line-clamp-2">{opinion.referencedOpinion.content}</p>
              </div>
            )}

            <p className="text-primary-800 leading-relaxed">{opinion.content}</p>

            <div className="flex items-center gap-4 mt-3">
              <button
                onClick={handleLike}
                disabled={!currentUser || isLikeLoading}
                className={`flex items-center gap-1 transition-colors ${
                  isLiked
                    ? 'text-pro'
                    : 'text-primary-400 hover:text-pro'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-sm">{formatNumber(opinion.likeCount)}</span>
              </button>

              {depth < maxDepth && (
                <button
                  onClick={handleReply}
                  className="flex items-center gap-1 text-primary-400 hover:text-gold transition-colors"
                >
                  <Reply className="w-4 h-4" />
                  <span className="text-sm">反驳</span>
                </button>
              )}

              {depth === 0 && (
                <button
                  onClick={handleQuote}
                  className="flex items-center gap-1 text-primary-400 hover:text-gold transition-colors"
                >
                  <Quote className="w-4 h-4" />
                  <span className="text-sm">引用</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {opinion.children && opinion.children.length > 0 && (
        <div className="mt-2">
          <button
            onClick={() => setShowChildren(!showChildren)}
            className="flex items-center gap-1 text-sm text-primary-500 hover:text-primary-700 ml-6 mb-2"
          >
            {showChildren ? (
              <><ChevronUp className="w-4 h-4" /> 收起 {opinion.children.length} 条回复</>
            ) : (
              <><ChevronDown className="w-4 h-4" /> 展开 {opinion.children.length} 条回复</>
            )}
          </button>

          {showChildren && (
            <div className="space-y-2">
              {opinion.children.map((child) => (
                <OpinionNode
                  key={child.id}
                  opinion={child}
                  depth={depth + 1}
                  onReply={onReply}
                  onLikeSuccess={onLikeSuccess}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
