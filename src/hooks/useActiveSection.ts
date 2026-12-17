import { useEffect, useRef, useState } from 'react';
import type { SectionId } from '../types/portfolio';

const SECTION_IDS: SectionId[] = ['sobre', 'experiencia', 'projetos', 'contato'];

export function useActiveSection(onSectionChange?: (section: SectionId) => void) {
  const [activeSection, setActiveSection] = useState<SectionId>('sobre');
  const [scrollProgress, setScrollProgress] = useState(0);
  const onSectionChangeRef = useRef(onSectionChange);

  useEffect(() => {
    onSectionChangeRef.current = onSectionChange;
  }, [onSectionChange]);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (elements.length > 0 && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

          const nextId = visible[0]?.target.id as SectionId | undefined;
          if (nextId) {
            setActiveSection((prev) => {
              if (prev !== nextId) {
                onSectionChangeRef.current?.(nextId);
              }
              return nextId;
            });
          }
        },
        {
          rootMargin: '-22% 0px -55% 0px',
          threshold: [0.1, 0.35, 0.6],
        },
      );

      for (const el of elements) {
        observer.observe(el);
      }

      return () => observer.disconnect();
    }

    return undefined;
  }, []);

  useEffect(() => {
    let frameId: number | null = null;

    const updateProgress = () => {
      frameId = null;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(next);
    };

    const handleScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return { activeSection, scrollProgress };
}
