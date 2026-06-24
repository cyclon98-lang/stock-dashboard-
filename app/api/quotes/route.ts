import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SYMBOLS = [
  { symbol: '^GSPC', name: 'S&P 500', type: 'index' },
  { symbol: '^IXIC', name: '나스닥', type: 'index' },
  { symbol: '^DJI', name: '다우존스', type: 'index' },
  { symbol: 'AAPL', name: '애플', type: 'stock' },
  { symbol: 'MSFT', name: '마이크로소프트', type: 'stock' },
  { symbol: 'NVDA', name: '엔비디아', type: 'stock' },
  { symbol: 'TSLA', name: '테슬라', type: 'stock' },
  { symbol: 'GOOGL', name: '구글', type: 'stock' },
  { symbol: 'AMZN', name: '아마존', type: 'stock' },
  { symbol: 'META', name: '메타', type: 'stock' },
];

async function fetchQuote(symbol: string) {
  try {
    const encoded = encodeURIComponent(symbol);
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?interval=1d&range=2d`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta) return null;

    const price = meta.regularMarketPrice ?? null;
    const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? null;
    const change = price != null && prevClose != null ? price - prevClose : null;
    const changePercent = change != null && prevClose ? (change / prevClose) * 100 : null;
    const currency = meta.currency ?? 'USD';

    return { price, change, changePercent, currency };
  } catch {
    return null;
  }
}

export async function GET() {
  const results = await Promise.allSettled(SYMBOLS.map(s => fetchQuote(s.symbol)));

  const quotes = SYMBOLS.map((s, i) => ({
    ...s,
    data: results[i].status === 'fulfilled' ? results[i].value : null,
  }));

  let exchangeRate: number | null = null;
  try {
    const erRes = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
    const erData = await erRes.json();
    exchangeRate = erData?.rates?.KRW ?? null;
  } catch {
    exchangeRate = null;
  }

  return NextResponse.json({ quotes, exchangeRate, updatedAt: new Date().toISOString() });
}
