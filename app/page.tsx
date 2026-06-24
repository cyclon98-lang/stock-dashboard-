'use client';

import { useEffect, useState, useCallback } from 'react';
import StockCard from '@/components/StockCard';
import ChartModal from '@/components/ChartModal';

interface QuoteData {
  price: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;
}

interface Quote {
  symbol: string;
  name: string;
  type: string;
  data: QuoteData | null;
}

interface DashboardData {
  quotes: Quote[];
  exchangeRate: number | null;
  updatedAt: string;
}

const REFRESH_INTERVAL = 30_000;

function formatKST(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<{ symbol: string; name: string } | null>(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL / 1000);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/quotes');
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(json);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setCountdown(REFRESH_INTERVAL / 1000);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const indices = data?.quotes.filter(q => q.type === 'index') ?? [];
  const stocks = data?.quotes.filter(q => q.type === 'stock') ?? [];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-mono">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 text-lg">▶</span>
            <h1 className="text-white font-bold text-xl tracking-tight">미국 주식 실시간 대시보드</h1>
          </div>
          <div className="text-xs text-gray-500 flex flex-col sm:items-end gap-1">
            {data?.updatedAt ? (
              <span>마지막 갱신: <span className="text-gray-300">{formatKST(data.updatedAt)} KST</span></span>
            ) : null}
            <span>
              다음 갱신:{' '}
              <span className={countdown <= 10 ? 'text-yellow-400' : 'text-gray-400'}>{countdown}초</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Exchange Rate */}
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-600 uppercase tracking-widest">USD/KRW</span>
          {data?.exchangeRate != null ? (
            <span className="text-lg text-yellow-300 font-bold">
              ₩{data.exchangeRate.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          ) : (
            <span className="text-gray-600 text-sm">환율 데이터 없음</span>
          )}
          <span className="text-xs text-gray-700">open.er-api.com</span>
        </div>

        {loading && (
          <div className="text-gray-500 text-sm animate-pulse py-12 text-center">
            데이터를 불러오는 중...
          </div>
        )}

        {error && !loading && (
          <div className="text-red-500 text-sm py-12 text-center">
            데이터를 가져오지 못했습니다. 네트워크 상태를 확인하세요.
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Indices */}
            <section>
              <h2 className="text-xs text-gray-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="inline-block w-4 border-t border-gray-700" />
                주요 지수
                <span className="flex-1 border-t border-gray-800" />
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {indices.map(q => (
                  <StockCard
                    key={q.symbol}
                    {...q}
                    onClick={() => setSelected({ symbol: q.symbol, name: q.name })}
                  />
                ))}
              </div>
            </section>

            {/* Stocks */}
            <section>
              <h2 className="text-xs text-gray-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="inline-block w-4 border-t border-gray-700" />
                대표 종목
                <span className="flex-1 border-t border-gray-800" />
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {stocks.map(q => (
                  <StockCard
                    key={q.symbol}
                    {...q}
                    onClick={() => setSelected({ symbol: q.symbol, name: q.name })}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        <p className="text-xs text-gray-700 pt-4 border-t border-gray-900">
          데이터 출처: Yahoo Finance (비공식 API) · 환율: open.er-api.com · 카드를 클릭하면 당일 차트를 볼 수 있습니다.
        </p>
      </main>

      {selected && (
        <ChartModal
          symbol={selected.symbol}
          name={selected.name}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
