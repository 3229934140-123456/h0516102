import React, { useState } from 'react';
import { Plus, Check, Hash } from 'lucide-react';
import type { Tag } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { userApi } from '@/api/client';
import { formatNumber } from '@/utils/format';

interface TagChipProps {
  tag: Tag;
  showFollow?: boolean;
  showCount?: boolean;
  size?: 'sm' | 'md';
  onClick?: () => void;
}

export const TagChip: React.FC<TagChipProps> = ({
  tag,
  showFollow = true,
  showCount = true,
  size = 'sm',
  onClick,
}) => {
  const { currentUser, followingTags, toggleTagFollow } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);

  const isFollowing = followingTags.some((t) => t.id === tag.id);

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  };

  const handleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser || isLoading) return;

    setIsLoading(true);
    try {
      if (isFollowing) {
        await userApi.unfollowTag(currentUser.id, tag.id);
      } else {
        await userApi.followTag(currentUser.id, tag.id);
      }
      toggleTagFollow(tag);
    } catch (error) {
      console.error('Failed to toggle tag follow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border transition-all cursor-pointer ${sizeClasses[size]}`}
      style={{
        backgroundColor: tag.color ? `${tag.color}15` : 'transparent',
        borderColor: tag.color || 'var(--tw-border-colors)',
        color: tag.color || 'inherit',
      }}
      onClick={handleClick}
    >
      <Hash className="w-3 h-3" />
      <span className="font-medium">{tag.name}</span>
      {showCount && (
        <span className="text-xs opacity-70">({formatNumber(tag.debateCount)})</span>
      )}
      {showFollow && currentUser && (
        <button
          onClick={handleFollow}
          disabled={isLoading}
          className={`ml-1 p-0.5 rounded-full transition-colors ${
            isFollowing
              ? 'bg-gold text-white hover:bg-gold-600'
              : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
          }`}
        >
          {isFollowing ? (
            <Check className="w-3 h-3" />
          ) : (
            <Plus className="w-3 h-3" />
          )}
        </button>
      )}
    </div>
  );
};
