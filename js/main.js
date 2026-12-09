import { getForecast, searchCities } from './api.js';
import { loadState, saveState } from './storage.js';
import {
  bind,
  renderTabs,
  showCityForm,
  hideCityForm,
  setCityInput,
  renderSuggestions,
  showCityError,
  hideCityError,
  showLoading,
  showError,
  showForecast,
  hideResult,
} from './ui.js';

const state = {
  places: [],
  activeId: null,
};

let suggestions = [];
let pickedCity = null;
let searchTimer = 0;
let searchToken = 0;
let forecastToken = 0;
let submitting = false;

function currentPlace() {
  return state.places.find((place) => place.id === state.activeId) ?? null;
}

function persist() {
  saveState(state.places, state.activeId);
}

function formatCity(city) {
  const parts = [city.name];
  if (city.region && city.region !== city.name) parts.push(city.region);
  if (city.country) parts.push(city.country);
  return parts.join(', ');
}

function cityId(city) {
  return `${city.name}-${city.latitude.toFixed(2)}-${city.longitude.toFixed(2)}`;
}

async function loadForecast(place) {
  const token = ++forecastToken;
  showLoading();
  try {
    const days = await getForecast(place.latitude, place.longitude);
    if (token !== forecastToken) return;
    showForecast(days);
  } catch {
    if (token !== forecastToken) return;
    showError();
  }
}

function selectPlace(id) {
  if (id === state.activeId) return;
  state.activeId = id;
  persist();
  hideCityForm();
  renderTabs(state.places, state.activeId);
  const place = currentPlace();
  if (place) loadForecast(place);
}

function onGeoSuccess(position) {
  const place = {
    id: 'current',
    label: 'Текущее местоположение',
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
  state.places = [place];
  state.activeId = place.id;
  persist();
  renderTabs(state.places, state.activeId);
  hideCityForm();
  loadForecast(place);
}

function onGeoFail() {
  hideResult();
  showCityForm();
}

function requestLocation() {
  if (!navigator.geolocation) {
    onGeoFail();
    return;
  }
  showLoading();
  navigator.geolocation.getCurrentPosition(onGeoSuccess, onGeoFail, {
    enableHighAccuracy: false,
    timeout: 10000,
    maximumAge: 300000,
  });
}

function onRefresh() {
  const place = currentPlace();
  if (!place) {
    requestLocation();
    return;
  }
  loadForecast(place);
}

function onAddClick() {
  showCityForm();
}

function onInput(value) {
  pickedCity = null;
  hideCityError();
  window.clearTimeout(searchTimer);
  const text = value.trim();
  if (text.length < 2) {
    suggestions = [];
    renderSuggestions([]);
    return;
  }
  searchTimer = window.setTimeout(async () => {
    const token = ++searchToken;
    try {
      const cities = await searchCities(text);
      if (token !== searchToken) return;
      suggestions = cities;
      renderSuggestions(cities.map(formatCity));
    } catch {
      if (token !== searchToken) return;
      suggestions = [];
      renderSuggestions([]);
    }
  }, 300);
}

function onPick(index) {
  const city = suggestions[index];
  if (!city) return;
  pickedCity = city;
  setCityInput(formatCity(city));
  renderSuggestions([]);
  hideCityError();
}

function matchesQuery(city, query) {
  const text = query.trim().toLowerCase();
  return city.name.toLowerCase() === text || formatCity(city).toLowerCase() === text;
}

async function resolveCity(query) {
  const text = query.trim();
  if (!text) return { city: null, failed: false };
  if (pickedCity && matchesQuery(pickedCity, text)) return { city: pickedCity, failed: false };
  const fromList = suggestions.find((city) => matchesQuery(city, text));
  if (fromList) return { city: fromList, failed: false };
  try {
    const cities = await searchCities(text);
    return { city: cities.find((city) => matchesQuery(city, text)) ?? null, failed: false };
  } catch {
    return { city: null, failed: true };
  }
}

async function onSubmit(query) {
  if (submitting) return;
  submitting = true;
  renderSuggestions([]);
  try {
    const result = await resolveCity(query);
    if (result.failed) {
      showCityError('Не удалось проверить город');
      return;
    }
    if (!result.city) {
      showCityError('Такой город не найден');
      return;
    }
    const id = cityId(result.city);
    if (state.places.some((place) => place.id === id)) {
      showCityError('Этот город уже добавлен');
      return;
    }
    const place = {
      id,
      label: result.city.name,
      latitude: result.city.latitude,
      longitude: result.city.longitude,
    };
    state.places.push(place);
    state.activeId = place.id;
    persist();
    hideCityForm();
    renderTabs(state.places, state.activeId);
    loadForecast(place);
  } finally {
    submitting = false;
  }
}

function init() {
  bind({
    onRefresh,
    onRetry: onRefresh,
    onAddClick,
    onSubmit,
    onInput,
    onPick,
    onSelect: selectPlace,
  });

  const saved = loadState();
  if (saved) {
    state.places = saved.places;
    state.activeId = saved.places.some((place) => place.id === saved.activeId)
      ? saved.activeId
      : saved.places[0].id;
    renderTabs(state.places, state.activeId);
    hideCityForm();
    loadForecast(currentPlace());
    return;
  }

  renderTabs(state.places, state.activeId);
  requestLocation();
}

init();
