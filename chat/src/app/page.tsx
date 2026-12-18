import ChatClient from "./chat-client";

// Resolve presentation from the request on the server so the first paint
// and hydrated client agree. Compact takes precedence for the floating guide.
export default async function Home({ searchParams }: {
  searchParams: Promise<{ compact?: string | string[]; embed?: string | string[]; mobile?: string | string[]; return?: string | string[] }>;
}) {
  const params = await searchParams;
  const compact = params.compact === "1";
  const portfolioEmbed = !compact && params.embed === "portfolio";
  const mobile = compact && params.mobile === "1";
  const portfolioOrigin = "https://fangzew1.github.io";
  let returnUrl = portfolioOrigin + "/portfolio-research/projects.html#rag";
  if (typeof params.return === "string" && params.return.startsWith("/portfolio-research/")) {
    try {
      const candidate = new URL(params.return, portfolioOrigin);
      if (candidate.origin === portfolioOrigin && candidate.pathname.startsWith("/portfolio-research/")) returnUrl = candidate.href;
    } catch { /* Keep the approved default destination. */ }
  }
  return <ChatClient compact={compact} portfolioEmbed={portfolioEmbed} mobile={mobile} returnUrl={returnUrl} />;
}
