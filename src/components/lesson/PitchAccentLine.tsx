import React from 'react';
import { motion } from 'motion/react';
import type { PitchWord } from '../../types/koto';
import { buildPitchContour } from '../../utils/studyLogic';
import { KOTO_EASE } from '../ui/MotionPrimitives';

export interface PitchAccentLineProps {
  word: PitchWord;
  compact?: boolean;
  dark?: boolean;
}

export function PitchAccentLine({
  word,
  compact = false,
  dark = false,
}: PitchAccentLineProps) {
  const stepX = compact ? 40 : 52;
  const paddingX = 24;
  const contour = buildPitchContour(word.morae, word.dropIndex, stepX, 18, 46, paddingX);
  const svgWidth = paddingX * 2 + word.morae.length * stepX;

  const railColor = dark ? '#443550' : '#DDD4CA';
  const lineColor = dark ? '#C5A56A' : '#4D3656';
  const dropColor = '#D9684B';
  const textColor = dark ? '#FAF6EF' : '#28232D';
  const mutedColor = dark ? '#B7A2C0' : '#6C6175';

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div className="flex items-baseline gap-2.5">
          <span className={`font-serif text-xl font-medium ${dark ? 'text-paper' : 'text-ink'}`}>
            {word.surface}
          </span>
          <span className={`text-sm ${dark ? 'text-wisteria' : 'text-ink-secondary'}`}>
            {word.reading}
          </span>
        </div>
        <div
          className={`flex items-center gap-2 text-xs font-mono tabular-nums ${
            dark ? 'text-brass' : 'text-ink-muted'
          }`}
        >
          <span>
            {contour.patternName} [{word.dropIndex}]
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{contour.patternJapanese}</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <motion.svg
          key={word.id}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.28, ease: KOTO_EASE }}
          width={svgWidth}
          height={80}
          viewBox={`0 0 ${svgWidth} 80`}
          role="img"
          aria-label={`Pitch accent contour for ${word.surface} (${word.reading}): ${contour.patternName} pattern`}
          className="block"
        >
          <line
            x1={10}
            y1={18}
            x2={svgWidth - 10}
            y2={18}
            stroke={railColor}
            strokeDasharray="2 4"
            strokeWidth={1}
          />
          <line
            x1={10}
            y1={46}
            x2={svgWidth - 10}
            y2={46}
            stroke={railColor}
            strokeDasharray="2 4"
            strokeWidth={1}
          />

          <polyline
            points={contour.polylinePoints}
            fill="none"
            stroke={lineColor}
            strokeWidth={2}
          />

          {contour.nodes.map((node, index) => (
            <g key={`${node.mora}-${index}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r={node.isDropMora ? 5.5 : 4.5}
                fill={node.isDropMora ? dropColor : lineColor}
              />
              {node.isDropMora ? (
                <text
                  x={node.x + 11}
                  y={node.y - 4}
                  fontSize="12"
                  fill={dropColor}
                  fontWeight="600"
                >
                  ┐
                </text>
              ) : null}
              <text
                x={node.x}
                y={70}
                textAnchor="middle"
                fontSize="13"
                fill={textColor}
                className="font-sans"
              >
                {node.mora}
              </text>
            </g>
          ))}

          <g>
            <circle
              cx={contour.particleNode.x}
              cy={contour.particleNode.y}
              r={4.5}
              fill={dark ? '#281F30' : '#FAF6EF'}
              stroke={mutedColor}
              strokeWidth={1.75}
            />
            <text
              x={contour.particleNode.x}
              y={70}
              textAnchor="middle"
              fontSize="12"
              fill={mutedColor}
              className="font-sans"
            >
              ({contour.particleNode.label})
            </text>
          </g>
        </motion.svg>
      </div>

      {!compact ? (
        <p className={`text-xs mt-2 leading-relaxed ${dark ? 'text-wisteria' : 'text-ink-secondary'}`}>
          <span className={`font-medium ${dark ? 'text-paper' : 'text-ink'}`}>{word.meaning}</span>{' '}
          — {word.registerNote}
        </p>
      ) : null}
    </div>
  );
}
