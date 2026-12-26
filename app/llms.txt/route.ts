import { activeAgentConfig as a } from "@/config/agent.config";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const text = `# ${a.name}: ${a.tagline}

> ${a.description}

Open source (Apache 2.0), written in Rust, made by SecuryBlack (https://securyblack.com/en).

## Install

${a.installCommands.map((c) => `- ${c.os}: \`${c.cmd.replaceAll("{version}", a.version.slice(1))}\`${c.note ? ` (${c.note})` : ""}`).join("\n")}

## What it does

${a.features.map((f) => `- **${f.title}**: ${f.description}`).join("\n")}

## FAQ

${a.faq.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")}

## Links

- Website: ${SITE_URL}/
- Changelog: ${SITE_URL}/changelog/
- Source code: ${a.githubUrl}
- Documentation: ${a.docsUrl}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
