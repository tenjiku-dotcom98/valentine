import React, { useState, useCallback } from 'react';
import { Story } from '@/types/story';
import StoryForm from '@/components/StoryForm';
import CinematicStage from '@/components/CinematicStage';
import { Film, Plus, Play, Trash2 } from 'lucide-react';

const Index: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [showForm, setShowForm] = useState(true);

  const handleGenerate = useCallback((story: Story) => {
    setStories(prev => [...prev, story]);
    setActiveStory(story);
    setShowForm(false);
  }, []);

  const handleBack = useCallback(() => {
    setActiveStory(null);
    setShowForm(true);
    window.scrollTo({ top: 0 });
  }, []);

  const handlePlayStory = useCallback((story: Story) => {
    setActiveStory(story);
    setShowForm(false);
    window.scrollTo({ top: 0 });
  }, []);

  const handleDelete = useCallback((id: string) => {
    setStories(prev => prev.filter(s => s.id !== id));
  }, []);

  // Cinematic player mode
  if (activeStory) {
    return <CinematicStage story={activeStory} onBack={handleBack} />;
  }

  // Dashboard mode
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Film className="text-primary" size={28} />
            <h1 className="text-3xl md:text-4xl font-display text-foreground glow-text">
              Valentines' special
            </h1>
          </div>
          <p className="text-muted-foreground font-body text-sm md:text-base">
            Transform your relationship stories into animated short films
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Saved Stories */}
        {stories.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display text-foreground">Your Films</h2>
              <button
                onClick={() => setShowForm(true)}
                className="text-sm font-body text-primary hover:underline flex items-center gap-1"
              >
                <Plus size={14} /> New Story
              </button>
            </div>
            <div className="grid gap-3">
              {stories.map(s => (
                <div key={s.id} className="form-panel flex items-center justify-between">
                  <div>
                    <p className="font-display text-foreground">
                      {s.personA} & {s.personB}
                    </p>
                    <p className="text-xs text-muted-foreground font-body">
                      {s.beats.length} scenes · {s.vibe} · {s.artStyle}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePlayStory(s)}
                      className="cinema-btn flex items-center gap-1 text-sm px-4 py-2"
                    >
                      <Play size={14} /> Watch
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="p-2 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Story Form */}
        {showForm && (
          <section className="animate-cinema-fade">
            <h2 className="text-xl font-display text-foreground mb-6 text-center">
              {stories.length === 0 ? 'Create Your First Film' : 'New Story'}
            </h2>
            <StoryForm onGenerate={handleGenerate} />
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
