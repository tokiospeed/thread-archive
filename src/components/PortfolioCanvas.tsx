import { useEffect, useRef } from 'react';
import Backdrop from './Backdrop';
import GoldenThread from './GoldenThread';
import ChapterNavigation from './ChapterNavigation';
import SoundToggle from './SoundToggle';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ChapterOpening from './chapters/ChapterOpening';
import LoveComposition from './chapters/LoveComposition';
import BotanicalChapter from './chapters/BotanicalChapter';
import PatternAtlas from './chapters/PatternAtlas';
import HelixIllustration from './chapters/HelixIllustration';
import DarkUniverse from './chapters/DarkUniverse';
import LivingPatternGrid from './chapters/LivingPatternGrid';
import FinalPortrait from './chapters/FinalPortrait';

export default function PortfolioCanvas() {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));    if (!chapters.length) return;

    const markers = new Map<string, HTMLElement>();
    document.querySelectorAll<HTMLElement>('[data-chapter-marker]').forEach((m) => {
      markers.set(m.dataset.chapterMarker!, m);
    });

    let active = '';
    const setActive = (id: string) => {
      if (id === active) return;
      active = id;
      markers.forEach((el, key) => el.classList.toggle('is-active', key === id));
      root.querySelectorAll<HTMLElement>('[data-chapter]').forEach((c) =>
        c.classList.toggle('is-active', c.dataset.chapter === id)
      );
    };

    const onScroll = () => {
      const centre = window.innerHeight * 0.45;
      let current = chapters[0]?.dataset.chapter ?? '';
      for (const chapter of chapters) {
        const r = chapter.getBoundingClientRect();
        if (r.top <= centre && r.bottom > centre) {
          current = chapter.dataset.chapter ?? current;
          break;
        }
        if (r.top > centre) break;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <Backdrop rootRef={rootRef} />
      <div className="paper-grain" aria-hidden="true" />
      <SoundToggle />
      <ChapterNavigation />

      <main className="portfolio" ref={rootRef}>
        <ChapterOpening reducedMotion={reducedMotion} />
        <LoveComposition reducedMotion={reducedMotion} />
        <BotanicalChapter reducedMotion={reducedMotion} />
        <PatternAtlas reducedMotion={reducedMotion} />
        <HelixIllustration reducedMotion={reducedMotion} />
        <DarkUniverse reducedMotion={reducedMotion} />
        <LivingPatternGrid reducedMotion={reducedMotion} />
        <FinalPortrait reducedMotion={reducedMotion} />

        <GoldenThread rootRef={rootRef} reducedMotion={reducedMotion} />
      </main>
    </>
  );
}
