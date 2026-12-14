import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppStoreProvider } from "@/lib/app-store";
import { LearningSessionProvider } from "@/lib/learning-session";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <main className="grid min-h-[65vh] place-items-center px-5 py-20 text-center">
      <div>
        <p className="font-display text-8xl font-bold text-terracotta">404</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-primary">נראה שהמתכון הזה לא נמצא בספר</h1>
        <p className="mt-3 text-muted-foreground">אולי הקישור השתנה, אבל תמיד אפשר למצוא משהו טעים בעמוד המתכונים.</p>
        <Link to="/recipes" className="mt-7 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">חזרה לכל המתכונים</Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 py-20 text-center">
      <div className="max-w-md">
        <h1 className="font-display text-3xl font-bold text-primary">משהו לא התבשל כמו שצריך</h1>
        <p className="mt-3 leading-7 text-muted-foreground">אפשר לנסות שוב, או לחזור לעמוד הבית. הנתונים המקומיים שלך לא נמחקו.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">ניסיון נוסף</button>
          <Link to="/" className="rounded-full border border-input px-5 py-2.5 font-bold">לעמוד הבית</Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "יהודית בטעמים | מתכונים שמרגישים כמו בית" },
      { name: "description", content: "מתכונים ביתיים, מנות משפחתיות וטיפים קטנים למטבח יומיומי." },
      { name: "author", content: "יהודית בטעמים" },
      { property: "og:title", content: "יהודית בטעמים" },
      { property: "og:description", content: "מתכונים שמרגישים כמו בית." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;600;700;800&family=Heebo:wght@400;500;600;700;800&display=swap" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="he" dir="rtl"><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AppStoreProvider>
        <LearningSessionProvider>
          <div className="min-h-screen">
            <SiteHeader />
            <Outlet />
            <SiteFooter />
          </div>
          <Toaster position="bottom-center" richColors />
        </LearningSessionProvider>
      </AppStoreProvider>
    </QueryClientProvider>
  );
}
