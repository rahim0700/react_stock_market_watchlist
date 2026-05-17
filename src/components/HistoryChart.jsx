import { useState, useEffect } from 'react';
import { CURRENCY_MAP } from './CurrencySelector';

export default function HistoryChart({ coinId, coinName, currency }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=${currency}&days=7`
        );
        const data = await res.json();
        if (data.prices) setHistory(data.prices.map(p => p[1]));
      } catch (err) {
        console.error("Chart error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [coinId, currency]);

  if (loading) return <p style={{ fontSize: '14px', color: '#666' }}>Loading trendline...</p>;
  if (history.length === 0) return null;

  const width = 500;
  const height = 120;
  const minPrice = Math.min(...history);
  const maxPrice = Math.max(...history);
  const priceRange = maxPrice - minPrice || 1;
  const symbol = CURRENCY_MAP[currency].symbol;

  const points = history.map((price, index) => {
    const x = (index / (history.length - 1)) * width;
    const y = height - ((price - minPrice) / priceRange) * height;
    return `${x},${y}`;
  }).join(' ');

  const isUp = history[history.length - 1] >= history[0];

  return (
    <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', fontSize: '11px', marginBottom: '8px' }}>
        <span>Peak: {symbol}{maxPrice.toLocaleString()}</span>
        <span>Floor: {symbol}{minPrice.toLocaleString()}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: height, overflow: 'visible' }}>
        <polyline fill="none" stroke={isUp ? '#0f9d58' : '#d93025'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={points} />
      </svg>
    </div>
  );
}