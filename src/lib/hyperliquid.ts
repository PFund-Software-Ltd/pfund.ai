// Shared by the server query (hyperliquid.remote.ts) and the ticker tape: a .remote.ts file may only export remote functions.

export type Ticker = { symbol: string; price?: string; change?: number };

// symbols only, no made-up prices: what the tape shows before live prices arrive, or if the API never answers
export const FALLBACK: Ticker[] = [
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
