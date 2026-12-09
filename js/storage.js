const STORAGE_KEY = 'weather-app-state';

function isPlace(place) {
  return Boolean(place)
    && typeof place.id === 'string'
    && typeof place.label === 'string'
    && Number.isFinite(place.latitude)
    && Number.isFinite(place.longitude);
}

export function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data || !Array.isArray(data.places) || data.places.length === 0) return null;
    if (!data.places.every(isPlace)) return null;
    return {
      places: data.places.map((place) => ({
        id: place.id,
        label: place.label,
        latitude: place.latitude,
        longitude: place.longitude,
      })),
      activeId: typeof data.activeId === 'string' ? data.activeId : data.places[0].id,
    };
  } catch {
    return null;
  }
}

export function saveState(places, activeId) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ places, activeId }));
}
