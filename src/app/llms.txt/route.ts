import { buildLlmsTxtBody } from "@/lib/seo/llms-txt";

export function GET() {
  return new Response(buildLlmsTxtBody(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}