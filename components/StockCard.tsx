'use client';

interface QuoteData {
  price: number | null;
  change: number | null;
  changePercent: number | null;
  currency: string;
}

interface StockCardProps {
  symbol: string;
  name: string;
  type: string;
  data: QuoteData | null;
  onClick: () => void;
}

function fmt(n: number | null, decimals = 2) {
  if (n == null) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export default function StockCard({ symbol, name, type, data, onClick }: StockCardProps) {
  const isUp = data?.change != null && data.change > 0;
  const isDown = data?.change != null && data.change < 0;
  const color = isUp ? 'text-emerald-400' : isDown ? 'text-red-400' : 'text-gray-400';
  const borderColor = isUp ? 'border-emerald-800' : isDown ? 'border-red-900' : 'border-gray-700';
  const bgGlow = isUp ? 'hover:shadow-emerald-900/40' : isDown ? 'hover:shadow-red-900/40' : '';

  const priceDecimals = type === 'index' ? 2 : 2;
  const displaySymbol = symbol.startsWith('^') ? symbol.slice(1) : symbol;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-gray-900 border ${borderColor} rounded-lg p-4 hover:bg-gray-800 hover:shadow-lg ${bgGlow} transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-gray-500`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">{displaySymbol}</span>
        <span className="text-xs text-gray-600 font-mono">{type === 'index' ? 'INDEX' : 'STOCK'}</span>
      </div>
      <div className="text-sm text-gray-300 font-medium mb-3">{name}</div>

      {data?.price != null ? (
        <>
          <div className="text-xl font-mono font-bold text-white mb-1">
            {data.currency !== 'USD' ? '' : '$'}{fmt(data.price, priceDecimals)}
          </div>
          <div className={`text-sm font-mono ${color}`}>
            {isUp ? '▲' : isDown ? '▼' : ''}
            {' '}
            {fmt(data.change)} ({fmt(data.changePercent)}%)
          </div>
        </>
      ) : (
        <>
          <div className="text-xl font-mono text-gray-600 mb-1">—</div>
          <div className="text-sm text-gray-600">데이터 없음</div>
        </>
      )}
    </button>
  );
}
