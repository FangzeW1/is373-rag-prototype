import ChatClient from "./chat-client";

// Resolve presentation from the request on the server so the first paint
// and hydrated client agree. Compact takes precedence for the floating guide.
export default async function Home({ searchParams }: {
  searchParams: Promise<{ compact?: string | string[]; embed?: string | string[] }>;
}) {
  const params = await searchParams;
  const compact = params.compact === "1";
  const portfolioEmbed = !compact && params.embed === "portfolio";
  return <ChatClient compact={compact} portfolioEmbed={portfolioEmbed} />;
}
