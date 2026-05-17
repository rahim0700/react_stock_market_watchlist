import { useState, useEffect, useRef } from 'react';

export default function SearchAutocomplete({ onSelectCoin }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/search?query=${searchQuery}`);
        const data = await res.json();
        setSuggestions(data.coins ? data.coins.slice(0, 5) : []);
      } catch (err) {
        console.error("Fuzzy search error:", err);
      }
    }, 350);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div ref={dropdownRef} style={{ position: 'relative', marginBottom: '30px' }}>
      <input
        type="text"
        placeholder="Search crypto assets to track or buy (e.g., BTC, Solana)..."
        value={searchQuery}
        onFocus={() => setShowDropdown(true)}
        onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
        style={{ width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }}
      />
      
      {showDropdown && suggestions.length > 0 && (
        <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #ccc', borderRadius: '0 0 8px 8px', listStyle: 'none', margin: 0, padding: 0, zIndex: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          {suggestions.map((coin) => (
            <li 
              key={coin.id}
              onClick={() => {
                onSelectCoin(coin.id);
                setSearchQuery('');
                setShowDropdown(false);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
            >
              <img src={coin.thumb} alt={coin.name} style={{ width: '20px', height: '20px' }} />
              <span style={{ fontWeight: '600' }}>{coin.name}</span>
              <span style={{ color: '#888', fontSize: '13px', textTransform: 'uppercase' }}>({coin.symbol})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}