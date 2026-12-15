import { ArrowDown } from "lucide-react";
import { Component, type ComponentType, type ReactNode, useEffect, useState } from "react";

export interface HeroFuturisticProps {
  title?: string;
  subtitle?: string;
  className?: string;
  /** Rendered under the subtitle, e.g. call-to-action buttons. */
  actions?: ReactNode;
}

const DEFAULT_TITLE = "Build your dreams.";
const DEFAULT_SUBTITLE = "AI-powered creativity for the next generation.";

/**
 * The 3D scene depends on WebGPU and two remote textures. Any failure there
 * (no adapter, blocked image host, lost device) must degrade to the calm
 * ambient backdrop instead of taking the whole route down.
 */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Hero 3D scene unavailable, showing the static backdrop instead.", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const HeroFuturistic = ({
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  className,
  actions,
}: HeroFuturisticProps) => {
  const titleWords = title.split(" ");
  const [Scene, setScene] = useState<ComponentType | null>(null);

  useEffect(() => {
    // The 3D scene needs WebGPU and browser-only APIs, so it's loaded
    // lazily on the client and skipped entirely where WebGPU isn't supported.
    if (typeof navigator === "undefined" || !("gpu" in navigator)) return;

    let active = true;
    import("./hero-futuristic-scene")
      .then((mod) => {
        if (active) setScene(() => mod.HeroFuturisticScene);
      })
      .catch(() => {
        /* keep the static backdrop */
      });
    return () => {
      active = false;
    };
  }, []);

  const afterTitle = titleWords.length * 0.09;

  return (
    <section
      className={`relative flex h-svh min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#0a0a0b] ${className ?? ""}`}
    >
      {/* Ambient drift — always present, so the hero never looks empty */}
      <div className="ae-ambient" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      {Scene ? (
        <SceneBoundary>
          <div className="absolute inset-0" aria-hidden="true">
            <Scene />
          </div>
        </SceneBoundary>
      ) : null}

      {/* Soft vignette so the title stays legible over bright parts of the scene */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.55)_0%,rgba(10,10,11,0.15)_45%,rgba(10,10,11,0.85)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0a0a0b]" />

      <div className="pointer-events-none relative z-10 flex w-full max-w-6xl flex-col items-center px-6 text-center">
        <h1 className="text-balance text-[clamp(3.25rem,9vw,8rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[#f5f5f7]">
          {titleWords.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className="ae-rise inline-block"
              style={{ animationDelay: `${0.15 + index * 0.09}s` }}
            >
              {word}
              {index < titleWords.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>
        <p
          className="ae-rise mt-6 max-w-2xl text-balance text-[clamp(1.125rem,1.9vw,1.5rem)] leading-snug tracking-[-0.01em] text-[#f5f5f7]/65"
          style={{ animationDelay: `${0.3 + afterTitle}s` }}
        >
          {subtitle}
        </p>
        {actions ? (
          <div
            className="ae-rise pointer-events-auto mt-10 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: `${0.45 + afterTitle}s` }}
          >
            {actions}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        aria-label="Scroll to explore"
        className="ae-rise absolute inset-x-0 bottom-8 z-10 mx-auto flex h-11 w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 text-sm font-medium text-white/70 backdrop-blur-md transition-colors duration-200 hover:bg-white/10 hover:text-white"
        style={{ animationDelay: `${0.9 + afterTitle}s` }}
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
      >
        Scroll to explore
        <ArrowDown className="ae-nudge h-4 w-4" strokeWidth={2} />
      </button>
    </section>
  );
};

export default HeroFuturistic;
