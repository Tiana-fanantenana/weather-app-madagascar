const DEFAULT_INFO = { label: 'Temps inconnu', icon: '❓', bg: 'cloudy' };

// Open-Meteo weathercode mapping (https://open-meteo.com/en/docs)
// bg values are used as `bg-${bg}` in App.jsx (see globals.css).
const CODE_MAP = {
  0: { label: 'Ciel dégagé', icon: '☀️', bg: 'sunny' },
  1: { label: 'Principalement dégagé', icon: '🌤️', bg: 'sunny' },
  2: { label: 'Partiellement nuageux', icon: '⛅', bg: 'cloudy' },
  3: { label: 'Couvert', icon: '☁️', bg: 'cloudy' },

  45: { label: 'Brouillard', icon: '🌫️', bg: 'fog' },
  48: { label: 'Brouillard givrant', icon: '🌫️', bg: 'fog' },

  51: { label: 'Bruine légère', icon: '🌦️', bg: 'rain' },
  53: { label: 'Bruine modérée', icon: '🌦️', bg: 'rain' },
  55: { label: 'Bruine dense', icon: '🌧️', bg: 'rain' },
  56: { label: 'Bruine verglaçante légère', icon: '🌧️', bg: 'rain' },
  57: { label: 'Bruine verglaçante dense', icon: '🌧️', bg: 'rain' },

  61: { label: 'Pluie faible', icon: '🌦️', bg: 'rain' },
  63: { label: 'Pluie modérée', icon: '🌧️', bg: 'rain' },
  65: { label: 'Pluie forte', icon: '🌧️', bg: 'storm' },
  66: { label: 'Pluie verglaçante légère', icon: '🌧️', bg: 'rain' },
  67: { label: 'Pluie verglaçante forte', icon: '🌧️', bg: 'storm' },

  71: { label: 'Neige faible', icon: '🌨️', bg: 'cloudy' },
  73: { label: 'Neige modérée', icon: '🌨️', bg: 'cloudy' },
  75: { label: 'Neige forte', icon: '❄️', bg: 'cloudy' },
  77: { label: 'Grains de neige', icon: '❄️', bg: 'cloudy' },

  80: { label: 'Averses faibles', icon: '🌦️', bg: 'rain' },
  81: { label: 'Averses modérées', icon: '🌧️', bg: 'rain' },
  82: { label: 'Averses violentes', icon: '🌧️', bg: 'storm' },

  85: { label: 'Averses de neige faibles', icon: '🌨️', bg: 'cloudy' },
  86: { label: 'Averses de neige fortes', icon: '❄️', bg: 'cloudy' },

  95: { label: 'Orage', icon: '⛈️', bg: 'storm' },
  96: { label: 'Orage avec grêle', icon: '⛈️', bg: 'storm' },
  99: { label: 'Orage violent avec grêle', icon: '⛈️', bg: 'storm' },
};

export function getWeatherInfo(code) {
  if (code === undefined || code === null) return DEFAULT_INFO;
  const key = Number(code);
  return CODE_MAP[key] ?? DEFAULT_INFO;
}
