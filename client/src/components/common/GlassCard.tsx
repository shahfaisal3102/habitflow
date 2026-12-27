import { ReactNode } from 'react';
import { Paper, PaperProps } from '@mantine/core';
import { motion } from 'framer-motion';

interface GlassCardProps extends PaperProps {
  children: ReactNode;
  hoverable?: boolean;
  delay?: number;
}

export function GlassCard({
  children,
  hoverable = false,
  delay = 0,
  className = '',
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay, ease: 'easeOut' }}
    >
      <Paper
        radius="lg"
        p="lg"
        className={`glass-surface ${hoverable ? 'glass-card-hover' : ''} ${className}`.trim()}
        {...props}
      >
        {children}
      </Paper>
    </motion.div>
  );
}
