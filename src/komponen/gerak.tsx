'use client';
import { MotionConfig } from 'motion/react';

export function Gerak({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}>{children}</MotionConfig>;
}
