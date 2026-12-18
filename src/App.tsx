import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { DraggableCoffeeCup } from './components/DraggableCoffeeCup';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InteractiveMascot } from './components/InteractiveMascot';
import { ProjectsSection } from './components/ProjectsSection';
import { EMAIL_COPIED_REACTION } from './data/companionDialogues';
import { portfolioData } from './data/portfolio';
import { useActiveSection } from './hooks/useActiveSection';
import { useAvatarStateMachine } from './hooks/useAvatarStateMachine';
import { useCompactAvatarMode } from './hooks/useCompactAvatarMode';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme } = useTheme();
  const isCompactAvatar = useCompactAvatarMode();
  const [emailCopied, setEmailCopied] = useState(false);
  const [dragState, setDragState] = useState<{
    point: { x: number; y: number } | null;
    isNear: boolean;
  }>({ point: null, isNear: false });

  const dropZoneRef = useRef<HTMLDivElement>(null);
  const celebrateTimerRef = useRef<number | null>(null);

  const {
    state: avatarState,
    hasCoffee,
    isBlushing,
    dialogue,
    notifyScroll,
    notifySectionChange,
    triggerReaction,
    deliverCoffee,
  } = useAvatarStateMachine({ autoLoopCoffee: isCompactAvatar });

  const { activeSection, scrollProgress } = useActiveSection(notifySectionChange);

  useEffect(() => {
    if (isCompactAvatar) {
      return undefined;
    }

    const handleScroll = () => {
      notifyScroll();
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCompactAvatar, notifyScroll]);

  useEffect(() => {
    return () => {
      if (celebrateTimerRef.current !== null) {
        window.clearTimeout(celebrateTimerRef.current);
      }
    };
  }, []);

  const handleEmailCopied = useCallback(() => {
    setEmailCopied(true);
    triggerReaction(EMAIL_COPIED_REACTION);
    if (celebrateTimerRef.current !== null) {
      window.clearTimeout(celebrateTimerRef.current);
    }
    celebrateTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
    }, 3000);
  }, [triggerReaction]);

  const handleDragUpdate = useCallback(
    (point: { x: number; y: number } | null, isNear: boolean) => {
      setDragState({ point, isNear });
    },
    [],
  );

  const showDraggableCup =
    !hasCoffee &&
    avatarState !== 'receiving_coffee' &&
    avatarState !== 'drinking_coffee' &&
    avatarState !== 'savoring_coffee';

  return (
    <div className="relative min-h-screen text-[var(--text-primary)]">
      {/* Camada Background Fixa (z-0): Avatar full-height à esquerda + Copo de café solto à direita (Desktop) */}
      <div
        data-testid="background-stage"
        className="fixed inset-0 z-0 overflow-hidden bg-[var(--bg-primary)]"
      >
        {!isCompactAvatar && (
          <>
            {/* Avatar interativo no background preenchendo verticalmente 100% do monitor */}
            <InteractiveMascot
              theme={theme}
              avatarState={avatarState}
              hasCoffee={hasCoffee}
              isBlushing={isBlushing}
              dialogue={dialogue}
              isCoffeeNear={dragState.isNear}
              dragPoint={dragState.point}
              dropZoneRef={dropZoneRef}
            />

            {/* Mesa no canto direito do background */}
            <img
              src={`${import.meta.env.BASE_URL}MesaBackground.png`}
              alt=""
              aria-hidden="true"
              data-testid="desk-background"
              className="desktop-stage-only pointer-events-none fixed right-0 bottom-0 z-0 block h-[100dvh] w-auto max-w-none select-none opacity-35 transition-opacity duration-300 sm:opacity-50 lg:opacity-70 dark:opacity-55 sm:dark:opacity-75 lg:dark:opacity-90"
            />

            {/* Copo de café interativo sobre a mesa no canto direito para arrastar até o avatar */}
            <div className="desktop-stage-only">
              <DraggableCoffeeCup
                visible={showDraggableCup}
                dropZoneRef={dropZoneRef}
                isNearAvatar={dragState.isNear}
                onDragUpdate={handleDragUpdate}
                onDeliverCoffee={deliverCoffee}
              />
            </div>
          </>
        )}

        {/* Véu central sutil para preservar legibilidade da tipografia no centro da tela */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_66%_86%_at_52%_50%,var(--bg-primary)_42%,transparent_100%)] opacity-90"
        />
      </div>

      {/* Camada de Conteúdo Principal (z-10) com cliques livres para alcançar o background nos espaços vazios */}
      <div data-testid="foreground-content" className="pointer-events-none relative z-10">
        <a href="#conteudo-principal" className="skip-link pointer-events-auto">
          Pular para o conteúdo principal
        </a>

        <Header
          shortName={portfolioData.profile.shortName}
          availability={portfolioData.profile.availability}
          activeSection={activeSection}
          scrollProgress={scrollProgress}
        />

        <main id="conteudo-principal" tabIndex={-1}>
          <HeroSection profile={portfolioData.profile} onEmailCopied={handleEmailCopied} />

          <AboutSection about={portfolioData.about} isActive={activeSection === 'sobre'} />

          <ExperienceSection
            experiences={portfolioData.experiences}
            isActive={activeSection === 'experiencia'}
          />

          <ProjectsSection
            projects={portfolioData.featuredProjects}
            archivedProjects={portfolioData.archivedProjects}
            githubUrl={portfolioData.profile.github}
            isActive={activeSection === 'projetos'}
          />

          <ContactSection
            profile={portfolioData.profile}
            emailCopied={emailCopied}
            onEmailCopied={handleEmailCopied}
            isActive={activeSection === 'contato'}
          />
        </main>

        <Footer name={portfolioData.profile.name} colophon={portfolioData.colophon} />
      </div>

      {/* Avatar compacto flutuante sobreposto no canto inferior esquerdo (Mobile e PWA) */}
      {isCompactAvatar && (
        <InteractiveMascot
          compactMode
          theme={theme}
          avatarState={avatarState}
          hasCoffee={hasCoffee}
          isBlushing={isBlushing}
          dialogue={dialogue}
          isCoffeeNear={false}
          dragPoint={null}
          dropZoneRef={dropZoneRef}
        />
      )}
    </div>
  );
}

export default App;
