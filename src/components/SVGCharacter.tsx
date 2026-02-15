import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PoseState, ArtStyle } from '@/types/story';
import { poseStates } from '@/lib/emotionMap';

interface SVGCharacterProps {
  poseName: keyof typeof poseStates;
  mirrored?: boolean;
  artStyle: ArtStyle;
  className?: string;
  id: string;
}

const styleColors: Record<ArtStyle, { fill: string; stroke: string; accent: string; skin: string }> = {
  silhouette: { fill: '#1a1a2e', stroke: 'none', accent: '#1a1a2e', skin: '#1a1a2e' },
  'soft-vector': { fill: '#2d3748', stroke: '#4a5568', accent: '#e2a96d', skin: '#d4a574' },
  painterly: { fill: '#3d2c2e', stroke: '#5a3e40', accent: '#c4956a', skin: '#dbb896' },
};

const SVGCharacter: React.FC<SVGCharacterProps> = ({ poseName, mirrored = false, artStyle, className = '', id }) => {
  const headRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGGElement>(null);
  const rightArmRef = useRef<SVGGElement>(null);

  const colors = styleColors[artStyle];
  const pose: PoseState = poseStates[poseName];

  useEffect(() => {
    const duration = 0.8;
    const ease = 'power2.out';

    if (headRef.current) {
      gsap.to(headRef.current, { rotation: pose.headRotation, y: pose.headY, duration, ease, transformOrigin: '50% 100%' });
    }
    if (bodyRef.current) {
      gsap.to(bodyRef.current, { rotation: pose.bodyLean, duration, ease, transformOrigin: '50% 100%' });
    }
    if (leftArmRef.current) {
      gsap.to(leftArmRef.current, { rotation: pose.leftArmRotation, duration, ease, transformOrigin: '100% 0%' });
    }
    if (rightArmRef.current) {
      gsap.to(rightArmRef.current, { rotation: pose.rightArmRotation, duration, ease, transformOrigin: '0% 0%' });
    }
  }, [pose]);

  return (
    <svg
      viewBox="0 0 120 200"
      width="120"
      height="200"
      className={className}
      style={{ transform: mirrored ? 'scaleX(-1)' : undefined }}
      id={id}
    >
      {/* Body */}
      <g ref={bodyRef}>
        {/* Torso */}
        <path
          d="M45 85 L55 85 Q60 85 60 90 L65 140 Q65 148 58 150 L42 150 Q35 148 35 140 L40 90 Q40 85 45 85Z"
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth={artStyle === 'silhouette' ? 0 : 1}
        />
        {/* Legs */}
        <line x1="45" y1="150" x2="42" y2="195" stroke={colors.fill} strokeWidth="6" strokeLinecap="round" />
        <line x1="55" y1="150" x2="58" y2="195" stroke={colors.fill} strokeWidth="6" strokeLinecap="round" />
      </g>

      {/* Left Arm */}
      <g ref={leftArmRef} style={{ transformOrigin: '40px 90px' }}>
        <line x1="40" y1="90" x2="20" y2="130" stroke={colors.fill} strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Right Arm */}
      <g ref={rightArmRef} style={{ transformOrigin: '60px 90px' }}>
        <line x1="60" y1="90" x2="80" y2="130" stroke={colors.fill} strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Head */}
      <g ref={headRef} style={{ transformOrigin: '50px 85px' }}>
        <circle cx="50" cy="65" r="22" fill={artStyle === 'silhouette' ? colors.fill : colors.skin} stroke={colors.stroke} strokeWidth={artStyle === 'silhouette' ? 0 : 1} />
        {artStyle !== 'silhouette' && (
          <>
            {/* Eyes */}
            <circle cx="43" cy="62" r="2" fill={colors.fill} />
            <circle cx="57" cy="62" r="2" fill={colors.fill} />
            {/* Mouth hint */}
            <path d="M44 72 Q50 76 56 72" stroke={colors.fill} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
};

export default SVGCharacter;
