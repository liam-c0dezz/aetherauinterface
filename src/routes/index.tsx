import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { SickBackgroundsSection } from "@/components/sick-backgrounds-section";
import { HeroFuturistic } from "@/components/ui/hero-futuristic";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aethera — Design anything. Ship it today." },
      {
        name: "description",
        content:
          "Aethera is a fast, collaborative visual design tool for prototyping and shipping interfaces in minutes.",
      },
      { property: "og:title", content: "Aethera — Design anything. Ship it today." },
      {
        property: "og:description",
        content:
          "A fast, collaborative visual design tool for prototyping and shipping interfaces in minutes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AetheraFrame,
});

type AppScreen = "home" | "auth" | "editor";
type OpenTarget = "login" | "signup" | "editor";

/**
 * Messages exchanged with the embedded app (src/aethera.html):
 *   app   → shell  { source: "aethera", type: "screen", screen }   which screen is showing
 *   app   → shell  { source: "aethera", type: "height", height }   landing content height
 *   shell → app    { source: "aethera-shell", type: "viewport", height }
 *   shell → app    { source: "aethera-shell", type: "open", target }
 *   shell → app    { source: "aethera-shell", type: "scroll", target }
 */
function AetheraFrame() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const savedScroll = useRef(0);
  const [screen, setScreen] = useState<AppScreen>("home");
  const [height, setHeight] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const appMode = screen !== "home";

  const send = useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(
      { source: "aethera-shell", ...message },
      window.location.origin,
    );
  }, []);

  const sendViewport = useCallback(() => {
    send({ type: "viewport", height: window.innerHeight });
  }, [send]);

  // The page is dark end to end, but <body>'s theme background is light.
  // Without this, overscroll bounce and any hydration flash show white.
  useEffect(() => {
    const previous = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#0a0a0b";
    return () => {
      document.body.style.backgroundColor = previous;
    };
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as { source?: string; type?: string; [key: string]: unknown };
      if (!data || data.source !== "aethera") return;

      if (data.type === "ready") sendViewport();
      if (data.type === "height" && typeof data.height === "number" && data.height > 0) {
        setHeight(Math.ceil(data.height));
      }
      if (data.type === "screen") {
        const next = data.screen;
        if (next === "home" || next === "auth" || next === "editor") setScreen(next);
      }
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("resize", sendViewport);
    // The iframe usually finishes loading before React hydrates, so its first
    // reports (and its load event) are missed. Asking again makes it resend.
    sendViewport();
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("resize", sendViewport);
    };
  }, [sendViewport]);

  // Sign-in and the editor take over the whole viewport. Lock the page behind
  // them and put the reader back where they were when they return.
  useEffect(() => {
    if (!appMode) return;
    savedScroll.current = window.scrollY;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
      window.scrollTo({ top: savedScroll.current, behavior: "instant" });
    };
  }, [appMode]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const open = (target: OpenTarget) => send({ type: "open", target });

  const navLink =
    "hidden h-10 items-center rounded-full px-4 text-[15px] font-medium text-[#f5f5f7]/65 transition-colors duration-200 hover:bg-white/10 hover:text-white md:inline-flex";

  return (
    <div className="bg-[#0a0a0b] font-[Inter,system-ui,sans-serif] text-[#f5f5f7] antialiased">
      {!appMode ? (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:pt-4">
          <nav
            aria-label="Main"
            className={`ae-rise pointer-events-auto flex h-14 w-full max-w-3xl items-center justify-between gap-2 rounded-full border pl-5 pr-2 transition-[background-color,border-color,box-shadow] duration-500 ${
              scrolled
                ? "border-white/10 bg-[#131315]/75 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
                : "border-transparent bg-transparent"
            }`}
            style={{ animationDelay: "0.1s" }}
          >
            <button
              type="button"
              className="text-[17px] font-semibold tracking-[-0.02em] text-[#f5f5f7]"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Aethera
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={navLink}
                onClick={() =>
                  document.getElementById("backgrounds")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Backgrounds
              </button>
              <button
                type="button"
                className={navLink}
                onClick={() => send({ type: "scroll", target: "features-section" })}
              >
                Features
              </button>
              <button
                type="button"
                className={navLink}
                onClick={() => send({ type: "scroll", target: "pricing-section" })}
              >
                Pricing
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium text-[#f5f5f7]/80 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                onClick={() => open("login")}
              >
                Log in
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full bg-white px-5 text-[15px] font-semibold text-[#0a0a0b] transition-[background-color,transform] duration-200 hover:bg-[#e6e6ea] active:scale-[0.97]"
                onClick={() => open("signup")}
              >
                Start free
              </button>
            </div>
          </nav>
        </header>
      ) : null}

      <main>
        <HeroFuturistic
          actions={
            <>
              <button
                type="button"
                className="inline-flex h-14 items-center rounded-full bg-white px-8 text-[17px] font-semibold tracking-[-0.01em] text-[#0a0a0b] transition-[background-color,transform] duration-200 hover:bg-[#e6e6ea] active:scale-[0.97]"
                onClick={() => open("signup")}
              >
                Start free
              </button>
              <button
                type="button"
                className="inline-flex h-14 items-center rounded-full border border-white/10 bg-white/5 px-8 text-[17px] font-semibold tracking-[-0.01em] text-[#f5f5f7] backdrop-blur-md transition-[background-color,border-color,transform] duration-200 hover:border-white/20 hover:bg-white/10 active:scale-[0.97]"
                onClick={() => open("editor")}
              >
                Open the editor
              </button>
            </>
          }
        />
        <SickBackgroundsSection />

        {/* The app. On the landing screen it sits in the page flow at its
            natural height, so there is a single scrollbar; sign-in and the
            editor promote it to a full-viewport layer. The wrapper keeps its
            height either way so the page behind never changes length. */}
        <div style={{ height: height ? `${height}px` : "100svh" }}>
          <iframe
            ref={iframeRef}
            src="/api/public/aethera"
            title="Aethera"
            onLoad={sendViewport}
            className={appMode ? "fixed inset-0 z-50 h-full w-full" : "block h-full w-full"}
            style={{ border: 0, background: "#0a0a0b", colorScheme: "dark" }}
          />
        </div>
      </main>
    </div>
  );
}
