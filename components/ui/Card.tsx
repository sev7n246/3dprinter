import React, { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className,
  ...props
}) => {
  const variants = {
    default: 'bg-white border border-neutral-200',
    bordered: 'bg-white border-2 border-neutral-300',
    elevated: 'bg-white shadow-lg',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={clsx(
        'rounded-none transition-all duration-200',
        variants[variant],
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  description,
  action,
  children,
}) => {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        {title && (
          <h3 className="text-xl font-display font-semibold text-neutral-900">
            {title}
          </h3>
        )}
        {children}
        {description && (
          <p className="text-sm text-neutral-600 mt-1">{description}</p>
        )}
      </div>
      {action && <div className="ml-4">{action}</div>}
    </div>
  );
};

export const CardBody: React.FC<{ children: ReactNode }> = ({ children }) => {
  return <div className="space-y-4">{children}</div>;
};

export const CardFooter: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <div className="mt-6 pt-4 border-t border-neutral-200 flex gap-3">
      {children}
    </div>
  );
};
