import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useLocation,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteChrome } from "@/components/site/Chrome";
import { StoreProvider, useStore } from "@/store/store";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface px-4 py-20">
      <div className="max-w-md text-center">
        <p className="text-brand font-display text-8xl font-extrabold">404</p>
        <h1 className="mt-4 text-2xl font-bold text-navy">This road doesn't lead anywhere</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
            Back to Home
          </Link>
          <Link to="/products" className="inline-flex items-center justify-center rounded-full border border-input bg-background px-6 py-3 text-sm font-bold text-navy">
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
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
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Global Eco Mobility Technologies LLP" },
      { name: "description", content: "Electric vehicles and eco-friendly mobility solutions from Pune, Maharashtra." },
      { name: "author", content: "Global Eco Mobility Technologies LLP" },
      { property: "og:title", content: "Global Eco Mobility Technologies LLP" },
      { property: "og:description", content: "Electric vehicles and eco-friendly mobility solutions from Pune, Maharashtra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap",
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

function ThemeSync() {
  const { state, hydrated } = useStore();
  const { primaryColor, accentColor, favicon } = state.settings;
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (primaryColor) root.style.setProperty("--electric", primaryColor);
    else root.style.removeProperty("--electric");
    if (accentColor) root.style.setProperty("--eco", accentColor);
    else root.style.removeProperty("--eco");
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) icon.href = favicon || "/favicon.svg";
  }, [hydrated, primaryColor, accentColor, favicon]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isAdmin = useLocation({ select: (l) => l.pathname.startsWith("/admin") });

  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <ThemeSync />
        {isAdmin ? (
          <Outlet />
        ) : (
          <SiteChrome>
            <Outlet />
          </SiteChrome>
        )}
      </StoreProvider>
    </QueryClientProvider>
  );
}
