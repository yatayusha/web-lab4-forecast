const els = {
    tabs: document.getElementById('tabs'),
    addCityBtn: document.getElementById('add-city-btn'),
    form: document.getElementById('city-form'),
    input: document.getElementById('city-input'),
    suggestions: document.getElementById('city-suggestions'),
    error: document.getElementById('city-error'),
    loading: document.getElementById('state-loading'),
    errorState: document.getElementById('state-error'),
    forecast: document.getElementById('forecast'),
    refreshBtn: document.getElementById('refresh-btn'),
    retryBtn: document.getElementById('retry-btn'),
  };
  
  const DAY_LABELS = ['Сегодня', 'Завтра', 'Послезавтра'];
  
  let selectPlace = () => {};
  
  function formatTemp(value) {
    const n = Math.round(value);
    return `${n > 0 ? '+' : ''}${n}°`;
  }
  
  function card(day, index) {
    const article = document.createElement('article');
    article.className = index === 0 ? 'card card--today' : 'card';
  
    const title = document.createElement('h2');
    title.className = 'card__day';
    title.textContent = DAY_LABELS[index] ?? day.date;
  
    const icon = document.createElement('div');
    icon.className = 'card__icon';
    icon.textContent = day.icon;
  
    const temp = document.createElement('p');
    temp.className = 'card__temp';
    temp.textContent = formatTemp(day.tempMax);
  
    const desc = document.createElement('p');
    desc.className = 'card__desc';
    desc.textContent = day.description;
  
    const meta = document.createElement('p');
    meta.className = 'card__meta';
    meta.textContent = `Мин ${formatTemp(day.tempMin)} · Ветер ${day.wind} м/с`;
  
    article.append(title, icon, temp, desc, meta);
    return article;
  }
  
  export function bind(handlers) {
    selectPlace = handlers.onSelect;
    els.refreshBtn.addEventListener('click', handlers.onRefresh);
    els.retryBtn.addEventListener('click', handlers.onRetry);
    els.addCityBtn.addEventListener('click', handlers.onAddClick);
    els.form.addEventListener('submit', (event) => {
      event.preventDefault();
      handlers.onSubmit(els.input.value);
    });
    els.input.addEventListener('input', () => {
      handlers.onInput(els.input.value);
    });
    els.suggestions.addEventListener('mousedown', (event) => {
      const item = event.target.closest('.autocomplete__item');
      if (!item) return;
      event.preventDefault();
      handlers.onPick(Number(item.dataset.index));
    });
  }
  
  export function renderTabs(places, activeId) {
    els.tabs.querySelectorAll('.tab').forEach((node) => node.remove());
    places.forEach((place) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = place.id === activeId ? 'tab tab--active' : 'tab';
      button.textContent = place.label;
      button.addEventListener('click', () => selectPlace(place.id));
      els.tabs.insertBefore(button, els.addCityBtn);
    });
  }
  
  export function renderSuggestions(labels) {
    els.suggestions.replaceChildren();
    if (!labels.length) {
      els.suggestions.hidden = true;
      return;
    }
    labels.forEach((label, index) => {
      const item = document.createElement('li');
      item.className = 'autocomplete__item';
      item.dataset.index = String(index);
      item.textContent = label;
      els.suggestions.append(item);
    });
    els.suggestions.hidden = false;
  }
  
  export function showCityForm() {
    els.form.hidden = false;
    els.input.value = '';
    hideCityError();
    renderSuggestions([]);
    els.input.focus();
  }
  
  export function hideCityForm() {
    els.form.hidden = true;
    hideCityError();
    renderSuggestions([]);
  }
  
  export function setCityInput(value) {
    els.input.value = value;
  }
  
  export function showCityError(message) {
    els.error.textContent = message;
    els.error.hidden = false;
  }
  
  export function hideCityError() {
    els.error.hidden = true;
  }
  
  export function showLoading() {
    els.loading.hidden = false;
    els.errorState.hidden = true;
    els.forecast.hidden = true;
  }
  
  export function showError() {
    els.loading.hidden = true;
    els.errorState.hidden = false;
    els.forecast.hidden = true;
  }
  
  export function showForecast(days) {
    els.forecast.replaceChildren(...days.slice(0, 3).map(card));
    els.loading.hidden = true;
    els.errorState.hidden = true;
    els.forecast.hidden = false;
  }
  
  export function hideResult() {
    els.loading.hidden = true;
    els.errorState.hidden = true;
    els.forecast.hidden = true;
  }
  