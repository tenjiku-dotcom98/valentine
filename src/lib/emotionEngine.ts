import { Emotion, StoryBeat, Vibe } from '@/types/story';

const keywordClusters: Record<Emotion, string[]> = {
  curious: ['rain', 'first', 'met', 'new', 'stranger', 'wonder', 'begin', 'start', 'discover', 'notice', 'glance'],
  warm: ['friend', 'laugh', 'together', 'talk', 'share', 'joy', 'fun', 'happy', 'comfort', 'close', 'trust', 'bond'],
  romantic: ['love', 'heart', 'kiss', 'smile', 'hold', 'touch', 'dance', 'dream', 'forever', 'eyes', 'beautiful', 'tender', 'embrace'],
  anger: ['fight', 'argue', 'ego', 'hurt', 'yell', 'scream', 'break', 'shatter', 'betray', 'lie', 'storm', 'rage', 'clash', 'blame'],
  sad: ['apart', 'alone', 'distance', 'silent', 'cry', 'miss', 'lost', 'gone', 'empty', 'cold', 'fade', 'memory', 'months', 'years', 'regret'],
  hopeful: ['reunion', 'sunset', 'again', 'return', 'hope', 'dawn', 'light', 'tomorrow', 'heal', 'forgive', 'found', 'peace', 'home'],
  neutral: [],
};

export function detectEmotion(text: string, vibe: Vibe): StoryBeat {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);

  let bestEmotion: Emotion = 'neutral';
  let bestScore = 0;

  for (const [emotion, keywords] of Object.entries(keywordClusters) as [Emotion, string[]][]) {
    if (emotion === 'neutral') continue;
    let score = 0;
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEmotion = emotion;
    }
  }

  // Vibe bias
  const vibeBias: Record<Vibe, Partial<Record<Emotion, number>>> = {
    romantic: { romantic: 0.2, warm: 0.1 },
    dramatic: { anger: 0.15, sad: 0.1 },
    nostalgic: { sad: 0.1, hopeful: 0.15, warm: 0.1 },
    chaotic: { anger: 0.2, curious: 0.1 },
  };

  let intensity = Math.min(1, bestScore * 0.35 + 0.3);

  if (vibeBias[vibe][bestEmotion]) {
    intensity = Math.min(1, intensity + (vibeBias[vibe][bestEmotion] || 0));
  }

  return {
    text,
    emotion: bestEmotion,
    intensity,
  };
}

export function processStoryBeats(lines: string[], vibe: Vibe): StoryBeat[] {
  return lines
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => detectEmotion(line, vibe));
}
