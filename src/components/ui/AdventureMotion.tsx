import React from 'react';
import { motion } from 'motion/react';

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
};

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const AnimatedProgressBar: React.FC<{
  value: number;
  max: number;
  colorClass?: string;
  trackClass?: string;
  heightClass?: string;
  label?: string;
}> = ({
  value,
  max,
  colorClass = 'bg-[#16A34A]',
  trackClass = 'bg-[#E2E8F0]',
  heightClass = 'h-3',
  label,
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${trackClass} ${heightClass}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label ?? 'Progress'}
    >
      <motion.div
        className={`h-full rounded-full ${colorClass}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: pct / 100 }}
        style={{ transformOrigin: 'left center' }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      />
    </div>
  );
};

export const FloatingPetals: React.FC<{ count?: number }> = ({ count = 5 }) => {
  const petals = [
    { left: '8%', delay: '0s', size: 12 },
    { left: '26%', delay: '2.2s', size: 10 },
    { left: '54%', delay: '4.1s', size: 13 },
    { left: '76%', delay: '1.4s', size: 11 },
    { left: '91%', delay: '3.3s', size: 9 },
  ].slice(0, count);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {petals.map((petal, idx) => (
        <span
          key={idx}
          className="animate-petal-drift absolute top-0 block rounded-tl-full rounded-br-full bg-[#F472B6]/45"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 0.72,
            animationDelay: petal.delay,
          }}
        />
      ))}
    </div>
  );
};

export const CelebrationBurst: React.FC = () => {
  const pieces = [
    { x: -110, y: -70, color: '#E5484D', rotate: -35 },
    { x: -70, y: -105, color: '#F59E0B', rotate: 24 },
    { x: -20, y: -120, color: '#F472B6', rotate: -18 },
    { x: 35, y: -115, color: '#2563EB', rotate: 40 },
    { x: 85, y: -95, color: '#16A34A', rotate: -28 },
    { x: 120, y: -60, color: '#F59E0B', rotate: 52 },
    { x: -95, y: -20, color: '#F472B6', rotate: 15 },
    { x: 95, y: -15, color: '#E5484D', rotate: -45 },
  ];

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute h-3 w-3 rounded-sm"
          style={{ backgroundColor: p.color }}
          initial={{ opacity: 0, scale: 0.4, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.4, 1.15, 1, 0.7],
            x: p.x,
            y: p.y,
            rotate: p.rotate * 3,
          }}
          transition={{ duration: 1.1, delay: i * 0.04, ease: EASE_OUT_EXPO }}
        />
      ))}
    </div>
  );
};
