export type Emotion = 'curious' | 'warm' | 'romantic' | 'anger' | 'sad' | 'hopeful' | 'neutral';
export type Vibe = 'romantic' | 'dramatic' | 'nostalgic' | 'chaotic';
export type ArtStyle = 'silhouette' | 'soft-vector' | 'painterly';

export interface StoryBeat {
  text: string;
  emotion: Emotion;
  intensity: number;
}

export interface Story {
  id: string;
  personA: string;
  personB: string;
  vibe: Vibe;
  artStyle: ArtStyle;
  musicEnabled: boolean;
  beats: StoryBeat[];
  createdAt: number;
}

export interface EmotionVisuals {
  bgGradient: string[];
  lightIntensity: number;
  characterDistance: number;
  cameraZoom: number;
  cameraShake: number;
  subtitleSpeed: number;
  particles: 'rain' | 'dust' | 'glow' | 'none';
  saturation: number;
  lightColor: string;
}

export interface PoseState {
  headRotation: number;
  bodyLean: number;
  leftArmRotation: number;
  rightArmRotation: number;
  headY: number;
}

export type PoseName = 'neutral' | 'smiling' | 'shy' | 'angry' | 'turned-away' | 'reaching' | 'walking';
