import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { formatTimeRemaining } from '@/utils/format';

interface CountdownTimerProps {
  endTime: string;
  status: 'active' | 'ended';
  showIcon?: boolean;
  variant?: 'default' | 'urgent' | 'minimal';
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  endTime,
  status,
  showIcon = true,
  variant = 'default',
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const end = new Date(endTime).getTime();
      const diff = end - now;

      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setIsUrgent(diff < 1000 * 60 * 60);

      return { days, hours, minutes, seconds };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  if (status === 'ended') {
    return (
      <div className="flex items-center gap-2 text-primary-500">
        {showIcon && <Clock className="w-4 h-4" />}
        <span className="font-medium">已结束</span>
      </div>
    );
  }

  const totalSeconds = timeLeft.days * 86400 + timeLeft.hours * 3600 + timeLeft.minutes * 60 + timeLeft.seconds;

  if (totalSeconds <= 0) {
    return (
      <div className="flex items-center gap-2 text-primary-500">
        {showIcon && <Clock className="w-4 h-4" />}
        <span className="font-medium">已结束</span>
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className={`flex items-center gap-1 ${isUrgent ? 'text-pro' : 'text-primary-600'}`}>
        {showIcon && <Clock className="w-4 h-4" />}
        <span className="text-sm font-medium">{formatTimeRemaining(endTime)}</span>
      </div>
    );
  }

  const baseClasses = 'flex items-center gap-2';
  const colorClasses = isUrgent ? 'text-pro' : variant === 'urgent' ? 'text-pro' : 'text-primary-600';

  const pad = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className={`${baseClasses} ${colorClasses}`}>
      {showIcon && (
        isUrgent ? (
          <AlertCircle className="w-5 h-5 animate-pulse" />
        ) : (
          <Clock className="w-5 h-5" />
        )
      )}
      <div className="flex items-center gap-1 font-mono">
        {timeLeft.days > 0 && (
          <>
            <span className="font-bold text-lg">{timeLeft.days}</span>
            <span className="text-sm">天</span>
          </>
        )}
        <span className="font-bold text-lg">{pad(timeLeft.hours)}</span>
        <span className="text-sm">:</span>
        <span className="font-bold text-lg">{pad(timeLeft.minutes)}</span>
        <span className="text-sm">:</span>
        <span className={`font-bold text-lg ${isUrgent ? 'animate-pulse' : ''}`}>
          {pad(timeLeft.seconds)}
        </span>
      </div>
      {isUrgent && (
        <span className="text-xs bg-pro-100 text-pro px-2 py-0.5 rounded-full font-medium">
          即将截止
        </span>
      )}
    </div>
  );
};
