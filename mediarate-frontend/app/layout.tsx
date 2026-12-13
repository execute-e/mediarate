import type { Metadata } from "next";
import { Space_Grotesk, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/src/shared/lib/cookie/cookie-utils";
import { Providers } from "./providers";
import { AppPageLayout } from "./app-layout";
import { AccessTokenSync } from "@/src/app/providers/access-token-sync/access-token-sync";
import { cookies } from "next/headers";
import Script from "next/script";
import { ACCESS_TOKEN_COOKIE_NAME } from "@/src/shared/api/const/cookies-const";
import { getSession } from "@/src/entities/session";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ACCOUNT_BANNED_CODE, hasErrorCode } from "@/src/shared/api/lib/ban";
import { EndBannedSessionOnLoad } from "@/src/app/providers/realtime/end-banned-session-on-load";
import {
  BASE_OPEN_GRAPH,
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/src/shared/const/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

// * display face for headings and the logo, body text stays Inter
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display-face",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// * icons and the default preview image come from the files next to this one:
// * favicon.ico, icon.svg, apple-icon.png, opengraph-image.tsx
export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      template: `%s · ${SITE_NAME}`,
      default: `${SITE_NAME} · Rate movies, TV shows, manga, light novels and books`,
    },
    description: SITE_DESCRIPTION,
    openGraph: { ...BASE_OPEN_GRAPH, description: SITE_DESCRIPTION },
    twitter: { card: "summary_large_image" },
  };
}

async function loadSession() {
  try {
    return { userData: await getSession(), rateLimited: false, banned: false };
  } catch (e) {
    if (e instanceof ApiError && e.status === 429) {
      return { userData: null, rateLimited: true, banned: false };
    }

    if (hasErrorCode(e, ACCOUNT_BANNED_CODE)) {
      return { userData: null, rateLimited: false, banned: true };
    }

    if (!(e instanceof ApiError && e.status === 401)) {
      console.error("Failed to load session:", e);
    }
    return { userData: null, rateLimited: false, banned: false };
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  const { userData, rateLimited, banned } = await loadSession();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        inter.variable,
        display.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        {process.env.NODE_ENV === "development" && (
          <meta name="darkreader-lock" />
        )}
      </head>
      <body className="min-h-full flex flex-col">
        {/* * Umami is optional: without both variables nothing is loaded */}
        {process.env.UMAMI_SCRIPT_URL && process.env.UMAMI_WEBSITE_ID && (
          <Script
            src={process.env.UMAMI_SCRIPT_URL}
            data-website-id={process.env.UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        )}
        <div id="root">
          <AccessTokenSync token={banned ? null : accessToken} />
          {banned && <EndBannedSessionOnLoad />}
          <Providers>
            <AppPageLayout userData={userData} rateLimited={rateLimited}>
              {children}
            </AppPageLayout>
          </Providers>
        </div>
      </body>
    </html>
  );
}
