// Live Hyperliquid perp prices for the landing-page ticker tape.
// Fetched on the server (no CORS or rate-limit worries in the browser), and it never throws:
// a slow or broken API gives the last good result, or a symbols-only fallback, so the page always renders.
import { query } from "$app/server";

const INFO_URL = "https://api.hyperliquid.xyz/info";
const TOP_N = 20; // markets shown, ranked by 24h volume
const CACHE_MS = 60_000; // one fetch per minute per server instance, however many visitors
const TIMEOUT_MS = 2_500; // SSR waits on this, so a hung API must not hold the page

export type Ticker = { symbol: string; price?: string; change?: number };

// used when the API has never answered on this instance: symbols only, no made-up prices
const FALLBACK: Ticker[] = [
  "BTC",
  "ETH",
  "SOL",
  "HYPE",
  "XRP",
  "DOGE",
  "SUI",
  "AVAX",
  "LINK",
  "BNB",
].map((symbol) => ({ symbol }));

type Meta = { universe: { name: string; isDelisted?: boolean }[] };
type AssetCtx = { markPx: string; prevDayPx: string; dayNtlVlm: string };

let cache: { at: number; tickers: Ticker[] } | undefined;

async function fetchTickers(): Promise<Ticker[]> {
  const res = await fetch(INFO_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "metaAndAssetCtxs" }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Hyperliquid ${res.status}`);
  const [meta, ctxs] = (await res.json()) as [Meta, AssetCtx[]];

  // universe[i] and ctxs[i] describe the same market
  const tickers = meta.universe
    .map((m, i) => ({ m, c: ctxs[i] }))
    .filter(({ m, c }) => c && !m.isDelisted && Number(c.prevDayPx) > 0)
    .sort((a, b) => Number(b.c.dayNtlVlm) - Number(a.c.dayNtlVlm))
    .slice(0, TOP_N)
    .map(({ m, c }) => ({
      symbol: m.name,
      price: c.markPx, // Hyperliquid's own string keeps each market's tick precision
      change: (Number(c.markPx) - Number(c.prevDayPx)) / Number(c.prevDayPx),
    }));
  if (tickers.length === 0) throw new Error("Hyperliquid returned no markets");
  return tickers;
}

export const getTickers = query(async (): Promise<Ticker[]> => {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.tickers;
  try {
    cache = { at: Date.now(), tickers: await fetchTickers() };
    return cache.tickers;
  } catch (err) {
    console.error("ticker tape: Hyperliquid fetch failed", err);
    return cache?.tickers ?? FALLBACK;
  }
});
