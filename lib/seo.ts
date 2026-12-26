import type { Metadata } from "next";
import { activeAgentConfig } from "@/config/agent.config";

export const SITE_URL = "https://cromoforge.dev";

const images = [{ url: "/og.png", width: 1200, height: 630, alt: activeAgentConfig.productTitle }];

/** Canonical, OpenGraph and X card for one page. Next.js does not merge a page's
 *  `openGraph` with the layout's, so each page needs the whole block. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: activeAgentConfig.name, title, description, images },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

/** For <script type="application/ld+json">: "<" is escaped so the text cannot close the tag. */
export const ldJson = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: activeAgentConfig.faq.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};
