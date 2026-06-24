import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  try {
    const encoded = encodeURIComponent(symbol);
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?interval=5m&range=1d`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
    });

    if (!res.ok) return NextResponse.json({ error: 'fetch failed' }, { status: 502 });
    const data = await res.json();

    const result = data?.chart?.result?.[0];
    if (!result) return NextResponse.json({ error: 'no data' }, { status: 404 });

    const timestamps: number[] = result.timestamp ?? [];
    const closes: (number | null)[] = result.indicators?.quote?.[0]?.close ?? [];

    const points = timestamps
      .map((t, i) => ({
        time: new Date(t * 1000).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        price: closes[i],
      }))
      .filter(p => p.price != null);

    return NextResponse.json({ symbol, points });
  } catch {
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
