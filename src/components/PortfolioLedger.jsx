import { CURRENCY_MAP } from './CurrencySelector';

export default function PortfolioLedger({ portfolio, coinsData, currency, onUpdateAmount }) {
  const symbol = CURRENCY_MAP[currency].symbol;

  // Calculate overall financial metrics dynamically using live API data matching your portfolio tokens
  const totalValue = portfolio.reduce((sum, item) => {
    const marketCoin = coinsData.find(c => c.id === item.coinId);
    const currentPrice = marketCoin ? marketCoin.current_price : 0;
    return sum + (item.amountOwned * currentPrice);
  }, 0);

  const totalCost = portfolio.reduce((sum, item) => sum + (item.amountOwned * item.averageBuyPrice), 0);
  const profitLoss = totalValue - totalCost;
  const netPositive = profitLoss >= 0;

  return (
    <div style={{ background: '#111', color: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '30px' }}>
      <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>💼 Live Mock Investment Portfolio</h3>
      
      <div style={{ display: 'flex', gap: '40px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div>
          <span style={{ fontSize: '12px', color: '#aaa', display: 'block' }}>PORTFOLIO VALUE</span>
          <strong style={{ fontSize: '24px' }}>{symbol}{totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
        </div>
        <div>
          <span style={{ fontSize: '12px', color: '#aaa', display: 'block' }}>TOTAL NET PROFIT / LOSS</span>
          <strong style={{ fontSize: '24px', color: netPositive ? '#0f9d58' : '#d93025' }}>
            {netPositive ? '+' : ''}{symbol}{profitLoss.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </strong>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #333', paddingTop: '15px' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#aaa' }}>Your Asset Holdings</h4>
        {portfolio.length === 0 ? (
          <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>No mock investments active. Enter amounts in the watchlist below.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {portfolio.map((item) => {
              const liveCoin = coinsData.find(c => c.id === item.coinId);
              const holdingValue = item.amountOwned * (liveCoin ? liveCoin.current_price : 0);
              return (
                <li key={item.coinId} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '14px' }}>
                  <span style={{ textTransform: 'capitalize' }}>{item.coinId}: <strong>{item.amountOwned}</strong> units</span>
                  <span>Value: {symbol}{holdingValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}