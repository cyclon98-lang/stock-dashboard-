'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface Point {
  time: string;
  price: number;
}

interface ChartModalProps {
  symbol: string;
  name: string;
  onClose: () => void;
}

export default function ChartModal({ symbol, name, onClose }: ChartModalProps) {
  const [points, setPoints] = useState<Point[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/chart/${encodeURIComponent(symbol)}`)
      .then(r => r.json())
      .then(d => {
        if (d.points && d.points.length > 0) setPoints(d.points);
        else setError(true);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [symbol]);

  const first = points[0]?.price ?? 0;
  const last = points[points.length - 1]?.price ?? 0;
  const isUp = last >= first;
  const strokeColor = isUp ? '#34d399' : '#f87171';
  const fillColor = isUp ? '#064e3b' : '#450a0a';

  const minY = points.length ? Math.min(...points.map(p => p.price)) * 0.9995 : 0;
  const maxY = points.length ? Math.max(...points.map(p => p.price)) * 1.0005 : 1;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-950 border border-gray-700 rounded-xl w-full max-w-2xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <div>
            <span className="font-mono text-xs text-gray-500 uppercase tracking-widest">{symbol}</span>
            <h2 className="text-white font-semibold text-lg">{name} — 당일 추이</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white text-2xl leading-none font-mono"
          >
            ×
          </button>
        </div>

        {loading && (
          <div className="h-64 flex items-center justify-center text-gray-500 font-mono text-sm">
            데이터 로딩 중...
          </div>
        )}

        {!loading && error && (
          <div className="h-64 flex items-center justify-center text-gray-600 font-mono text-sm">
            차트 데이터를 가져올 수 없습니다
          </div>
        )}

        {!loading && !error && points.length > 0 && (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis
                dataKey="time"
                tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                interval="preserveStartEnd"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[minY, maxY]}
                tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                tickFormatter={v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                width={72}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 6, fontFamily: 'monospace', fontSize: 12 }}
                labelStyle={{ color: '#9ca3af' }}
                itemStyle={{ color: strokeColor }}
                formatter={(v) => {
                  const n = typeof v === 'number' ? v : Number(v);
                  return ['$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), '가격'];
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={strokeColor}
                strokeWidth={1.5}
                fill={fillColor}
                dot={false}
                activeDot={{ r: 3, fill: strokeColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        <p className="text-xs text-gray-700 font-mono mt-3 text-right">
          * Yahoo Finance 비공식 API · 5분봉 · 장중 데이터
        </p>
      </div>
    </div>
  );
}
