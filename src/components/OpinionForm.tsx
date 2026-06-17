import React, { useState } from 'react';
import { Send, X, Quote, AlertCircle } from 'lucide-react';
import type { Opinion, Debate } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { opinionApi } from '@/api/client';
import { getSideName, getSideColor } from '@/utils/format';

interface OpinionFormProps {
  debate: Debate;
  onSuccess?: () => void;
}

export const OpinionForm: React.FC<OpinionFormProps> = ({ debate, onSuccess }) => {
  const { currentUser, selectedSide, replyToOpinion, setReplyToOpinion, addOpinion } = useAppStore();
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const sideColor = selectedSide ? getSideColor(selectedSide) : '#64748B';
  const sideName = selectedSide ? getSideName(selectedSide) : '';
  const maxLength = 500;
  const currentLength = content.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser || !selectedSide || !content.trim() || isLoading) return;

    if (content.length < 10) {
      setError('观点内容至少需要10个字符');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const requestData = {
        userId: currentUser.id,
        side: selectedSide,
        content: content.trim(),
        parentId: replyToOpinion?.id,
        referencedOpinionId: replyToOpinion?.id,
      };

      const response = await opinionApi.createOpinion(debate.id, requestData);

      if (response.data.success) {
        addOpinion(response.data.data);
        setContent('');
        setReplyToOpinion(null);
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError('发表观点失败，请重试');
      console.error('Failed to create opinion:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelReply = () => {
    setReplyToOpinion(null);
    setError('');
  };

  if (!currentUser) {
    return (
      <div className="bg-primary-50 rounded-lg p-4 text-center">
        <p className="text-primary-600">
          请先 <a href="/login" className="text-gold font-semibold hover:underline">登录</a> 后发表观点
        </p>
      </div>
    );
  }

  if (!selectedSide) {
    return (
      <div className="bg-primary-50 rounded-lg p-4 text-center">
        <p className="text-primary-600">请先选择阵营后再发表观点</p>
      </div>
    );
  }

  if (debate.status === 'ended') {
    return (
      <div className="bg-primary-50 rounded-lg p-4 text-center">
        <p className="text-primary-600">辩论已结束，无法发表新观点</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 border border-primary-200">
      {replyToOpinion && (
        <div className="bg-primary-50 rounded-lg p-3 mb-4 border-l-4 border-gold">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Quote className="w-4 h-4 text-gold" />
              <span className="text-sm font-medium text-primary-700">
                回复 @{replyToOpinion.user.name}
              </span>
            </div>
            <button
              onClick={handleCancelReply}
              className="p-1 hover:bg-primary-100 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-primary-500" />
            </button>
          </div>
          <p className="text-sm text-primary-600 line-clamp-2">
            {replyToOpinion.content}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="flex items-start gap-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full flex-shrink-0"
          />
          <div className="flex-1">
            <div className="mb-2">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${sideColor}20`, color: sideColor }}
              >
                {sideName}
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setError('');
              }}
              placeholder="发表你的观点..."
              maxLength={maxLength}
              rows={3}
              className="w-full p-3 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent resize-none transition-all"
            />
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                {error && (
                  <p className="text-sm text-pro flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-sm ${currentLength > maxLength * 0.9 ? 'text-pro' : 'text-primary-400'}`}>
                  {currentLength}/{maxLength}
                </span>
                <button
                  type="submit"
                  disabled={!content.trim() || isLoading || content.length < 10}
                  className="flex items-center gap-2 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 disabled:bg-primary-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {isLoading ? '发表中...' : '发表观点'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
