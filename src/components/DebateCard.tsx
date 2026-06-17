import React from 'react';
import { Users, MessageCircle, Trophy } from 'lucide-react';
import type { Debate } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber, getSideName } from '@/utils/format';
import { SupportBar } from '@/components/SupportBar';
import { CountdownTimer } from '@/components/CountdownTimer';
import { TagChip } from '@/components/TagChip';

interface DebateCardProps {
  debate: Debate;
  onClick?: () => void;
}

export const DebateCard: React.FC<DebateCardProps> = ({ debate, onClick }) => {
  const { setCurrentDebate } = useAppStore();

  const handleClick = () => {
    setCurrentDebate(debate);
    if (onClick) {
      onClick();
    }
  };

  const totalParticipants = debate.proSupportCount + debate.conSupportCount;

  return (
    <div
      className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden cursor-pointer group"
      onClick={handleClick}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <img
              src={debate.creator.avatar}
              alt={debate.creator.name}
              className="w-8 h-8 rounded-full"
            />
            <span className="text-sm text-primary-600">{debate.creator.name}</span>
          </div>
          {debate.status === 'ended' && debate.winner && (
            <div className="flex items-center gap-1 text-gold bg-gold-50 px-2 py-1 rounded-full">
              <Trophy className="w-4 h-4" />
              <span className="text-xs font-semibold">{getSideName(debate.winner)}胜</span>
            </div>
          )}
        </div>

        <h3 className="font-display text-lg font-bold text-primary-900 mb-2 group-hover:text-gold transition-colors line-clamp-2">
          {debate.title}
        </h3>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-pro-50 p-3 rounded-lg border-l-4 border-pro">
            <p className="text-xs text-pro font-semibold mb-1">正方</p>
            <p className="text-sm text-primary-800 line-clamp-2">{debate.proPosition}</p>
          </div>
          <div className="bg-con-50 p-3 rounded-lg border-l-4 border-con">
            <p className="text-xs text-con font-semibold mb-1">反方</p>
            <p className="text-sm text-primary-800 line-clamp-2">{debate.conPosition}</p>
          </div>
        </div>

        <SupportBar
          proCount={debate.proSupportCount}
          conCount={debate.conSupportCount}
          showLabels={false}
          showNumbers={true}
          size="sm"
        />

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-primary-100">
          <div className="flex items-center gap-4 text-sm text-primary-500">
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {formatNumber(totalParticipants)}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              {formatNumber(debate.proSupportCount + debate.conSupportCount)}
            </span>
          </div>
          <CountdownTimer
            endTime={debate.endTime}
            status={debate.status}
            showIcon={true}
            variant="minimal"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {debate.tags.slice(0, 3).map((tag) => (
            <TagChip key={tag.id} tag={tag} showFollow={false} showCount={false} />
          ))}
        </div>
      </div>
    </div>
  );
};
