import React, { useState } from 'react';
import { Story, Vibe, ArtStyle } from '@/types/story';
import { processStoryBeats } from '@/lib/emotionEngine';
import { Film, Sparkles, Palette, Music } from 'lucide-react';

interface StoryFormProps {
  onGenerate: (story: Story) => void;
}

const vibeOptions: { value: Vibe; label: string; emoji: string }[] = [
  { value: 'romantic', label: 'Romantic', emoji: '💕' },
  { value: 'dramatic', label: 'Dramatic', emoji: '🎭' },
  { value: 'nostalgic', label: 'Nostalgic', emoji: '🌅' },
  { value: 'chaotic', label: 'Chaotic', emoji: '⚡' },
];

const artOptions: { value: ArtStyle; label: string; desc: string }[] = [
  { value: 'silhouette', label: 'Minimal Silhouette', desc: 'Dark, dramatic outlines' },
  { value: 'soft-vector', label: 'Soft Vector', desc: 'Clean shapes with warm tones' },
  { value: 'painterly', label: 'Painterly', desc: 'Textured, expressive strokes' },
];

const exampleBeats = `Met in rain
Became close friends
Fell in love
Big fight
Months apart
Reunion at sunset`;

const StoryForm: React.FC<StoryFormProps> = ({ onGenerate }) => {
  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [beatsText, setBeatsText] = useState('');
  const [vibe, setVibe] = useState<Vibe>('romantic');
  const [artStyle, setArtStyle] = useState<ArtStyle>('silhouette');
  const [musicEnabled, setMusicEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = beatsText.split('\n').filter(l => l.trim());
    if (lines.length === 0 || !personA.trim() || !personB.trim()) return;

    const beats = processStoryBeats(lines, vibe);
    const story: Story = {
      id: Date.now().toString(),
      personA: personA.trim(),
      personB: personB.trim(),
      vibe,
      artStyle,
      musicEnabled,
      beats,
      createdAt: Date.now(),
    };
    onGenerate(story);
  };

  const loadExample = () => {
    setPersonA('Alex');
    setPersonB('Jordan');
    setBeatsText(exampleBeats);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl mx-auto">
      {/* Names */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-body text-muted-foreground mb-2">Person A</label>
          <input
            type="text"
            value={personA}
            onChange={e => setPersonA(e.target.value)}
            placeholder="Name..."
            className="cinema-input"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-body text-muted-foreground mb-2">Person B</label>
          <input
            type="text"
            value={personB}
            onChange={e => setPersonB(e.target.value)}
            placeholder="Name..."
            className="cinema-input"
            required
          />
        </div>
      </div>

      {/* Story Beats */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-body text-muted-foreground">Story Beats</label>
          <button type="button" onClick={loadExample} className="text-xs font-body text-primary hover:underline">
            Load example
          </button>
        </div>
        <textarea
          value={beatsText}
          onChange={e => setBeatsText(e.target.value)}
          placeholder={"One beat per line...\n\nMet in rain\nBecame close friends\nFell in love"}
          rows={7}
          className="cinema-input resize-none font-body"
          required
        />
        <p className="text-xs text-muted-foreground mt-1 font-body">
          Each line becomes a scene in your film
        </p>
      </div>

      {/* Vibe */}
      <div>
        <label className="block text-sm font-body text-muted-foreground mb-3">
          <Sparkles size={14} className="inline mr-1" /> Vibe Preset
        </label>
        <div className="grid grid-cols-2 gap-2">
          {vibeOptions.map(v => (
            <button
              type="button"
              key={v.value}
              onClick={() => setVibe(v.value)}
              className={`p-3 rounded-lg border text-sm font-body transition-all duration-200
                ${vibe === v.value
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border bg-secondary/30 text-muted-foreground hover:border-muted-foreground'
                }`}
            >
              <span className="mr-2">{v.emoji}</span>{v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Art Style */}
      <div>
        <label className="block text-sm font-body text-muted-foreground mb-3">
          <Palette size={14} className="inline mr-1" /> Art Style
        </label>
        <div className="space-y-2">
          {artOptions.map(a => (
            <button
              type="button"
              key={a.value}
              onClick={() => setArtStyle(a.value)}
              className={`w-full p-3 rounded-lg border text-left transition-all duration-200
                ${artStyle === a.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-secondary/30 hover:border-muted-foreground'
                }`}
            >
              <span className="text-sm font-body text-foreground">{a.label}</span>
              <span className="text-xs text-muted-foreground ml-2 font-body">{a.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Music Toggle */}
      <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center gap-2">
          <Music size={16} className="text-muted-foreground" />
          <span className="text-sm font-body text-foreground">Ambient Music</span>
        </div>
        <button
          type="button"
          onClick={() => setMusicEnabled(!musicEnabled)}
          className={`w-12 h-6 rounded-full transition-colors duration-200 relative
            ${musicEnabled ? 'bg-primary' : 'bg-muted'}`}
        >
          <span className={`absolute top-1 w-4 h-4 rounded-full bg-foreground transition-transform duration-200
            ${musicEnabled ? 'left-7' : 'left-1'}`} />
        </button>
      </div>

      {/* Submit */}
      <button type="submit" className="cinema-btn w-full flex items-center justify-center gap-2 text-base">
        <Film size={18} />
        Generate Cinematic Film
      </button>
    </form>
  );
};

export default StoryForm;
