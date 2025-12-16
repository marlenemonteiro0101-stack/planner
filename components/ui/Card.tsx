
import React from 'react';

interface CardProps {
  title: string;
  icon?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, icon, description, children, className }) => {
  return (
    <div className={`bg-surface rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-800 ${className || ''}`}>
      <div className="flex items-start mb-4">
        {icon && <div className="mr-3 mt-0.5 text-accent flex-shrink-0">{icon}</div>}
        <div>
          <h3 className="font-serif text-xl text-primary font-semibold leading-tight">{title}</h3>
          {description && (
            <p className="text-sm text-text-main/60 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="text-text-main/80">
        {children}
      </div>
    </div>
  );
};

export default Card;
