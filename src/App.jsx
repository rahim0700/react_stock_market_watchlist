import { useState, useEffect } from 'react';
import CurrencySelector, { CURRENCY_MAP } from './components/CurrencySelector.jsx';
import SearchAutocomplete from './components/SearchAutocomplete.jsx';
import HistoryChart from './components/HistoryChart.jsx';
import PortfolioLedger from './components/PortfolioLedger.jsx';

function App() {
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('crypto_watchlist');
    return saved ? JSON.parse(saved) : ['bitcoin', 'ethereum'];
  });
  
  const [portfolio, setPortfolio] = useState(() => {
    const saved = localStorage.getItem('crypto_portfolio');
    return saved ? JSON.parse(saved) : [];
  });

  const [currency, setCurrency] = useState('usd');
  const [coinsData, setCoinsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeChartId, setActiveChartId] = useState(null);

  useEffect(() => {
    localStorage.setItem('crypto_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('crypto_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  const fetchMarketData = async () => {
    if (watchlist.length === 0) {
      setCoinsData([]);
      return;
    }
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&ids=${watchlist.join(',')}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
      );
      if (!response.ok) throw new Error('API Rate limit reached. Please reload in a moment.');
      const data = await response.json();
      setCoinsData(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchMarketData().then(() => setLoading(false));
  }, [watchlist, currency]);

  const handleSelectCoin = (coinId) => {
    if (!watchlist.includes(coinId)) setWatchlist([...watchlist, coinId]);
  };

  const handleUpdatePortfolio = (coinId, amount, buyPrice) => {
    const existing = portfolio.find(p => p.coinId === coinId);
    if (amount <= 0) {
      setPortfolio(portfolio.filter(p => p.coinId !== coinId));
      return;
    }

    if (existing) {
      setPortfolio(portfolio.map(p => p.coinId === coinId ? { ...p, amountOwned: amount, averageBuyPrice: buyPrice } : p));
    } else {
      setPortfolio([...portfolio, { coinId, amountOwned: amount, averageBuyPrice: buyPrice }]);
    }
  };

  const handleRemoveWatchlist = (id) => {
    setWatchlist(watchlist.filter(item => item !== id));
    setPortfolio(portfolio.filter(p => p.coinId !== id));
    if (activeChartId === id) setActiveChartId(null);
  };

  const currentSymbol = CURRENCY_MAP[currency].symbol;

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '20px', fontFamily: 'Segoe UI, sans-serif' }}>
      
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ margin: 0 }}>📊 Financial Intelligence Matrix</h1>
          <p style={{ margin: '4px 0 0 0', color: '#666' }}>Decentralized modular evaluation dashboard</p>
        </div>
        <CurrencySelector currentCurrency={currency} onCurrencyChange={setCurrency} />
      </header>

      {/* Portfolio Performance Dashboard Metrics View */}
      <PortfolioLedger portfolio={portfolio} coinsData={coinsData} currency={currency} />

      {/* Input Module */}
      <SearchAutocomplete onSelectCoin={handleSelectCoin} />

      {error && <div style={{ padding: '12px', background: '#ffebe9', color: '#d73a49', borderRadius: '6px', marginBottom: '20px' }}>{error}</div>}

      {/* Asset Tracker Render List */}
      <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #eee' }}>
        {coinsData.map((coin) => {
          const isPositive = coin.price_change_percentage_24h >= 0;
          const isChartOpen = activeChartId === coin.id;
          const userHolding = portfolio.find(p => p.coinId === coin.id) || { amountOwned: 0, averageBuyPrice: coin.current_price };

          return (
            <div key={coin.id} style={{ borderBottom: '1px solid #eee', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '180px' }}>
                  <img src={coin.image} alt={coin.name} style={{ width: '28px', height: '28px' }} />
                  <div>
                    <strong style={{ display: 'block' }}>{coin.name}</strong>
                    <span style={{ textTransform: 'uppercase', fontSize: '12px', color: '#888' }}>{coin.symbol}</span>
                  </div>
                </div>

                <div style={{ fontWeight: '700', minWidth: '120px' }}>
                  {currentSymbol}{coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>

                <div style={{ fontWeight: '600', color: isPositive ? '#0f9d58' : '#d93025', minWidth: '90px' }}>
                  {isPositive ? '▲' : '▼'} {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                </div>

                {/* Inline Portfolio Mock Transaction Inputs */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <input 
                    type="number"
                    step="any"
                    placeholder="Holdings Amount"
                    defaultValue={userHolding.amountOwned || ''}
                    onBlur={(e) => handleUpdatePortfolio(coin.id, parseFloat(e.target.value) || 0, coin.current_price)}
                    style={{ width: '90px', padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                  <span style={{ fontSize: '11px', color: '#888' }}>Units</span>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <button onClick={() => setActiveChartId(isChartOpen ? null : coin.id)} style={{ background: 'none', border: 'none', color: '#0052ff', cursor: 'pointer', fontWeight: 'bold' }}>
                    {isChartOpen ? 'Close Graph' : 'Trend Line'}
                  </button>
                  <button onClick={() => handleRemoveWatchlist(coin.id)} style={{ background: 'none', border: 'none', color: '#d93025', cursor: 'pointer' }}>
                    Remove
                  </button>
                </div>
              </div>

              {isChartOpen && <HistoryChart coinId={coin.id} coinName={coin.name} currency={currency} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;