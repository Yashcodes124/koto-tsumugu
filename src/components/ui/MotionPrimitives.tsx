import React from 'react';
import { motion } from 'motion/react';
import { KOTO_IMAGES } from '../../data/kotoData';

export const KOTO_EASE = [0.16, 1, 0.3, 1] as const;

export function EditorialReveal({
  children,
  delay = 0,
  y = 14,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: KOTO_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.07,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: KOTO_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle handmade wisteria-washi texture backdrop layer.
 * Uses right-anchored scaling so only the pure organic paper fibers span edge-to-edge.
 */
export function WashiAtmosphereLayer({
  opacityClass = 'opacity-[0.32]',
}: {
  opacityClass?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <img
        src={KOTO_IMAGES.washiTexture}
        alt=""
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover object-right origin-right scale-[1.45] mix-blend-multiply ${opacityClass}`}
      />
    </div>
  );
}
