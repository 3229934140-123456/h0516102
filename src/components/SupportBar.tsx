import React from 'react';
import { calculatePercentage, formatNumber } from '@/utils/format';

interface SupportBarProps {
  proCount: number;
  conCount: number;
  showLabels?: boolean;
  showNumbers?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const SupportBar: React.FC<SupportBarProps> = ({
  proCount,
  conCount,
  showLabels = true,
  showNumbers = true,
  size = 'md',
}) => {
  const { pro, con } = calculatePercentage(proCount, conCount);

  const heightClass = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const textSizeClass = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className="w-full">
      {showLabels && (
        <div className="flex justify-between mb-1">
          <span className={`font-semibold text-pro ${textSizeClass[size]}`}>正方</span>
          <span className={`font-semibold text-con ${textSizeClass[size]}`}>反方</span>
        </div>
      )}

      <div className={`w-full bg-primary-200 rounded-full overflow-hidden ${heightClass[size]}`}>
        <div className="flex h-full">
          <div
            className="bg-pro transition-all duration-500 ease-out h-full"
            style={{ width: `${pro}%` }}
          />
          <div
            className="bg-con transition-all duration-500 ease-out h-full"
            style={{ width: `${con}%` }}
          />
        </div>
      </div>

      {showNumbers && (
        <div className="flex justify-between mt-1">
          <span className={`text-pro ${textSizeClass[size]}`}>
            {pro}% ({formatNumber(proCount)})
          </span>
          <span className={`text-con ${textSizeClass[size]}`}>
            {con}% ({formatNumber(conCount)})
          </span>
        </div>
      )}
    </div>
  );
};
