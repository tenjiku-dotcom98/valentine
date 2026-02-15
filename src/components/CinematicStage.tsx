import React, { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Story, StoryBeat, Emotion } from '@/types/story';
import { emotionVisuals, emotionPoses, poseStates } from '@/lib/emotionMap';
import SVGCharacter from './SVGCharacter';
import CanvasEffects from './CanvasEffects';
import { useAudioSystem } from '@/hooks/useAudioSystem';
import { Volume2, VolumeX, ArrowLeft } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface CinematicStageProps {
  story: Story;
  onBack: () => void;
}

const CinematicStage: React.FC<CinematicStageProps> = ({ story, onBack }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const charARef = useRef<HTMLDivElement>(null);
  const charBRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);

  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [currentParticle, setCurrentParticle] = useState<'rain' | 'dust' | 'glow' | 'none'>('none');
  const [particleIntensity, setParticleIntensity] = useState(0.5);
  const [particleColor, setParticleColor] = useState<string | undefined>();

  const audio = useAudioSystem();

  const currentBeat = story.beats[currentBeatIndex] || story.beats[0];
  const visuals = emotionVisuals[currentBeat?.emotion || 'neutral'];
  const poses = emotionPoses[currentBeat?.emotion || 'neutral'];

  useEffect(() => {
    if (!containerRef.current || !stageRef.current || story.beats.length === 0) return;

    const totalBeats = story.beats.length;
    const scrollLength = totalBeats * 100; // vh per beat

    // Set scroll container height
    containerRef.current.style.height = `${scrollLength}vh`;

    const ctx = gsap.context(() => {
      // Pin the stage
      ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: `+=${(totalBeats - 1) * 100}vh`,
        pin: true,
        pinSpacing: false,
        onUpdate: (self) => {
          const progress = self.progress;
          const beatIdx = Math.min(Math.floor(progress * totalBeats), totalBeats - 1);

          // Update progress bar
          if (progressRef.current) {
            progressRef.current.style.width = `${progress * 100}%`;
          }

          if (beatIdx !== currentBeatIndex) {
            setCurrentBeatIndex(beatIdx);
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [story.beats.length]);

  // Animate visuals when beat changes
  useEffect(() => {
    const beat = story.beats[currentBeatIndex];
    if (!beat) return;

    const v = emotionVisuals[beat.emotion];

    // Background
    if (bgRef.current) {
      gsap.to(bgRef.current, {
        background: `linear-gradient(180deg, ${v.bgGradient[0]}, ${v.bgGradient[1]}, ${v.bgGradient[2]})`,
        duration: 1.5,
        ease: 'power2.out',
      });
    }

    // Light overlay
    if (lightRef.current) {
      gsap.to(lightRef.current, {
        opacity: v.lightIntensity,
        background: `radial-gradient(ellipse at 50% 30%, ${v.lightColor}, transparent 70%)`,
        duration: 1.2,
      });
    }

    // Camera zoom
    if (stageRef.current) {
      gsap.to(stageRef.current, {
        scale: v.cameraZoom,
        duration: 1.5,
        ease: 'power2.out',
      });

      // Camera shake
      if (v.cameraShake > 0) {
        gsap.to(stageRef.current, {
          x: `random(-${v.cameraShake}, ${v.cameraShake})`,
          y: `random(-${v.cameraShake * 0.5}, ${v.cameraShake * 0.5})`,
          duration: 0.1,
          repeat: 8,
          yoyo: true,
          ease: 'none',
          onComplete: () => {
            gsap.to(stageRef.current, { x: 0, y: 0, duration: 0.3 });
          },
        });
      }
    }

    // Character distance
    const halfDist = v.characterDistance / 2;
    if (charARef.current) {
      gsap.to(charARef.current, {
        x: -halfDist,
        duration: 1.2,
        ease: 'power2.out',
      });
    }
    if (charBRef.current) {
      gsap.to(charBRef.current, {
        x: halfDist,
        duration: 1.2,
        ease: 'power2.out',
      });
    }

    // Subtitle
    if (subtitleRef.current) {
      gsap.fromTo(subtitleRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8 / v.subtitleSpeed, ease: 'power2.out' }
      );
    }

    // Saturation
    if (vignetteRef.current) {
      gsap.to(vignetteRef.current, {
        filter: `saturate(${v.saturation})`,
        duration: 1,
      });
    }

    // Particles
    setCurrentParticle(v.particles);
    setParticleIntensity(beat.intensity);
    setParticleColor(v.lightColor);

    // Audio
    if (story.musicEnabled) {
      audio.setEmotion(beat.emotion, beat.intensity);
    }
  }, [currentBeatIndex, story.beats, story.musicEnabled, audio]);

  // Start music if enabled
  useEffect(() => {
    if (story.musicEnabled) {
      audio.play();
    }
    return () => { audio.pause(); };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* Fixed Stage */}
      <div ref={stageRef} className="cinema-stage flex items-center justify-center">
        {/* Background */}
        <div ref={bgRef} className="absolute inset-0 transition-colors duration-1000" style={{
          background: `linear-gradient(180deg, ${visuals.bgGradient[0]}, ${visuals.bgGradient[1]}, ${visuals.bgGradient[2]})`
        }} />

        {/* Light overlay */}
        <div ref={lightRef} className="absolute inset-0 pointer-events-none" style={{ opacity: visuals.lightIntensity }} />

        {/* Vignette */}
        <div ref={vignetteRef} className="absolute inset-0 cinema-vignette pointer-events-none" style={{ zIndex: 20 }} />

        {/* Particles */}
        <CanvasEffects effect={currentParticle} intensity={particleIntensity} color={particleColor} />

        {/* Characters */}
        <div className="relative flex items-end justify-center" style={{ zIndex: 15, height: '60%', width: '100%' }}>
          <div ref={charARef} className="absolute" style={{ bottom: '10%' }}>
            <SVGCharacter
              id="char-a"
              poseName={poses.poseA}
              artStyle={story.artStyle}
              className="w-24 h-48 md:w-32 md:h-56"
            />
            <p className="text-center mt-2 text-sm font-body opacity-70" style={{ color: visuals.lightColor }}>
              {story.personA}
            </p>
          </div>
          <div ref={charBRef} className="absolute" style={{ bottom: '10%' }}>
            <SVGCharacter
              id="char-b"
              poseName={poses.poseB}
              mirrored
              artStyle={story.artStyle}
              className="w-24 h-48 md:w-32 md:h-56"
            />
            <p className="text-center mt-2 text-sm font-body opacity-70" style={{ color: visuals.lightColor }}>
              {story.personB}
            </p>
          </div>
        </div>

        {/* Subtitle */}
        <div className="absolute bottom-20 left-0 right-0 flex justify-center px-8" style={{ zIndex: 25 }}>
          <div ref={subtitleRef} className="cinema-subtitle text-2xl md:text-4xl font-display text-center max-w-2xl leading-relaxed"
            style={{ color: 'hsl(40, 20%, 90%)' }}>
            {currentBeat?.text || ''}
          </div>
        </div>

        {/* Beat counter */}
        <div className="absolute top-6 right-6 font-body text-sm opacity-40" style={{ zIndex: 30, color: 'hsl(40, 20%, 70%)' }}>
          {currentBeatIndex + 1} / {story.beats.length}
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary" style={{ zIndex: 30 }}>
          <div ref={progressRef} className="h-full transition-all duration-200" style={{
            background: `linear-gradient(90deg, hsl(35, 90%, 55%), hsl(var(--cinema-warm)))`,
            width: '0%'
          }} />
        </div>

        {/* Controls */}
        <div className="absolute top-6 left-6 flex gap-3" style={{ zIndex: 30 }}>
          <button onClick={onBack} className="p-2 rounded-full bg-secondary/50 backdrop-blur-sm hover:bg-secondary transition-colors">
            <ArrowLeft size={20} className="text-foreground" />
          </button>
          {story.musicEnabled && (
            <button onClick={audio.toggle} className="p-2 rounded-full bg-secondary/50 backdrop-blur-sm hover:bg-secondary transition-colors">
              {audio.isPlaying ? <Volume2 size={20} className="text-foreground" /> : <VolumeX size={20} className="text-foreground" />}
            </button>
          )}
        </div>

        {/* Scroll hint */}
        {currentBeatIndex === 0 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-pulse-glow font-body text-xs tracking-widest uppercase opacity-40"
            style={{ zIndex: 30, color: 'hsl(40, 20%, 70%)' }}>
            Scroll to begin
          </div>
        )}
      </div>
    </div>
  );
};

export default CinematicStage;
