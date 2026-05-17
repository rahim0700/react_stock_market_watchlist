export const CURRENCY_MAP = {
  usd: { symbol: '$', name: 'USD' },
  eur: { symbol: '€', name: 'EUR' },
  ugx: { symbol: 'USh', name: 'UGX' },
  gbp: { symbol: '£', name: 'GBP' }
};

export default function CurrencySelector({ currentCurrency, onCurrencyChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{ fontSize: '14px', fontWeight: '600', color: '#555' }}>Base Currency:</span>
      <select 
        value={currentCurrency} 
        onChange={(e) => onCurrencyChange(e.target.value)}
        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontWeight: 'bold', cursor: 'pointer' }}
      >
        {Object.keys(CURRENCY_MAP).map((curKey) => (
          <option key={curKey} value={curKey}>
            {CURRENCY_MAP[curKey].name} ({CURRENCY_MAP[curKey].symbol})
          </option>
        ))}
      </select>
    </div>
  );
}