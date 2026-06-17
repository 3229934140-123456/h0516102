import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import type { DebateSide, Debate } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi } from '@/api/client';
import { getSideName } from '@/utils/format';

interface SideSelectorProps {
  debate: Debate;
  onSelect?: (side: DebateSide) => void;
}

export const SideSelector: React.FC<SideSelectorProps> = ({ debate, onSelect }) => {
  const { currentUser, selectedSide, setSelectedSide, setUserParticipation, updateDebate } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectSide = async (side: DebateSide) => {
    if (!currentUser || debate.status === 'ended' || isLoading) return;

    setIsLoading(true);
    try {
      const response = await debateApi.joinDebate(debate.id, {
        userId: currentUser.id,
        side,
      });

      if (response.data.success) {
        setSelectedSide(side);
        setUserParticipation(debate.id, response.data.data);

        const updatedDebate = {
          ...debate,
          proSupportCount: side === 'pro' ? debate.proSupportCount + 1 : debate.proSupportCount,
          conSupportCount: side === 'con' ? debate.conSupportCount + 1 : debate.conSupportCount,
        };
        updateDebate(updatedDebate);

        if (onSelect) {
          onSelect(side);
        }
      }
    } catch (error) {
      console.error('Failed to join debate:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isProSelected = selectedSide === 'pro';
  const isConSelected = selectedSide === 'con';

  if (debate.status === 'ended') {
    return (
      <div className="bg-primary-100 rounded-lg p-4 text-center">
        <p className="text-primary-600 font-medium">辩论已结束，无法选择阵营</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="bg-primary-100 rounded-lg p-4 text-center">
        <p className="text-primary-600">
          请先 <a href="/login" className="text-gold font-semibold hover:underline">登录</a> 后选择阵营参与辩论
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-primary-600 text-center mb-4">选择你的立场，参与辩论</p>
      
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => handleSelectSide('pro')}
          disabled={isLoading || isConSelected}
          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
            isProSelected
              ? 'border-pro bg-pro-50 shadow-lg'
              : isConSelected
              ? 'border-primary-200 bg-primary-50 opacity-50 cursor-not-allowed'
              : 'border-pro-200 bg-white hover:border-pro hover:bg-pro-50 hover:shadow-md'
          }`}
        >
          {isProSelected && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-pro rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
          )}
          <div className="flex flex-col items-center gap-2">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isProSelected ? 'bg-pro text-white' : 'bg-pro-100 text-pro'
            }`}>
              <ThumbsUp className="w-6 h-6" />
            </div>
            <span className={`font-bold ${isProSelected ? 'text-pro' : 'text-primary-900'}`}>
              正方
            </span>
            <p className="text-xs text-primary-600 text-center line-clamp-2">
              {debate.proPosition}
            </p>
          </div>
        </button>

        <button
          onClick={() => handleSelectSide('con')}
          disabled={isLoading || isProSelected}
          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
            isConSelected
              ? 'border-con bg-con-50 shadow-lg'
              : isProSelected
              ? 'border-primary-200 bg-primary-50 opacity-50 cursor-not-allowed'
              : 'border-con-200 bg-white hover:border-con hover:bg-con-50 hover:shadow-md'
          }`}
        >
          {isConSelected && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-con rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
          )}
          <div className="flex flex-col items-center gap-2">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isConSelected ? 'bg-con text-white' : 'bg-con-100 text-con'
            }`}>
              <ThumbsDown className="w-6 h-6" />
            </div>
            <span className={`font-bold ${isConSelected ? 'text-con' : 'text-primary-900'}`}>
              反方
            </span>
            <p className="text-xs text-primary-600 text-center line-clamp-2">
              {debate.conPosition}
            </p>
          </div>
        </button>
      </div>

      {selectedSide && (
        <p className="text-center text-sm text-gold font-medium animate-fade-in">
          你已选择{getSideName(selectedSide)}阵营，可以发表观点了
        </p>
      )}
    </div>
  );
};
