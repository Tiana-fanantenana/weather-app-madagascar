import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Wind, Droplets, Thermometer, RefreshCw, X } from 'lucide-react';
import { useWeather, searchCity } from './hooks/useWeather';
import { MADAGASCAR_REGIONS, DEFAULT_CITY } from './utils/regions';
import { formatTemp, formatWind } from './utils/formatters';
import FutureForecast from './components/FutureForecast/FutureForecast';
import './styles/globals.css';

function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (query.length >= 2) {
        const res = await searchCity(query);
        setResults(res);
        setOpen(true);
      } else {
        setResults([]);
        setOpen(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  const handleSelect = (city) => { onSelect(city); setQuery(''); setOpen(false); };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 400 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.28)', borderRadius: 99,
        padding: '10px 18px',
      }}>
        <Search size={15} color="rgba(255,255,255,0.6)" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher une ville..."
          style={{
            background: 'transparent', border: 'none', outline: 'none',
            color: '#fff', fontSize: 14, flex: 1, fontFamily: 'var(--font-display)',
          }}
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false); }}
            style={{ background: 'transparent', color: 'rgba(255,255,255,0.5)', padding: 2, cursor: 'pointer' }}>
            <X size={13} />
          </button>
        )}
      </div>
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
            style={{
              position: 'absolute', top: '110%', left: 0, right: 0, zIndex: 100,
              background: 'rgba(15,20,45,0.92)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.14)', borderRadius: 16, overflow: 'hidden',
            }}
          >
            {results.map((city, i) => (
              <button key={i} onClick={() => handleSelect(city)} style={{
                width: '100%', padding: '12px 16px', background: 'transparent',
                border: 'none', borderBottom: i < results.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                color: '#fff', textAlign: 'left', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 10, fontSize: 14,
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <MapPin size={13} color="rgba(255,255,255,0.4)" />
                <div>
                  <div style={{ fontWeight: 600 }}>{city.name}</div>
                  {city.region && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{city.region}</div>}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailCard({ icon, label, value, unit }) {
  return (
    <div className="glass-card" style={{ padding: '16px 18px', flex: 1, minWidth: 120 }}>
      <div style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>
        {value}
        <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 2, color: 'rgba(255,255,255,0.5)' }}>{unit}</span>
      </div>
    </div>
  );
}

function RegionGrid({ onSelect, currentCity }) {
  return (
    <div>
      <h3 style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
        Régions de Madagascar
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 10 }}>
        {MADAGASCAR_REGIONS.map((city) => (
          <button key={city.name} onClick={() => onSelect(city)} style={{
            padding: '12px 14px', borderRadius: 14, cursor: 'pointer',
            background: currentCity?.name === city.name ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
            border: `1px solid ${currentCity?.name === city.name ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.12)'}`,
            color: '#fff', textAlign: 'left', transition: 'all 0.2s', backdropFilter: 'blur(8px)',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.16)'}
            onMouseLeave={e => e.currentTarget.style.background = currentCity?.name === city.name ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)'}
          >
            <div style={{ fontSize: 20, marginBottom: 4 }}>{city.emoji}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{city.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>{city.region}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const { weather, loading, error, refetch } = useWeather(selectedCity);

  useEffect(() => {
    const classes = ['bg-sunny', 'bg-cloudy', 'bg-rain', 'bg-storm', 'bg-fog', 'bg-night'];
    document.body.classList.remove(...classes);
    document.body.classList.add(weather ? `bg-${weather.current.info.bg}` : 'bg-sunny');
  }, [weather]);

  return (
    <div style={{ minHeight: '100vh', padding: '24px 20px', maxWidth: 900, margin: '0 auto' }}>

      {/* Header */}
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            🌦️ Météo Madagascar
          </h1>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
            Données en temps réel · Open-Meteo · 16 jours
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <SearchBar onSelect={setSelectedCity} />
          <button onClick={refetch} style={{
            background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)',
            borderRadius: 99, padding: '10px 12px', color: '#fff', cursor: 'pointer',
            backdropFilter: 'blur(12px)', transition: 'background 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
          >
            <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 52, animation: 'pulse-soft 1.5s ease infinite' }}>🌤️</div>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 16, fontSize: 15 }}>Chargement de la météo...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="glass-card fade-up" style={{ padding: 28, textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
          <p style={{ color: '#FF6B6B', fontWeight: 600, marginBottom: 16 }}>{error}</p>
          <button onClick={refetch} style={{
            padding: '10px 28px', borderRadius: 99,
            background: 'rgba(255,255,255,0.14)', color: '#fff',
            border: '1px solid rgba(255,255,255,0.22)', cursor: 'pointer', fontSize: 14,
          }}>
            Réessayer
          </button>
        </div>
      )}

      {/* Contenu météo */}
      {weather && !loading && (
        <AnimatePresence mode="wait">
          <motion.div key={weather.city} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>

            {/* Météo actuelle */}
            <div className="glass-card fade-up" style={{ padding: '28px', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
                    <MapPin size={14} color="rgba(255,255,255,0.5)" />
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{weather.region}</span>
                  </div>
                  <h2 style={{ fontSize: 34, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: 6 }}>
                    {weather.city}
                  </h2>
                  <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.72)' }}>{weather.current.info.label}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 4 }}>{weather.current.info.icon}</div>
                  <div style={{ fontSize: 52, fontWeight: 800, color: '#fff', fontFamily: 'monospace', lineHeight: 1 }}>
                    {formatTemp(weather.current.temp)}
                  </div>
                  <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                    Ressenti {formatTemp(weather.current.feelsLike)}
                  </div>
                </div>
              </div>
            </div>

            {/* Détails */}
            <div className="fade-up stagger-2" style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <DetailCard icon={<Droplets size={13} />} label="Humidité"       value={weather.current.humidity} unit="%" />
              <DetailCard icon={<Wind size={13} />}     label="Vent"           value={formatWind(weather.current.wind)} unit="" />
              <DetailCard icon={<Thermometer size={13} />} label="Précipitations" value={weather.current.precipitation.toFixed(1)} unit="mm" />
            </div>

            {/* Prévisions futures 16 jours */}
            <div className="fade-up stagger-3">
              <FutureForecast daily={weather.daily} />
            </div>

            {/* Régions */}
            <div className="fade-up stagger-4">
              <RegionGrid onSelect={setSelectedCity} currentCity={selectedCity} />
            </div>

          </motion.div>
        </AnimatePresence>
      )}

      <div style={{ textAlign: 'center', marginTop: 32, color: 'rgba(255,255,255,0.25)', fontSize: 11 }}>
        Données fournies par Open-Meteo · Gratuit & Open Source
      </div>
    </div>
  );
}