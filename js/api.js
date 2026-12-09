const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const WEATHER_CODES = {
  0: ['☀️', 'Ясно'],
  1: ['🌤️', 'Преимущественно ясно'],
  2: ['⛅', 'Переменная облачность'],
  3: ['☁️', 'Пасмурно'],
  45: ['🌫️', 'Туман'],
  48: ['🌫️', 'Изморозь'],
  51: ['🌦️', 'Лёгкая морось'],
  53: ['🌦️', 'Морось'],
  55: ['🌦️', 'Сильная морось'],
  61: ['🌧️', 'Небольшой дождь'],
  63: ['🌧️', 'Дождь'],
  65: ['🌧️', 'Сильный дождь'],
  71: ['🌨️', 'Небольшой снег'],
  73: ['🌨️', 'Снег'],
  75: ['❄️', 'Сильный снег'],
  80: ['🌦️', 'Ливень'],
  81: ['🌧️', 'Сильный ливень'],
  82: ['⛈️', 'Очень сильный ливень'],
  95: ['⛈️', 'Гроза'],
  96: ['⛈️', 'Гроза с градом'],
  99: ['⛈️', 'Гроза с сильным градом'],
};

function describeWeather(code) {
  return WEATHER_CODES[code] ?? ['❔', 'Нет данных'];
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }
  return response.json();
}

export async function getForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: 3,
  });

  const data = await fetchJson(`${FORECAST_URL}?${params}`);
  const d = data.daily;

  return d.time.map((date, i) => {
    const [icon, description] = describeWeather(d.weather_code[i]);
    return {
      date,
      icon,
      description,
      tempMax: Math.round(d.temperature_2m_max[i]),
      tempMin: Math.round(d.temperature_2m_min[i]),
      wind: Math.round(d.wind_speed_10m_max[i]),
    };
  });
}

export async function searchCities(query) {
  const text = query.trim();
  if (text.length < 2) return [];

  const params = new URLSearchParams({
    name: text,
    count: 5,
    language: 'ru',
    format: 'json',
  });

  const data = await fetchJson(`${GEOCODING_URL}?${params}`);
  return (data.results ?? []).map((c) => ({
    name: c.name,
    country: c.country ?? '',
    region: c.admin1 ?? '',
    latitude: c.latitude,
    longitude: c.longitude,
  }));
}