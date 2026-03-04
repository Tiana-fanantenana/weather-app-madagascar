import { useState, useEffect, useCallback } from 'react';
import { getWeatherInfo } from '../utils/weatherCodes';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const useWeather = (city) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWeather = useCallback(async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        latitude: city.lat,
        longitude: city.lon,
        current: 'temperature_2m,weathercode,windspeed_10m,relative_humidity_2m,apparent_temperature,precipitation',
        hourly: 'temperature_2m,weathercode,precipitation_probability,windspeed_10m,relative_humidity_2m',
        daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max,sunrise,sunset',
        timezone: 'Indian/Antananarivo',
        forecast_days: 16,
      });

      const res = await fetch(`${BASE_URL}?${params}`);
      if (!res.ok) throw new Error('Erreur réseau');
      const data = await res.json();

      const hourlyByDay = {};
      data.hourly.time.forEach((time, i) => {
        const day = time.split('T')[0];
        if (!hourlyByDay[day]) hourlyByDay[day] = [];
        hourlyByDay[day].push({
          time,
          hour: time.split('T')[1].slice(0, 5),
          temp: data.hourly.temperature_2m[i],
          weatherCode: data.hourly.weathercode[i],
          precipProb: data.hourly.precipitation_probability[i],
          wind: data.hourly.windspeed_10m[i],
          humidity: data.hourly.relative_humidity_2m[i],
          info: getWeatherInfo(data.hourly.weathercode[i]),
        });
      });

      setWeather({
        city: city.name,
        region: city.region,
        current: {
          temp: data.current.temperature_2m,
          feelsLike: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
          wind: data.current.windspeed_10m,
          precipitation: data.current.precipitation,
          weatherCode: data.current.weathercode,
          info: getWeatherInfo(data.current.weathercode),
        },
        daily: data.daily.time.map((time, i) => ({
          time,
          maxTemp: data.daily.temperature_2m_max[i],
          minTemp: data.daily.temperature_2m_min[i],
          weatherCode: data.daily.weathercode[i],
          precipitation: data.daily.precipitation_sum[i],
          wind: data.daily.windspeed_10m_max[i],
          sunrise: data.daily.sunrise[i],
          sunset: data.daily.sunset[i],
          info: getWeatherInfo(data.daily.weathercode[i]),
          hourly: hourlyByDay[time] || [],
        })),
      });
    } catch (err) {
      setError('Impossible de charger la météo. Vérifie ta connexion.');
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => { fetchWeather(); }, [fetchWeather]);
  return { weather, loading, error, refetch: fetchWeather };
};

export const searchCity = async (query) => {
  if (!query || query.length < 2) return [];
  try {
    const res = await fetch(`${GEO_URL}?name=${encodeURIComponent(query)}&count=5&language=fr&country_code=MG`);
    const data = await res.json();
    return (data.results || []).map(r => ({
      name: r.name, region: r.admin1 || '',
      lat: r.latitude, lon: r.longitude,
    }));
  } catch { return []; }
};