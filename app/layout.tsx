import type { Metadata } from "next";
import { activeAgentConfig } from "@/config/agent.config";
import { Analytics } from "@/components/Analytics";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMetadata(`${activeAgentConfig.name}: ${activeAgentConfig.tagline}`, activeAgentConfig.description, "/"),
  metadataBase: new URL(SITE_URL),
  applicationName: activeAgentConfig.name,
  authors: [{ name: "SecuryBlack", url: "https://securyblack.com" }],
  publisher: "SecuryBlack",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          id="theme-script"
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                const stored = localStorage.getItem('theme');
                const isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();`,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root {
                --agent-primary: ${activeAgentConfig.theme.primary};
                --agent-primary-dark: ${activeAgentConfig.theme.primaryDark};
                --agent-primary-light: ${activeAgentConfig.theme.primaryLight};
                --agent-glow: ${activeAgentConfig.theme.glow};
              }
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 flex flex-col justify-between selection:bg-[var(--agent-primary)] selection:text-zinc-950">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
