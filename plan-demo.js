(() => {
  'use strict';

  const modal = document.getElementById('plan-demo');
  const form = document.getElementById('plan-form');
  if (!modal || !form) return;

  const APP_STORE_URL = 'https://apps.apple.com/us/app/oneplan-travel/id6761648165';
  const apiMeta = document.querySelector('meta[name="oneplan-api-base"]');
  const API_BASE = (window.ONEPLAN_API_BASE || apiMeta?.content || '').replace(/\/$/, '');
  const PUBLIC_GENERATE_PATH = window.ONEPLAN_PUBLIC_PLAN_PATH || '/trip-generator/public-preview';
  const API_TIMEOUT_MS = 20000;
  const GENERATE_TIMEOUT_MS = 4 * 60 * 1000;

  const formView = document.getElementById('plan-form-view');
  const loadingView = document.getElementById('plan-loading-view');
  const resultView = document.getElementById('plan-result-view');
  const errorView = document.getElementById('plan-error-view');
  const errorMessage = document.getElementById('plan-error-message');
  const destinationInput = document.getElementById('plan-destination');
  const groupInput = document.getElementById('plan-group');
  const submitButton = form.querySelector('.plan-submit');
  const submitLabel = form.querySelector('.plan-submit-label');
  const submitLoading = form.querySelector('.plan-submit-loading');
  const resultTitle = document.getElementById('plan-result-title');
  const resultDescription = document.getElementById('plan-result-description');
  const dayLabel = document.getElementById('plan-day-label');
  const dayMeta = document.getElementById('plan-day-meta');
  const route = document.getElementById('plan-route');
  const loadingTitle = document.getElementById('plan-loading-title');
  const loadingCopy = document.getElementById('plan-loading-copy');
  const loadingSteps = [...document.querySelectorAll('[data-loading-step]')];
  const groups = [...form.querySelectorAll('[data-plan-group]')];
  const groupNames = { friends: 'shared plan', couple: 'for two', solo: 'just for you' };
  const loadingMessages = [
    ['Checking OnePlan.', destination => `Looking for a ready-made route with real places in ${destination}.`],
    ['Finding real places.', destination => `Matching places, addresses and photos in ${destination}.`],
    ['Putting the day together.', destination => `Ordering the stops so your day in ${destination} flows well.`],
    ['Loading the details.', () => 'Adding images, map links and useful notes to your route.']
  ];

  let lastFocused = null;
  let loadingTimer = null;
  let currentAbortController = null;
  let currentLoadingStep = 0;

  const normalizeKey = value => String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ');

  const language = document.documentElement.lang === 'vi' ? 'Tiếng Việt' : 'English';

  function getPlanFor(group) {
    return { friends: 'Friends', couple: 'Couple', solo: 'Solo' }[group] || 'Friends';
  }

  function getPeopleCount(group) {
    return { friends: 2, couple: 2, solo: 1 }[group] || 2;
  }

  function buildMapLink(stop) {
    if (stop.mapLink) return stop.mapLink;
    if (stop.latitude == null || stop.longitude == null) return '';
    const label = stop.placeName || stop.title || stop.name || '';
    return `https://maps.apple.com/?ll=${encodeURIComponent(`${stop.latitude},${stop.longitude}`)}&q=${encodeURIComponent(label)}`;
  }

  function validImageUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, API_BASE || window.location.href);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function normalizeStop(raw) {
    const stop = raw || {};
    const imageUrls = (Array.isArray(stop.imageUrls) ? stop.imageUrls : Array.isArray(stop.images) ? stop.images : [stop.imageUrl])
      .map(validImageUrl)
      .filter(Boolean)
      .slice(0, 3);
    return {
      time: stop.time || stop.startTime || '',
      title: stop.title || stop.name || stop.placeName || stop.location || 'OnePlan stop',
      description: stop.description || 'Open OnePlan for the full details of this stop.',
      tag: stop.tag || stop.category || '',
      placeName: stop.placeName || stop.location || '',
      address: stop.address || '',
      mapLink: buildMapLink(stop),
      imageUrls
    };
  }

  function requestJson(path, options = {}) {
    if (!API_BASE) return Promise.reject(new Error('Plan service is not configured.'));
    const controller = new AbortController();
    const upstreamSignal = options.signal || currentAbortController?.signal;
    const abortFromUpstream = () => controller.abort();
    if (upstreamSignal) {
      if (upstreamSignal.aborted) controller.abort();
      else upstreamSignal.addEventListener('abort', abortFromUpstream, { once: true });
    }
    const timeout = setTimeout(() => controller.abort(), options.timeout || API_TIMEOUT_MS);
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    let body = options.body;
    if (body && typeof body === 'object' && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    return fetch(`${API_BASE}${path}`, {
      method: options.method || 'GET',
      headers,
      body,
      signal: controller.signal,
      credentials: 'omit'
    }).then(async response => {
      if (!response.ok) {
        const error = new Error(`Plan service returned ${response.status}.`);
        error.status = response.status;
        throw error;
      }
      return response.json();
    }).finally(() => {
      clearTimeout(timeout);
      upstreamSignal?.removeEventListener('abort', abortFromUpstream);
    });
  }

  function setLoadingStep(step, destination) {
    currentLoadingStep = Math.max(currentLoadingStep, Math.min(step, loadingMessages.length - 1));
    const [title, copy] = loadingMessages[currentLoadingStep];
    loadingTitle.textContent = title;
    loadingCopy.textContent = copy(destination);
    loadingView.style.setProperty('--plan-progress', `${((currentLoadingStep + 1) / loadingMessages.length) * 100}%`);
    loadingSteps.forEach((item, index) => {
      item.classList.toggle('is-active', index === currentLoadingStep);
      item.classList.toggle('is-done', index < currentLoadingStep);
    });
  }

  function startLoading(destination) {
    clearInterval(loadingTimer);
    currentLoadingStep = 0;
    setLoadingStep(0, destination);
    loadingTimer = setInterval(() => {
      if (currentLoadingStep < loadingMessages.length - 1) setLoadingStep(currentLoadingStep + 1, destination);
    }, 2600);
    formView.hidden = true;
    resultView.hidden = true;
    errorView.hidden = true;
    loadingView.hidden = false;
  }

  function stopLoading() {
    clearInterval(loadingTimer);
    loadingTimer = null;
    loadingView.hidden = true;
  }

  function searchLocations(destination) {
    return requestJson(`/locations/search?search=${encodeURIComponent(destination)}&take=8`);
  }

  function feedScope(location) {
    if (location?.city?.id) return `cityId=${location.city.id}`;
    if (location?.state?.id) return `stateId=${location.state.id}`;
    if (location?.country?.id) return `countryId=${location.country.id}`;
    return '';
  }

  function normalizeExistingListing(listing, input) {
    const items = (listing.items || [])
      .filter(item => Number(item.dayNumber || 1) === 1)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .slice(0, 5)
      .map(normalizeStop);
    if (!items.length) return null;
    const destination = listing.cityName || listing.stateName || input.destination;
    return {
      source: 'existing',
      title: listing.name || `${destination}, one good day.`,
      description: `${destination} · A real OnePlan route with places, photos and map details.`,
      durationDays: listing.durationDays || 1,
      stops: items
    };
  }

  async function findExistingPlan(input) {
    const locations = await searchLocations(input.destination);
    if (!Array.isArray(locations) || !locations.length) return null;
    const seenScopes = new Set();
    for (const location of locations) {
      const scope = feedScope(location);
      if (!scope || seenScopes.has(scope)) continue;
      seenScopes.add(scope);
      const feed = await requestJson(`/marketplace/public/feed?${scope}&take=50&durationMinDays=1&durationMaxDays=14`);
      const candidates = [...(feed.items || []), ...(feed.featured || [])]
        .filter(item => item && Array.isArray(item.items) && item.items.length)
        .filter((item, index, all) => all.findIndex(other => other.id === item.id) === index);
      const locationName = normalizeKey(location.city?.name || location.state?.name || input.destination);
      const listing = candidates.find(item => normalizeKey(item.cityName || '') === locationName) || candidates[0];
      const plan = listing ? normalizeExistingListing(listing, input) : null;
      if (plan) return plan;
    }
    return null;
  }

  function normalizeGeneratedPlan(payload, input) {
    const source = payload?.plan || payload;
    const days = Array.isArray(source?.days) ? source.days : [];
    const firstDay = days.find(day => Number(day.day || 1) === 1) || days[0];
    const rawStops = firstDay?.plans || firstDay?.items || [];
    const stops = rawStops.map(normalizeStop).filter(stop => stop.title);
    if (!stops.length) throw new Error('The server returned an empty plan.');
    return {
      source: 'new',
      title: source.tripName || source.trip_name || `${input.destination}, one good day.`,
      description: source.tripDescription || source.trip_description || `A new OnePlan route for ${input.destination}, with real places and map details.`,
      durationDays: days.length || 1,
      stops
    };
  }

  function createNewPlan(input) {
    const body = {
      destination: input.destination,
      days: 1,
      numberOfPeople: getPeopleCount(input.group),
      budget: input.budget || 'Flexible',
      currency: 'VND',
      planFor: getPlanFor(input.group),
      vibe: input.notes || undefined,
      language
    };
    return requestJson(PUBLIC_GENERATE_PATH, {
      method: 'POST',
      body,
      timeout: GENERATE_TIMEOUT_MS
    }).then(payload => normalizeGeneratedPlan(payload, input));
  }

  async function requestPlan(input) {
    setLoadingStep(0, input.destination);
    const existing = await findExistingPlan(input);
    if (existing) {
      setLoadingStep(3, input.destination);
      return existing;
    }
    setLoadingStep(1, input.destination);
    const created = await createNewPlan(input);
    setLoadingStep(3, input.destination);
    return created;
  }

  function renderStops(stops) {
    route.replaceChildren();
    stops.forEach(stop => {
      const item = document.createElement('article');
      item.className = 'plan-stop';

      const timeEl = document.createElement('time');
      timeEl.className = 'plan-stop-time';
      timeEl.textContent = stop.time || '—';

      const dot = document.createElement('span');
      dot.className = 'plan-stop-dot';
      dot.setAttribute('aria-hidden', 'true');

      const copy = document.createElement('div');
      copy.className = 'plan-stop-main';
      const heading = document.createElement('strong');
      heading.textContent = stop.title;
      const detail = document.createElement('span');
      detail.textContent = stop.description;
      copy.append(heading, detail);

      if (stop.placeName || stop.address) {
        const place = document.createElement('span');
        place.className = 'plan-stop-place';
        place.textContent = [stop.placeName, stop.address].filter(Boolean).join(' · ');
        copy.append(place);
      }

      if (stop.mapLink) {
        const mapLink = document.createElement('a');
        mapLink.className = 'plan-stop-map';
        mapLink.href = stop.mapLink;
        mapLink.target = '_blank';
        mapLink.rel = 'noopener';
        mapLink.textContent = 'Open map ↗';
        copy.append(mapLink);
      }

      if (stop.tag) {
        const badge = document.createElement('span');
        badge.className = 'plan-stop-tag';
        badge.textContent = String(stop.tag).replace(/[_-]+/g, ' ').toLowerCase();
        copy.append(badge);
      }

      if (stop.imageUrls.length) {
        const gallery = document.createElement('div');
        gallery.className = 'plan-stop-gallery';
        stop.imageUrls.forEach((url, index) => {
          const image = document.createElement('img');
          image.src = url;
          image.alt = `${stop.title} photo ${index + 1}`;
          image.loading = 'lazy';
          image.addEventListener('error', () => {
            image.remove();
            if (!gallery.querySelector('img')) gallery.remove();
          }, { once: true });
          gallery.append(image);
        });
        copy.append(gallery);
      }

      item.append(timeEl, dot, copy);
      route.appendChild(item);
    });
  }

  function showForm() {
    if (currentAbortController) currentAbortController.abort();
    stopLoading();
    formView.hidden = false;
    resultView.hidden = true;
    errorView.hidden = true;
    submitButton.disabled = false;
    submitLabel.hidden = false;
    submitLoading.hidden = true;
    requestAnimationFrame(() => destinationInput.focus());
  }

  function showError(error) {
    stopLoading();
    formView.hidden = true;
    resultView.hidden = true;
    errorView.hidden = false;
    if (error?.status === 404 || error?.status === 401 || error?.status === 403) {
      errorMessage.textContent = 'This preview route is not available yet. Open OnePlan to build the complete trip with your people.';
    } else if (error?.name === 'AbortError') {
      errorMessage.textContent = 'The request took too long. Please try again in a moment.';
    } else {
      errorMessage.textContent = 'We could not load a real route right now. Please try again, or continue in the OnePlan app.';
    }
  }

  function showPlan(plan, input) {
    stopLoading();
    resultTitle.textContent = plan.title;
    resultDescription.textContent = plan.description;
    dayLabel.textContent = plan.source === 'existing' ? 'DAY 1 · ONEPLAN ROUTE' : 'DAY 1 · NEW ONEPLAN ROUTE';
    dayMeta.textContent = `${plan.stops.length} places · ${groupNames[input.group] || 'shared plan'}`;
    renderStops(plan.stops);
    formView.hidden = true;
    errorView.hidden = true;
    resultView.hidden = false;
    submitButton.disabled = false;
    submitLabel.hidden = false;
    submitLoading.hidden = true;
  }

  function openPlan(event) {
    if (event) event.preventDefault();
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('plan-open');
    modal.setAttribute('aria-hidden', 'false');
    showForm();
  }

  function closePlan() {
    if (currentAbortController) currentAbortController.abort();
    modal.hidden = true;
    document.body.classList.remove('plan-open');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.querySelectorAll('[data-plan-open]').forEach(link => link.addEventListener('click', openPlan));
  modal.querySelectorAll('[data-plan-close]').forEach(control => control.addEventListener('click', closePlan));
  document.querySelector('[data-plan-edit]').addEventListener('click', showForm);
  document.querySelector('[data-plan-retry]').addEventListener('click', () => form.requestSubmit(submitButton));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) closePlan();
  });

  groups.forEach(button => {
    button.addEventListener('click', () => {
      const group = button.dataset.planGroup;
      groupInput.value = group;
      groups.forEach(option => {
        const selected = option === button;
        option.classList.toggle('is-selected', selected);
        option.setAttribute('aria-pressed', String(selected));
      });
    });
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(form).entries());
    input.destination = input.destination.trim() || 'Singapore';
    input.budget = input.budget.trim();
    submitButton.disabled = true;
    submitLabel.hidden = true;
    submitLoading.hidden = false;
    startLoading(input.destination);
    currentAbortController = new AbortController();
    try {
      const plan = await requestPlan(input);
      showPlan(plan, input);
    } catch (error) {
      showError(error);
    } finally {
      currentAbortController = null;
    }
  });

  const fullPlanLink = modal.querySelector('.plan-result-actions .button.dark');
  if (fullPlanLink) fullPlanLink.href = APP_STORE_URL;
})();
