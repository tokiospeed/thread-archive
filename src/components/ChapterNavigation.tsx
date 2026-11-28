const CHAPTERS = [
  { id: 'chapter-opening', label: 'a quiet beginning' },
  { id: 'chapter-love', label: 'the things i love' },
  { id: 'chapter-grows', label: 'everything grows' },
  { id: 'chapter-sampler', label: 'a sampler of everything' },
  { id: 'chapter-fear', label: 'what i fear' },
  { id: 'chapter-universe', label: 'the dark universe' },
  { id: 'chapter-alive', label: 'patterns become alive' },
  { id: 'chapter-unfinished', label: 'still unfinished' },
];

export default function ChapterNavigation() {
  const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <nav className="chapter-nav" aria-label="Chapter navigation">
      <ol>
        {CHAPTERS.map((chapter, index) => (
          <li key={chapter.id}>
            <button
              type="button"
              onClick={() => goTo(chapter.id)}
              data-chapter-marker={chapter.id}
              aria-label={`Go to chapter ${index + 1}: ${chapter.label}`}
            >
              <span className="marker-dot" />
              <span className="marker-label">{chapter.label}</span>
              <span className="marker-index">{String(index + 1).padStart(2, '0')}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
