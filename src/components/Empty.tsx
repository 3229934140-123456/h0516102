import React from 'react';
import { MessageSquare } from 'lucide-react';

interface EmptyProps {
  icon?: React.ReactNode;
}

export const Empty: React.FC<EmptyProps> = ({ icon }) => {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
        {icon || <MessageSquare className="w-8 h-8 text-primary-400" />}
      </div>
    </div>
  );
};

export default Empty;
