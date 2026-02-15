import { useRef, useCallback, useEffect, useState } from 'react';
import { Emotion } from '@/types/story';

// Generate simple tones using Web Audio API oscillators
export function useAudioSystem() {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const lfoGainRef = useRef<GainNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const init = useCallback(() => {
    if (ctxRef.current) return;
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);

    // Main drone
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 180;
    osc.connect(gain);
    osc.start();

    // LFO for tremolo
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.3;
    lfoGain.gain.value = 0;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    ctxRef.current = ctx;
    gainRef.current = gain;
    oscRef.current = osc;
    lfoRef.current = lfo;
    lfoGainRef.current = lfoGain;
  }, []);

  const play = useCallback(() => {
    init();
    if (ctxRef.current?.state === 'suspended') ctxRef.current.resume();
    if (gainRef.current) {
      gainRef.current.gain.cancelScheduledValues(ctxRef.current!.currentTime);
      gainRef.current.gain.linearRampToValueAtTime(0.08, ctxRef.current!.currentTime + 1);
    }
    setIsPlaying(true);
  }, [init]);

  const pause = useCallback(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.cancelScheduledValues(ctxRef.current.currentTime);
      gainRef.current.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.5);
    }
    setIsPlaying(false);
  }, []);

  const setEmotion = useCallback((emotion: Emotion, intensity: number) => {
    if (!ctxRef.current || !oscRef.current || !gainRef.current || !lfoRef.current || !lfoGainRef.current) return;
    const t = ctxRef.current.currentTime;

    const freqMap: Record<Emotion, number> = {
      curious: 220,
      warm: 196,
      romantic: 165,
      anger: 110,
      sad: 147,
      hopeful: 247,
      neutral: 180,
    };

    const volMap: Record<Emotion, number> = {
      curious: 0.06,
      warm: 0.08,
      romantic: 0.1,
      anger: 0.07,
      sad: 0.05,
      hopeful: 0.12,
      neutral: 0.06,
    };

    oscRef.current.frequency.cancelScheduledValues(t);
    oscRef.current.frequency.linearRampToValueAtTime(freqMap[emotion], t + 1);

    if (isPlaying) {
      gainRef.current.gain.cancelScheduledValues(t);
      gainRef.current.gain.linearRampToValueAtTime(volMap[emotion] * intensity, t + 0.5);
    }

    // Heartbeat-like pulse for intense moments
    if (emotion === 'anger' || emotion === 'romantic') {
      lfoRef.current.frequency.linearRampToValueAtTime(intensity > 0.6 ? 1.2 : 0.5, t + 0.5);
      lfoGainRef.current.gain.linearRampToValueAtTime(0.03 * intensity, t + 0.5);
    } else {
      lfoRef.current.frequency.linearRampToValueAtTime(0.2, t + 0.5);
      lfoGainRef.current.gain.linearRampToValueAtTime(0, t + 1);
    }
  }, [isPlaying]);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, play, pause]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) ctxRef.current.close();
    };
  }, []);

  return { play, pause, toggle, setEmotion, isPlaying };
}
