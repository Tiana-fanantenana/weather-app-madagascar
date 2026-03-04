import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import HourlyChart from './HourlyChart';
import { formatTemp, formatFullDate, formatWind, getDayOffset } from '../../utils/formatters';

const PRESETS = [
  { label: 'Demain',     offset: 1 },
  { label: '+3 jours',   offset: 3 },
  { label: '+1 semaine', offset: 7 },
  { label: '+2 semaines',offset: 14 },
];

function HourRow({ h }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <span style={{ width: 38, fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace', flexShrink: 0 }}>
        {h.hour}
      </span>
      <span style={{ fontSize: 18, flexShrink: 0 }}>{h.info.icon}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', width: 36, flexShrink: 0 }}>
        {formatTemp(h.temp)}
      </span>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {h.info.label}
      </span>
      {h.precipProb > 30 && (
        <span style={{ fontSize: 11, color: '#89CFF0', flexShrink: 0 }}>
          💧{h.precipProb}%
        </span>
      )}
      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}>
        {formatWind(h.wind)}
      </span>
    </div>
  );
}

export default function FutureForecast({ daily }) {
  const [selectedIndex, setSelectedIndex] = useState(1);
  const [view, setView] = useState('chart');

  if (!daily || daily.length === 0) return null;

  const maxIndex = daily.length - 1;
  const selectedDay = daily[selectedIndex];
  const offset = getDayOffset(selectedDay.time);

  const formatSunTime = (str) => str?.split('T')[1]?.slice(0, 5) ?? '--:--';

  const offsetLabel = offset === 0
    ? "Aujourd'hui"
    : offset === 1
    ? 'Demain'
    : `Dans ${offset} jours`;

  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{
        color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600,
        letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16,
      }}>
        🔮 Prévisions futures · jusqu'à 16 jours
      </h3>

      {/* Presets */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {PRESETS.map(({ label, offset: o }) => {
          const idx = Math.min(o, maxIndex);
          const active = selectedIndex === idx;
          return (
            <button key={label} onClick={() => setSelectedIndex(idx)} style={{
              padding: '7px 16px', borderRadius: 99, fontSize: 13, fontWeight: 600,
              background: active ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.1)',
              color: active ? '#1a2d4a' : 'rgba(255,255,255,0.75)',
              border: `1px solid ${active ? 'transparent' : 'rgba(255,255,255,0.18)'}`,
              cursor: 'pointer', transition: 'all 0.2s', backdropFilter: 'blur(8px)',
            }}>
              {label}
            </button>
          );
        })}
      </div>

      {/* Timeline scrollable */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, marginBottom: 20 }}>
        {daily.map((day, i) => {
          const active = selectedIndex === i;
          const off = getDayOffset(day.time);
          return (
            <button key={day.time} onClick={() => setSelectedIndex(i)} style={{
              flexShrink: 0, padding: '10px 12px', borderRadius: 14, cursor: 'pointer',
              background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.07)',
              border: `1px solid ${active ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.1)'}`,
              color: '#fff', textAlign: 'center', minWidth: 68,
              transition: 'all 0.2s', backdropFilter: 'blur(8px)',
            }}>
              <div style={{ fontSize: 11, color: active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)', marginBottom: 4, fontWeight: 600 }}>
                {off === 0 ? 'Auj.' : off === 1 ? 'Dem.' : `J+${off}`}
              </div>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{day.info.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{formatTemp(day.maxTemp)}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{formatTemp(day.minTemp)}</div>
            </button>
          );
        })}
      </div>

      {/* Détail du jour */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="glass-card"
          style={{ padding: '24px' }}
        >
          {/* En-tête */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>
                {offsetLabel}
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#fff', textTransform: 'capitalize', marginBottom: 8 }}>
                {formatFullDate(selectedDay.time)}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 26 }}>{selectedDay.info.icon}</span>
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>{selectedDay.info.label}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 52, fontWeight: 800, color: '#FFD93D', fontFamily: 'monospace', lineHeight: 1 }}>
                {formatTemp(selectedDay.maxTemp)}
              </div>
              <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
                min {formatTemp(selectedDay.minTemp)}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
            {[
              { icon: '💧', label: 'Pluie',       value: `${(selectedDay.precipitation ?? 0).toFixed(1)} mm` },
              { icon: '💨', label: 'Vent max',     value: formatWind(selectedDay.wind) },
              { icon: '🌅', label: 'Lever',        value: formatSunTime(selectedDay.sunrise) },
              { icon: '🌇', label: 'Coucher',      value: formatSunTime(selectedDay.sunset) },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.07)', borderRadius: 12,
                padding: '10px 14px', flex: 1, minWidth: 110,
              }}>
                <div style={{ fontSize: 15, marginBottom: 3 }}>{icon}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Toggle */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            {[{ key: 'chart', label: '📈 Courbe' }, { key: 'hours', label: '🕐 Heures' }].map(({ key, label }) => (
              <button key={key} onClick={() => setView(key)} style={{
                padding: '6px 16px', borderRadius: 99, fontSize: 13, fontWeight: 600,
                background: view === key ? 'rgba(255,255,255,0.18)' : 'transparent',
                border: `1px solid ${view === key ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)'}`,
                color: view === key ? '#fff' : 'rgba(255,255,255,0.45)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
                {label}
              </button>
            ))}
          </div>

          {/* Contenu */}
          {selectedDay.hourly?.length > 0 ? (
            <>
              {view === 'chart' && (
                <motion.div key="chart" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <HourlyChart hourlyData={selectedDay.hourly} />
                </motion.div>
              )}
              {view === 'hours' && (
                <motion.div key="hours" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
                  {selectedDay.hourly.map((h, i) => <HourRow key={i} h={h} />)}
                </motion.div>
              )}
            </>
          ) : (
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
              Données horaires non disponibles
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
        {[
          { label: 'Précédent', icon: <ChevronLeft size={15} />, dir: -1, disabled: selectedIndex === 0, side: 'left' },
          { label: 'Suivant',   icon: <ChevronRight size={15} />, dir: 1,  disabled: selectedIndex === maxIndex, side: 'right' },
        ].map(({ label, icon, dir, disabled, side }) => (
          <button key={side} onClick={() => setSelectedIndex(i => i + dir)} disabled={disabled} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 99, fontSize: 13,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: disabled ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.65)',
            cursor: disabled ? 'not-allowed' : 'pointer',
            flexDirection: side === 'right' ? 'row-reverse' : 'row',
          }}>
            {icon} {label}
          </button>
        ))}
      </div>
    </div>
  );
}