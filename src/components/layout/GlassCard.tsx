import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

const GlassCard = ({ children, className = '' }: GlassCardProps) => (
  <div className={`card p-6 ${className}`}>{children}</div>
);

export default GlassCard;
