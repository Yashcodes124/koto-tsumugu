import React from 'react';
import type { PitchWord } from '../../types/koto';
import { buildPitchContour } from '../../utils/studyLogic';

export interface PitchAccentLineProps {
  word: PitchWord;
  compact?: boolean;
}

export function PitchAccentLine({ word, compact = false }: PitchAccentLineProps) {
  const stepX = compact ? 40 : 52;
  const paddingX = 24;
  const contour = buildPitchContour(word.morae, word.dropIndex, stepX, 18, 46, paddingX);
  const svgWidth = paddingX * 2 + word.morae.length * stepX;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-serif text-xl text-sumi font-medium">{word.surface}</span>
          <span className="text-sm text-graphite">{word.reading}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-ash font-mono tabular-nums">
          <span>
            {contour.patternName} [{word.dropIndex}]
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{contour.patternJapanese}</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          width={svgWidth}
          height={80}
          viewBox={`0 0 ${svgWidth} 80`}
          role="img"
          aria-label={`Pitch accent contour for ${word.surface} (${word.reading}): ${contour.patternName} pattern`}
          className="block"
        >
          {/* Reference pitch guide rails */}
          <line
            x1={10}
            y1={18}
            x2={svgWidth - 10}
            y2={18}
            stroke="#DFE2DD"
            strokeDasharray="2 4"
            strokeWidth={1}
          />
          <line
            x1={10}
            y1={46}
            x2={svgWidth - 10}
            y2={46}
            stroke="#DFE2DD"
            strokeDasharray="2 4"
            strokeWidth={1}
          />

          {/* Connecting pitch polyline */}
          <polyline
            points={contour.polylinePoints}
            fill="none"
            stroke="#1E3A5F"
            strokeWidth={1.75}
          />

          {/* Word mora nodes */}
          {contour.nodes.map((node, index) => (
            <g key={`${node.mora}-${index}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r={node.isDropMora ? 5.5 : 4.5}
                fill={node.isDropMora ? '#B33A2E' : '#1E3A5F'}
              />
              {node.isDropMora ? (
                <text
                  x={node.x + 11}
                  y={node.y - 4}
                  fontSize="11"
                  fill="#B33A2E"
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
                fill="#141615"
                className="font-sans"
              >
                {node.mora}
              </text>
            </g>
          ))}

          {/* Following particle (open circle) */}
          <g>
            <circle
              cx={contour.particleNode.x}
              cy={contour.particleNode.y}
              r={4.5}
              fill="#FFFFFF"
              stroke="#656C68"
              strokeWidth={1.75}
            />
            <text
              x={contour.particleNode.x}
              y={70}
              textAnchor="middle"
              fontSize="12"
              fill="#656C68"
              className="font-sans"
            >
              ({contour.particleNode.label})
            </text>
          </g>
        </svg>
      </div>

      {!compact ? (
        <p className="text-xs text-graphite mt-2 leading-relaxed">
          <span className="font-medium text-sumi">{word.meaning}</span> — {word.registerNote}
        </p>
      ) : null}
    </div>
  );
}
