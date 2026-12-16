import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0b] px-6 font-[Inter,system-ui,sans-serif] text-[#f5f5f7] antialiased">
      <div className="max-w-md text-center">
        <h1 className="text-[clamp(5rem,14vw,9rem)] font-semibold leading-none tracking-[-0.05em]">
          404
        </h1>
        <h2 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">Page not found</h2>
        <p className="mt-3 text-lg leading-snug text-[#f5f5f7]/65">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-base font-semibold text-[#0a0a0b] transition-colors duration-200 hover:bg-[#e6e6ea]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0b] px-6 font-[Inter,system-ui,sans-serif] text-[#f5f5f7] antialiased">
      <div className="max-w-md text-center">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
          This page didn't load
        </h1>
        <p className="mt-3 text-lg leading-snug text-[#f5f5f7]/65">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-base font-semibold text-[#0a0a0b] transition-colors duration-200 hover:bg-[#e6e6ea]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 text-base font-semibold text-[#f5f5f7] transition-colors duration-200 hover:border-white/20 hover:bg-white/10"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Aethera UI" },
      {
        name: "description",
        content:
          "Aethera is a visual design tool: compose on a canvas, generate with AI, export clean HTML and deploy in one click.",
      },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Aethera UI" },
      {
        property: "og:description",
        content:
          "Aethera is a visual design tool: compose on a canvas, generate with AI, export clean HTML and deploy in one click.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "Aethera UI" },
      {
        name: "twitter:description",
        content:
          "Aethera is a visual design tool: compose on a canvas, generate with AI, export clean HTML and deploy in one click.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/b7f7eef5-26a3-437f-bea1-0cb11a3093db/id-preview-36b6b667--3d4940ee-4bf2-48e8-bdf5-576fd7fc4e77.lovable.app-1784837774005.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/b7f7eef5-26a3-437f-bea1-0cb11a3093db/id-preview-36b6b667--3d4940ee-4bf2-48e8-bdf5-576fd7fc4e77.lovable.app-1784837774005.png",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
