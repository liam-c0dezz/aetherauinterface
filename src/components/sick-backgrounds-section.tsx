"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";

import { AnimatedGradient, type CustomConfig } from "@/components/ui/animated-gradient";
import { Slider } from "@/components/ui/slider";

type ControlKey = "speed" | "distortion" | "swirl" | "scale";

interface SliderControl {
  key: ControlKey;
  label: string;
  min: number;
  max: number;
  step: number;
}

// Ranges are deliberately capped on the calm side: the backdrop should drift,
// never churn.
const CONTROLS: SliderControl[] = [
  { key: "speed", label: "Drift", min: 1, max: 20, step: 1 },
  { key: "distortion", label: "Softness", min: 0, max: 60, step: 1 },
  { key: "swirl", label: "Flow", min: 0, max: 60, step: 1 },
  { key: "scale", label: "Scale", min: 0.2, max: 1.2, step: 0.05 },
];

interface Mood {
  name: string;
  colors: Pick<CustomConfig, "color1" | "color2" | "color3">;
  values: Record<ControlKey, number>;
}

const MOODS: Mood[] = [
  {
    name: "Dusk",
    colors: { color1: "#0a0a0b", color2: "#1d1740", color3: "#7c6cff" },
    values: { speed: 5, distortion: 24, swirl: 22, scale: 0.5 },
  },
  {
    name: "Ember",
    colors: { color1: "#0a0a0b", color2: "#33150f", color3: "#ff8a5c" },
    values: { speed: 4, distortion: 30, swirl: 18, scale: 0.45 },
  },
  {
    name: "Tide",
    colors: { color1: "#0a0a0b", color2: "#0b2a33", color3: "#4fd1c5" },
    values: { speed: 6, distortion: 20, swirl: 26, scale: 0.55 },
  },
  {
    name: "Mono",
    colors: { color1: "#0a0a0b", color2: "#26262b", color3: "#d9d9e0" },
    values: { speed: 4, distortion: 28, swirl: 14, scale: 0.4 },
  },
];

// Rescopes the shared Slider primitive's theme tokens to stay legible on the
// dark panel, without touching the shared component.
const sliderPanelStyle = {
  "--primary": "oklch(1 0 0)",
  "--background": "oklch(1 0 0)",
} as CSSProperties;

export function SickBackgroundsSection() {
  const [moodIndex, setMoodIndex] = useState(0);
  const [values, setValues] = useState<Record<ControlKey, number>>(MOODS[0].values);
  const sectionRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const mood = MOODS[moodIndex];

  const config = useMemo<CustomConfig>(
    () => ({
      preset: "custom",
      ...mood.colors,
      rotation: -35,
      proportion: 55,
      softness: 100,
      offset: 200,
      shape: "Edge",
      shapeSize: 50,
      swirlIterations: 6,
      speed: values.speed,
      distortion: values.distortion,
      swirl: values.swirl,
      scale: values.scale,
    }),
    [mood, values],
  );

  const reveal = `ae-reveal${shown ? " in" : ""}`;

  return (
    <section
      id="backgrounds"
      ref={sectionRef}
      className="relative w-full bg-[#0a0a0b] px-4 py-24 sm:px-6 md:py-36"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <div className={`${reveal} flex max-w-3xl flex-col gap-5`}>
          <p className="text-sm font-medium text-[#f5f5f7]/45">Live preview</p>
          <h2 className="text-balance text-[clamp(2.25rem,4.6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-[#f5f5f7]">
            Sick a** backgrounds.
          </h2>
          <p className="max-w-xl text-[clamp(1.125rem,1.5vw,1.375rem)] leading-snug text-[#f5f5f7]/65">
            Pick a mood, nudge the sliders and watch it repaint live. The same engine powers every
            canvas in Aethera.
          </p>
        </div>

        <div
          className={`${reveal} relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#131315] md:rounded-[36px]`}
          style={{ "--d": "0.12s" } as CSSProperties}
        >
          <div className="relative h-[52svh] min-h-[320px] w-full md:h-[64svh]">
            <AnimatedGradient config={config} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[#0a0a0b]/80" />
          </div>

          <div className="relative flex flex-col gap-8 border-t border-white/10 bg-[#131315] p-6 md:flex-row md:items-center md:gap-12 md:p-8">
            <div
              role="radiogroup"
              aria-label="Mood"
              className="flex shrink-0 flex-wrap items-center gap-2"
            >
              {MOODS.map((item, index) => {
                const active = index === moodIndex;
                return (
                  <button
                    key={item.name}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setMoodIndex(index);
                      setValues(item.values);
                    }}
                    className={`flex h-11 items-center gap-2.5 rounded-full border px-4 text-[15px] font-medium transition-colors duration-200 ${
                      active
                        ? "border-white bg-white text-[#0a0a0b]"
                        : "border-white/10 bg-white/5 text-[#f5f5f7]/75 hover:border-white/20 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full ring-1 ring-black/10"
                      style={{ background: item.colors.color3 }}
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div
              style={sliderPanelStyle}
              className="grid w-full grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {CONTROLS.map((control) => (
                <div key={control.key} className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-sm font-medium text-[#f5f5f7]/60">
                    <span>{control.label}</span>
                    <span className="tabular-nums text-[#f5f5f7]">
                      {values[control.key].toFixed(control.step < 1 ? 2 : 0)}
                    </span>
                  </div>
                  <Slider
                    value={[values[control.key]]}
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    onValueChange={([next]) =>
                      setValues((prev) => ({ ...prev, [control.key]: next }))
                    }
                    aria-label={control.label}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SickBackgroundsSection;
