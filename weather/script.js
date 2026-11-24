/**
 * ============================================================================
 * WEATHERNOW - LIVE GLOBAL WEATHER APPLICATION
 * Senior Frontend Engineering & Vanilla JavaScript Architecture
 * OpenWeatherMap API Integration, Geolocation, Dynamic Atmosphere & 5-Day Forecast
 * ============================================================================
 */

// ============================================================================
// CONFIGURATION & GLOBAL STATE
// ============================================================================

/**
 * OpenWeatherMap API Key
 * Free tier key from https://openweathermap.org/api
 * You can also change this directly in the application UI via the API Key settings modal.
 */
let API_KEY = "bd5e378503939ddaee76f12ad7a97608"; // Configurable default key

// Endpoints base URLs
const BASE_WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const BASE_FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
const ICON_BASE_URL = "https://openweathermap.org/img/wn/";

// Application State
const appState = {
  currentUnit: "C", // 'C' for Celsius, 'F' for Fahrenheit
  currentWeather: null, // Stores raw API data for current weather
  currentForecast: null, // Stores raw API data for 5-day forecast
  groupedForecast: [], // Stores aggregated 5-day forecast objects
  recentSearches: [], // Stores last 5 searched cities
  activeRequestId: 0, // Prevents race conditions during consecutive searches
  clockTimer: null, // Timer reference for local live clock
  weatherCondition: "Clear", // Active weather condition name
  isNight: false // Whether it's night at the displayed location
};

// LocalStorage Keys
const STORAGE_KEYS = {
  API_KEY: "weathernow_api_key",
  RECENT_SEARCHES: "weathernow_recent_searches",
  UNIT_PREF: "weathernow_temp_unit",
  LAST_CITY: "weathernow_last_city"
};

// ============================================================================
// DOM ELEMENTS CACHE
// ============================================================================
const DOM = {
  // Search & Navigation
  searchForm: document.getElementById("search-form"),
  cityInput: document.getElementById("city-input"),
  searchClearBtn: document.getElementById("search-clear-btn"),
  searchSubmitBtn: document.getElementById("search-submit-btn"),
  locationBtn: document.getElementById("location-btn"),
  mobileLocationBtn: document.getElementById("mobile-location-btn"),
  mobileLocationTextBtn: document.getElementById("mobile-location-text-btn"),

  // Temperature Toggles
  unitCBtn: document.getElementById("unit-c-btn"),
  unitFBtn: document.getElementById("unit-f-btn"),
  mobileUnitCBtn: document.getElementById("mobile-unit-c-btn"),
  mobileUnitFBtn: document.getElementById("mobile-unit-f-btn"),

  // Recent Searches
  recentSearchesSection: document.getElementById("recent-searches-section"),
  recentChipsList: document.getElementById("recent-chips-list"),
  clearRecentBtn: document.getElementById("clear-recent-btn"),

  // Feedback, Loading & Errors
  toastContainer: document.getElementById("toast-container"),
  loadingIndicator: document.getElementById("loading-indicator"),
  errorBanner: document.getElementById("error-banner"),
  errorBannerTitle: document.getElementById("error-banner-title"),
  errorBannerMessage: document.getElementById("error-banner-message"),
  errorBannerClose: document.getElementById("error-banner-close"),

  // Main Dashboard
  weatherDashboard: document.getElementById("weather-dashboard"),
  weatherCity: document.getElementById("weather-city"),
  weatherCountryBadge: document.getElementById("weather-country-badge"),
  weatherDatetime: document.getElementById("weather-datetime"),
  weatherTemp: document.getElementById("weather-temp"),
  weatherTempUnit: document.getElementById("weather-temp-unit"),
  weatherFeelsLike: document.getElementById("weather-feels-like"),
  weatherTempRange: document.getElementById("weather-temp-range"),
  weatherTempMax: document.getElementById("weather-temp-max"),
  weatherTempMin: document.getElementById("weather-temp-min"),
  weatherConditionMain: document.getElementById("weather-condition-main"),
  weatherDescription: document.getElementById("weather-description"),
  weatherIconImg: document.getElementById("weather-icon-img"),
  weatherConditionTag: document.getElementById("weather-condition-tag"),

  // Metrics
  metricHumidity: document.getElementById("metric-humidity"),
  metricHumidityBar: document.getElementById("metric-humidity-bar"),
  metricHumidityDesc: document.getElementById("metric-humidity-desc"),
  metricWindSpeed: document.getElementById("metric-wind-speed"),
  metricWindUnit: document.getElementById("metric-wind-unit"),
  metricWindArrow: document.getElementById("metric-wind-arrow"),
  metricWindDir: document.getElementById("metric-wind-dir"),
  metricWindGust: document.getElementById("metric-wind-gust"),
  metricPressure: document.getElementById("metric-pressure"),
  metricPressureBar: document.getElementById("metric-pressure-bar"),
  metricPressureDesc: document.getElementById("metric-pressure-desc"),
  metricVisibility: document.getElementById("metric-visibility"),
  metricVisibilityUnit: document.getElementById("metric-visibility-unit"),
  metricVisibilityBar: document.getElementById("metric-visibility-bar"),
  metricVisibilityDesc: document.getElementById("metric-visibility-desc"),
  metricSunrise: document.getElementById("metric-sunrise"),
  metricSunriseDesc: document.getElementById("metric-sunrise-desc"),
  metricSunset: document.getElementById("metric-sunset"),
  metricSunsetDesc: document.getElementById("metric-sunset-desc"),

  // Forecast
  forecastGrid: document.getElementById("forecast-grid"),

  // API Key Modal
  apiKeyModal: document.getElementById("api-key-modal"),
  apiKeyModalBtn: document.getElementById("api-key-modal-btn"),
  mobileKeyBtn: document.getElementById("mobile-key-btn"),
  footerKeyBtn: document.getElementById("footer-key-btn"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalCancelBtn: document.getElementById("modal-cancel-btn"),
  apiKeyInput: document.getElementById("api-key-input"),
  apiKeySaveBtn: document.getElementById("api-key-save-btn"),
  toggleKeyVisibilityBtn: document.getElementById("toggle-key-visibility-btn"),
  apiKeyStatus: document.getElementById("api-key-status"),

  // Canvas
  weatherCanvas: document.getElementById("weather-canvas")
};

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initializes the entire application upon DOM load.
 * Sets up stored preferences, event listeners, canvas particles, and triggers default search.
 */
function initializeApp() {
  console.log("WeatherNow: Initializing application...");

  // 1. Load saved API Key if configured
  const savedApiKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
  if (savedApiKey && savedApiKey.trim().length > 0) {
    API_KEY = savedApiKey.trim();
  }
  if (DOM.apiKeyInput) {
    DOM.apiKeyInput.value = API_KEY;
  }

  // 2. Load stored temperature unit preference
  const savedUnit = localStorage.getItem(STORAGE_KEYS.UNIT_PREF);
  if (savedUnit === "C" || savedUnit === "F") {
    appState.currentUnit = savedUnit;
    updateUnitToggleUI(savedUnit);
  }

  // 3. Load and display recent search history
  loadRecentSearches();

  // 4. Register all DOM event listeners
  setupEventListeners();

  // 5. Initialize background canvas weather simulation
  initWeatherCanvas();

  // 6. Fetch initial city: Check last viewed city, else default to 'Tokyo' or prompt
  const lastCity = localStorage.getItem(STORAGE_KEYS.LAST_CITY);
  const initialCity = lastCity || "Tokyo";

  searchCity(initialCity);
}

/**
 * Sets up all DOM interaction event listeners.
 */
function setupEventListeners() {
  // Search Form Submit
  if (DOM.searchForm) {
    DOM.searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = DOM.cityInput.value.trim();
      if (query) {
        searchCity(query);
      } else {
        showError("Please enter a valid city or location name.", "warning");
      }
    });
  }

  // Input Clear Button visibility
  if (DOM.cityInput && DOM.searchClearBtn) {
    DOM.cityInput.addEventListener("input", () => {
      if (DOM.cityInput.value.length > 0) {
        DOM.searchClearBtn.classList.remove("hidden");
      } else {
        DOM.searchClearBtn.classList.add("hidden");
      }
    });

    DOM.searchClearBtn.addEventListener("click", () => {
      DOM.cityInput.value = "";
      DOM.searchClearBtn.classList.add("hidden");
      DOM.cityInput.focus();
    });
  }

  // Geolocation Buttons
  const handleLocationClick = () => getUserLocation();
  if (DOM.locationBtn) DOM.locationBtn.addEventListener("click", handleLocationClick);
  if (DOM.mobileLocationBtn) DOM.mobileLocationBtn.addEventListener("click", handleLocationClick);
  if (DOM.mobileLocationTextBtn) DOM.mobileLocationTextBtn.addEventListener("click", handleLocationClick);

  // Unit Toggle Buttons
  if (DOM.unitCBtn) DOM.unitCBtn.addEventListener("click", () => toggleTemperatureUnit("C"));
  if (DOM.unitFBtn) DOM.unitFBtn.addEventListener("click", () => toggleTemperatureUnit("F"));
  if (DOM.mobileUnitCBtn) DOM.mobileUnitCBtn.addEventListener("click", () => toggleTemperatureUnit("C"));
  if (DOM.mobileUnitFBtn) DOM.mobileUnitFBtn.addEventListener("click", () => toggleTemperatureUnit("F"));

  // Clear Recent Searches
  if (DOM.clearRecentBtn) {
    DOM.clearRecentBtn.addEventListener("click", () => {
      appState.recentSearches = [];
      localStorage.removeItem(STORAGE_KEYS.RECENT_SEARCHES);
      displayRecentSearches();
      showToast("Recent search history cleared", "info");
    });
  }

  // Error Banner Close
  if (DOM.errorBannerClose) {
    DOM.errorBannerClose.addEventListener("click", () => {
      DOM.errorBanner.classList.add("hidden");
    });
  }

  // API Key Modal triggers
  const openModal = () => openApiKeyModal();
  const closeModal = () => closeApiKeyModal();

  if (DOM.apiKeyModalBtn) DOM.apiKeyModalBtn.addEventListener("click", openModal);
  if (DOM.mobileKeyBtn) DOM.mobileKeyBtn.addEventListener("click", openModal);
  if (DOM.footerKeyBtn) DOM.footerKeyBtn.addEventListener("click", openModal);
  if (DOM.modalCloseBtn) DOM.modalCloseBtn.addEventListener("click", closeModal);
  if (DOM.modalCancelBtn) DOM.modalCancelBtn.addEventListener("click", closeModal);

  // Close modal when clicking on backdrop
  if (DOM.apiKeyModal) {
    DOM.apiKeyModal.addEventListener("click", (e) => {
      if (e.target === DOM.apiKeyModal) {
        closeModal();
      }
    });
  }

  // Save API Key
  if (DOM.apiKeySaveBtn) {
    DOM.apiKeySaveBtn.addEventListener("click", saveApiKeyFromModal);
  }

  // Toggle API Key visibility
  if (DOM.toggleKeyVisibilityBtn && DOM.apiKeyInput) {
    DOM.toggleKeyVisibilityBtn.addEventListener("click", () => {
      const type = DOM.apiKeyInput.type === "password" ? "text" : "password";
      DOM.apiKeyInput.type = type;
    });
  }

  // Keyboard shortcut: Escape closes modal
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !DOM.apiKeyModal.classList.contains("hidden")) {
      closeApiKeyModal();
    }
  });
}

// ============================================================================
// SEARCH & CORE WEATHER RETRIEVAL
// ============================================================================

/**
 * Searches for a city by name, validates input, and fetches both current weather & forecast.
 * @param {string} cityName - Name of the city to search.
 */
async function searchCity(cityName) {
  if (!cityName || !cityName.trim()) {
    showError("Please enter a valid city name.", "warning");
    return;
  }

  const cleanQuery = cityName.trim();
  showLoading(true);
  hideErrorBanner();

  // Create request tracker to prevent race conditions
  const requestId = ++appState.activeRequestId;

  try {
    // Check if API key is configured
    if (!API_KEY || API_KEY.trim() === "YOUR_OPENWEATHERMAP_API_KEY") {
      showLoading(false);
      showError("Please configure your OpenWeatherMap API key to fetch live weather.", "warning");
      openApiKeyModal();
      return;
    }

    // Parallel fetch for current weather and 5-day forecast
    const [currentData, forecastData] = await Promise.all([
      fetchCurrentWeather(cleanQuery, false),
      fetchForecast(cleanQuery, false)
    ]);

    // Check if a newer request has overridden this one
    if (requestId !== appState.activeRequestId) {
      console.warn("Discarding stale request for:", cleanQuery);
      return;
    }

    // Save state
    appState.currentWeather = currentData;
    appState.currentForecast = forecastData;

    // Display data on UI
    displayCurrentWeather(currentData);
    displayForecast(forecastData);

    // Save search in history and cache last city
    saveRecentSearch(currentData.name);
    localStorage.setItem(STORAGE_KEYS.LAST_CITY, currentData.name);

    // Clear input field on mobile/desktop
    if (DOM.cityInput) {
      DOM.cityInput.value = "";
      if (DOM.searchClearBtn) DOM.searchClearBtn.classList.add("hidden");
    }

    showToast(`Weather updated for ${currentData.name}, ${currentData.sys.country}`, "success");
  } catch (err) {
    if (requestId === appState.activeRequestId) {
      console.error("Search failed:", err);
      handleApiError(err);
    }
  } finally {
    if (requestId === appState.activeRequestId) {
      showLoading(false);
    }
  }
}

/**
 * Fetches current weather data from OpenWeatherMap API.
 * @param {string|object} query - City name or { lat, lon }
 * @param {boolean} isCoords - True if query represents coordinates
 * @returns {Promise<object>} API JSON response
 */
async function fetchCurrentWeather(query, isCoords = false) {
  let url = `${BASE_WEATHER_URL}?appid=${encodeURIComponent(API_KEY)}&units=metric`;
  if (isCoords) {
    url += `&lat=${query.lat}&lon=${query.lon}`;
  } else {
    url += `&q=${encodeURIComponent(query)}`;
  }

  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || `HTTP Error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return await response.json();
}

/**
 * Fetches 5-day / 3-hour forecast data from OpenWeatherMap API.
 * @param {string|object} query - City name or { lat, lon }
 * @param {boolean} isCoords - True if query represents coordinates
 * @returns {Promise<object>} API JSON response
 */
async function fetchForecast(query, isCoords = false) {
  let url = `${BASE_FORECAST_URL}?appid=${encodeURIComponent(API_KEY)}&units=metric`;
  if (isCoords) {
    url += `&lat=${query.lat}&lon=${query.lon}`;
  } else {
    url += `&q=${encodeURIComponent(query)}`;
  }

  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || `HTTP Error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return await response.json();
}

/**
 * Fetches weather information using geographic coordinates.
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 */
async function fetchWeatherByCoordinates(lat, lon) {
  showLoading(true);
  hideErrorBanner();

  const requestId = ++appState.activeRequestId;

  try {
    if (!API_KEY || API_KEY.trim() === "YOUR_OPENWEATHERMAP_API_KEY") {
      showLoading(false);
      showError("Please configure your OpenWeatherMap API key first.", "warning");
      openApiKeyModal();
      return;
    }

    const [currentData, forecastData] = await Promise.all([
      fetchCurrentWeather({ lat, lon }, true),
      fetchForecast({ lat, lon }, true)
    ]);

    if (requestId !== appState.activeRequestId) return;

    appState.currentWeather = currentData;
    appState.currentForecast = forecastData;

    displayCurrentWeather(currentData);
    displayForecast(forecastData);

    saveRecentSearch(currentData.name);
    localStorage.setItem(STORAGE_KEYS.LAST_CITY, currentData.name);

    showToast(`Detected location: ${currentData.name}, ${currentData.sys.country}`, "success");
  } catch (err) {
    if (requestId === appState.activeRequestId) {
      console.error("Coordinate lookup failed:", err);
      handleApiError(err);
    }
  } finally {
    if (requestId === appState.activeRequestId) {
      showLoading(false);
    }
  }
}

/**
 * Requests the user's geographic location via the browser Geolocation API.
 */
function getUserLocation() {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.", "warning");
    return;
  }

  showToast("Locating your coordinates...", "info");
  showLoading(true);

  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000
  };

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchWeatherByCoordinates(lat, lon);
    },
    (err) => {
      showLoading(false);
      let errorMsg = "Unable to retrieve your location.";
      switch (err.code) {
        case err.PERMISSION_DENIED:
          errorMsg = "Location access was denied. Please allow location permissions in your browser or search by city.";
          break;
        case err.POSITION_UNAVAILABLE:
          errorMsg = "Location information is unavailable on your device.";
          break;
        case err.TIMEOUT:
          errorMsg = "Location detection timed out. Please try searching manually.";
          break;
      }
      showError(errorMsg, "error");
    },
    options
  );
}

// ============================================================================
// UI PRESENTATION - CURRENT WEATHER
// ============================================================================

/**
 * Populates the main weather dashboard with genuine current weather data.
 * @param {object} data - Current weather JSON from OpenWeatherMap
 */
function displayCurrentWeather(data) {
  if (!data || !data.main || !data.weather || !data.weather[0]) return;

  const weather = data.weather[0];
  const main = data.main;
  const wind = data.wind || {};
  const sys = data.sys || {};
  const timezoneOffset = data.timezone || 0; // In seconds from UTC

  // 1. City & Country
  if (DOM.weatherCity) DOM.weatherCity.textContent = data.name;
  if (DOM.weatherCountryBadge) DOM.weatherCountryBadge.textContent = sys.country || "";

  // 2. Local Date & Time (Live clock synchronized with timezone)
  startLocalClock(timezoneOffset);

  // 3. Temperatures
  renderTemperatures();

  // 4. Weather Condition Headline & Description
  if (DOM.weatherConditionMain) {
    DOM.weatherConditionMain.textContent = weather.main;
  }
  if (DOM.weatherDescription) {
    DOM.weatherDescription.textContent = weather.description;
  }
  if (DOM.weatherConditionTag) {
    DOM.weatherConditionTag.textContent = `${weather.main} (${weather.description})`;
  }

  // 5. Weather Icon from OpenWeatherMap (@4x for crisp display)
  const iconCode = weather.icon;
  if (DOM.weatherIconImg) {
    DOM.weatherIconImg.src = `${ICON_BASE_URL}${iconCode}@4x.png`;
    DOM.weatherIconImg.alt = weather.description;
  }

  // 6. Day / Night Status
  // OpenWeatherMap icons ending with 'n' indicate local nighttime
  const isNight = iconCode.endsWith("n");
  appState.isNight = isNight;
  appState.weatherCondition = weather.main;

  // 7. Dynamic Background & Particle Atmosphere
  updateWeatherBackground(weather.main, isNight);

  // 8. Metric Highlights Cards
  // Humidity
  if (DOM.metricHumidity) DOM.metricHumidity.textContent = `${main.humidity}%`;
  if (DOM.metricHumidityBar) DOM.metricHumidityBar.style.width = `${Math.min(main.humidity, 100)}%`;
  if (DOM.metricHumidityDesc) {
    // Approximate dew point calculation
    const dewPointC = Math.round(main.temp - ((100 - main.humidity) / 5));
    const dewPointDisplay = appState.currentUnit === "F" ? `${convertTemperature(dewPointC)}°F` : `${dewPointC}°C`;
    const humidityComfort = main.humidity > 70 ? "High humidity" : main.humidity < 30 ? "Dry air" : "Comfortable";
    DOM.metricHumidityDesc.textContent = `Dew point is ${dewPointDisplay} • ${humidityComfort}`;
  }

  // Wind Speed & Direction
  renderWindMetrics(wind);

  // Atmospheric Pressure
  if (DOM.metricPressure) DOM.metricPressure.textContent = `${main.pressure}`;
  if (DOM.metricPressureBar) {
    // Normal range ~ 950 - 1050 hPa
    const percent = Math.min(Math.max(((main.pressure - 950) / 100) * 100, 10), 100);
    DOM.metricPressureBar.style.width = `${percent}%`;
  }
  if (DOM.metricPressureDesc) {
    let pDesc = "Normal atmospheric pressure";
    if (main.pressure > 1020) pDesc = "High pressure • Calm conditions";
    else if (main.pressure < 1005) pDesc = "Low pressure • Stormy potential";
    DOM.metricPressureDesc.textContent = pDesc;
  }

  // Visibility
  renderVisibilityMetric(data.visibility);

  // Sunrise & Sunset (Local solar time calculation)
  if (sys.sunrise) {
    const sunriseStr = formatLocalSolarTime(sys.sunrise, timezoneOffset);
    if (DOM.metricSunrise) DOM.metricSunrise.textContent = sunriseStr;
  }
  if (sys.sunset) {
    const sunsetStr = formatLocalSolarTime(sys.sunset, timezoneOffset);
    if (DOM.metricSunset) DOM.metricSunset.textContent = sunsetStr;
  }
}

/**
 * Formats and updates wind speed according to active unit.
 * @param {object} wind - Wind object from API
 */
function renderWindMetrics(wind) {
  const speedMps = wind.speed || 0; // OpenWeatherMap returns m/s with units=metric
  const deg = wind.deg || 0;
  const gustMps = wind.gust;

  if (appState.currentUnit === "F") {
    // Convert m/s to mph (1 m/s = 2.23694 mph)
    const mph = (speedMps * 2.23694).toFixed(1);
    if (DOM.metricWindSpeed) DOM.metricWindSpeed.textContent = mph;
    if (DOM.metricWindUnit) DOM.metricWindUnit.textContent = "mph";
    if (DOM.metricWindGust) {
      DOM.metricWindGust.textContent = gustMps ? `Gusts up to ${(gustMps * 2.23694).toFixed(1)} mph` : "Gentle breeze";
    }
  } else {
    // Convert m/s to km/h (1 m/s = 3.6 km/h)
    const kmh = (speedMps * 3.6).toFixed(1);
    if (DOM.metricWindSpeed) DOM.metricWindSpeed.textContent = kmh;
    if (DOM.metricWindUnit) DOM.metricWindUnit.textContent = "km/h";
    if (DOM.metricWindGust) {
      DOM.metricWindGust.textContent = gustMps ? `Gusts up to ${(gustMps * 3.6).toFixed(1)} km/h` : "Gentle breeze";
    }
  }

  // Rotate compass needle
  if (DOM.metricWindArrow) {
    DOM.metricWindArrow.style.transform = `rotate(${deg}deg)`;
  }

  // Calculate compass cardinal direction
  const cardinal = getCardinalDirection(deg);
  if (DOM.metricWindDir) {
    DOM.metricWindDir.textContent = `${cardinal} • ${deg}°`;
  }
}

/**
 * Formats and updates visibility according to active unit.
 * @param {number} visibilityMeters - Visibility in meters
 */
function renderVisibilityMetric(visibilityMeters) {
  const meters = visibilityMeters !== undefined ? visibilityMeters : 10000;
  if (appState.currentUnit === "F") {
    // Convert meters to miles (1 meter = 0.000621371 miles)
    const miles = (meters * 0.000621371).toFixed(1);
    if (DOM.metricVisibility) DOM.metricVisibility.textContent = miles;
    if (DOM.metricVisibilityUnit) DOM.metricVisibilityUnit.textContent = "mi";
  } else {
    // Convert meters to km
    const km = (meters / 1000).toFixed(1);
    if (DOM.metricVisibility) DOM.metricVisibility.textContent = km;
    if (DOM.metricVisibilityUnit) DOM.metricVisibilityUnit.textContent = "km";
  }

  const percent = Math.min((meters / 10000) * 100, 100);
  if (DOM.metricVisibilityBar) DOM.metricVisibilityBar.style.width = `${percent}%`;

  if (DOM.metricVisibilityDesc) {
    let vDesc = "Clear view";
    if (meters < 2000) vDesc = "Poor visibility • Fog/Mist";
    else if (meters < 6000) vDesc = "Moderate visibility • Hazy";
    else vDesc = "Optimal clear visibility";
    DOM.metricVisibilityDesc.textContent = vDesc;
  }
}

/**
 * Updates all temperature elements on the dashboard using stored raw Celsius values.
 */
function renderTemperatures() {
  if (!appState.currentWeather || !appState.currentWeather.main) return;

  const main = appState.currentWeather.main;
  const temp = convertTemperature(main.temp);
  const feelsLike = convertTemperature(main.feels_like);
  const tempMax = convertTemperature(main.temp_max);
  const tempMin = convertTemperature(main.temp_min);
  const unitSymbol = `°${appState.currentUnit}`;

  if (DOM.weatherTemp) DOM.weatherTemp.textContent = temp;
  if (DOM.weatherTempUnit) DOM.weatherTempUnit.textContent = unitSymbol;
  if (DOM.weatherFeelsLike) DOM.weatherFeelsLike.textContent = `${feelsLike}${unitSymbol}`;
  if (DOM.weatherTempMax) DOM.weatherTempMax.textContent = `${tempMax}${unitSymbol}`;
  if (DOM.weatherTempMin) DOM.weatherTempMin.textContent = `${tempMin}${unitSymbol}`;
}

// ============================================================================
// UI PRESENTATION - 5-DAY WEATHER FORECAST
// ============================================================================

/**
 * Processes genuine 3-hour forecast entries into 5 distinct daily forecasts.
 * Calculates actual forecast highs and lows for each calendar day.
 * @param {object} data - 5-day / 3-hour forecast JSON from OpenWeatherMap
 */
function displayForecast(data) {
  if (!data || !data.list || !data.city) return;

  const list = data.list;
  const timezoneOffset = data.city.timezone || 0; // seconds

  // 1. Group forecast items by local calendar date (YYYY-MM-DD)
  const groupedDays = {};

  list.forEach((item) => {
    // Shift item timestamp by city timezone offset to determine local date
    const localDate = new Date((item.dt + timezoneOffset) * 1000);
    const dateKey = localDate.toISOString().split("T")[0];

    if (!groupedDays[dateKey]) {
      groupedDays[dateKey] = {
        dateKey,
        items: [],
        localDate
      };
    }
    groupedDays[dateKey].items.push(item);
  });

  // 2. Select up to 5 days
  const dateKeys = Object.keys(groupedDays);
  // If first day has only 1 passed entry, or to ensure 5 days, take the next 5 days
  const targetDays = dateKeys.slice(0, 5);

  appState.groupedForecast = targetDays.map((dateKey, index) => {
    const dayData = groupedDays[dateKey];
    const items = dayData.items;

    // Calculate genuine maximum and minimum temperatures across all entries of that day
    const temps = items.map((i) => i.main.temp);
    const minTemps = items.map((i) => i.main.temp_min);
    const maxTemps = items.map((i) => i.main.temp_max);

    const actualMinC = Math.min(...minTemps);
    const actualMaxC = Math.max(...maxTemps);

    // Pick representative item for condition and icon:
    // Prefer midday slot (around 12:00 - 15:00 local time), or middle item
    let repItem = items[Math.floor(items.length / 2)];
    const middayItem = items.find((i) => {
      const h = new Date((i.dt + timezoneOffset) * 1000).getUTCHours();
      return h >= 11 && h <= 15;
    });
    if (middayItem) {
      repItem = middayItem;
    }

    return {
      index,
      dateKey,
      localDate: dayData.localDate,
      minTempC: actualMinC,
      maxTempC: actualMaxC,
      weather: repItem.weather[0],
      pop: Math.round((repItem.pop || 0) * 100) // Probability of precipitation
    };
  });

  // 3. Render Forecast Cards into Grid
  renderForecastGrid();
}

/**
 * Injects the 5 forecast cards into DOM with responsive layout, glassmorphic styling,
 * temperature ranges, and weather icons.
 */
function renderForecastGrid() {
  if (!DOM.forecastGrid || !appState.groupedForecast.length) return;

  const unitSymbol = `°${appState.currentUnit}`;

  // Find global min and max among all 5 days for the relative temperature bar visual
  const allMins = appState.groupedForecast.map((d) => d.minTempC);
  const allMaxs = appState.groupedForecast.map((d) => d.maxTempC);
  const globalMin = Math.min(...allMins);
  const globalMax = Math.max(...allMaxs);
  const totalRange = Math.max(globalMax - globalMin, 1);

  DOM.forecastGrid.innerHTML = "";

  appState.groupedForecast.forEach((day, idx) => {
    const minDisplay = convertTemperature(day.minTempC);
    const maxDisplay = convertTemperature(day.maxTempC);

    // Calculate visual bar percentage
    const leftPercent = Math.max(0, ((day.minTempC - globalMin) / totalRange) * 100);
    const widthPercent = Math.min(100 - leftPercent, Math.max(15, ((day.maxTempC - day.minTempC) / totalRange) * 100));

    // Format Day of Week and Date
    const dayLabel = idx === 0 ? "Today" : idx === 1 ? "Tomorrow" : formatDayOfWeek(day.localDate);
    const dateLabel = formatDateShort(day.localDate);

    const card = document.createElement("div");
    card.className = "glass-card rounded-2xl p-4 flex flex-col justify-between items-center text-center group";
    card.setAttribute("role", "article");
    card.setAttribute("aria-label", `Forecast for ${dayLabel}: ${day.weather.description}, high ${maxDisplay}${unitSymbol}, low ${minDisplay}${unitSymbol}`);

    card.innerHTML = `
      <!-- Day & Date -->
      <div class="w-full pb-2 border-b border-white/10">
        <h4 class="font-bold text-sm sm:text-base text-white tracking-wide group-hover:text-sky-300 transition-colors">
          ${dayLabel}
        </h4>
        <span class="text-xs text-slate-300 font-medium">
          ${dateLabel}
        </span>
      </div>

      <!-- Icon & Condition -->
      <div class="my-2 flex flex-col items-center">
        <img 
          src="${ICON_BASE_URL}${day.weather.icon}@2x.png" 
          alt="${day.weather.description}" 
          class="w-16 h-16 object-contain group-hover:scale-110 transition-transform drop-shadow"
          loading="lazy"
        >
        <span class="text-xs font-semibold text-slate-200 capitalize truncate max-w-[130px]" title="${day.weather.description}">
          ${day.weather.description}
        </span>
        ${
          day.pop > 10 
            ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 mt-1">
                 <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15z"/></svg>
                 ${day.pop}% rain
               </span>` 
            : `<span class="text-[11px] text-slate-400 mt-1">Low precip</span>`
        }
      </div>

      <!-- Temperature Span & Mini Progress Bar -->
      <div class="w-full pt-2">
        <div class="flex items-center justify-between text-xs font-bold mb-1.5 px-1">
          <span class="text-sky-300">${minDisplay}${unitSymbol}</span>
          <span class="text-slate-400 text-[10px] font-normal">to</span>
          <span class="text-amber-300">${maxDisplay}${unitSymbol}</span>
        </div>
        <div class="temp-bar-container">
          <div class="temp-bar-fill" style="left: ${leftPercent}%; width: ${widthPercent}%;"></div>
        </div>
      </div>
    `;

    DOM.forecastGrid.appendChild(card);
  });
}

// ============================================================================
// DYNAMIC THEMES & BACKGROUND ATMOSPHERE
// ============================================================================

/**
 * Dynamically switches background gradients and visual atmosphere according to
 * genuine weather conditions and local day/night status.
 * @param {string} weatherCondition - Main condition (Clear, Clouds, Rain, Snow, Thunderstorm, etc.)
 * @param {boolean} isNight - True if currently night at target location
 */
function updateWeatherBackground(weatherCondition, isNight) {
  const body = document.body;
  const condition = (weatherCondition || "Clear").toLowerCase();

  // Remove all previous theme classes
  body.classList.remove(
    "theme-clear-day",
    "theme-clear-night",
    "theme-clouds-day",
    "theme-clouds-night",
    "theme-rain",
    "theme-drizzle",
    "theme-thunderstorm",
    "theme-snow",
    "theme-atmosphere"
  );

  let activeTheme = "theme-clear-day";

  if (condition.includes("thunder") || condition.includes("storm")) {
    activeTheme = "theme-thunderstorm";
  } else if (condition.includes("snow") || condition.includes("sleet") || condition.includes("ice")) {
    activeTheme = "theme-snow";
  } else if (condition.includes("rain")) {
    activeTheme = "theme-rain";
  } else if (condition.includes("drizzle")) {
    activeTheme = "theme-drizzle";
  } else if (
    condition.includes("mist") ||
    condition.includes("fog") ||
    condition.includes("haze") ||
    condition.includes("smoke") ||
    condition.includes("dust") ||
    condition.includes("sand") ||
    condition.includes("ash")
  ) {
    activeTheme = "theme-atmosphere";
  } else if (condition.includes("cloud")) {
    activeTheme = isNight ? "theme-clouds-night" : "theme-clouds-day";
  } else {
    // Clear
    activeTheme = isNight ? "theme-clear-night" : "theme-clear-day";
  }

  body.classList.add(activeTheme);

  // Update canvas ambient particle simulation
  if (window.weatherSimulation) {
    window.weatherSimulation.setMode(activeTheme);
  }
}

// ============================================================================
// TEMPERATURE CONVERSION & TOGGLE
// ============================================================================

/**
 * Converts a Celsius temperature value according to current active unit.
 * Formula: F = (C * 9/5) + 32
 * @param {number} celsiusVal - Raw Celsius temperature from API
 * @returns {number} Rounded temperature in active unit
 */
function convertTemperature(celsiusVal) {
  if (celsiusVal === undefined || celsiusVal === null || isNaN(celsiusVal)) {
    return 0;
  }
  if (appState.currentUnit === "F") {
    return Math.round((celsiusVal * 9) / 5 + 32);
  }
  return Math.round(celsiusVal);
}

/**
 * Toggles temperature unit between Celsius and Fahrenheit.
 * Dynamically re-renders all current and forecast temperatures without refetching.
 * @param {string} unit - 'C' or 'F'
 */
function toggleTemperatureUnit(unit) {
  if (unit !== "C" && unit !== "F") return;
  if (appState.currentUnit === unit) return;

  appState.currentUnit = unit;
  localStorage.setItem(STORAGE_KEYS.UNIT_PREF, unit);

  // Update button active styling
  updateUnitToggleUI(unit);

  // Re-render temperatures on dashboard
  renderTemperatures();

  // Re-render wind and visibility units
  if (appState.currentWeather) {
    renderWindMetrics(appState.currentWeather.wind || {});
    renderVisibilityMetric(appState.currentWeather.visibility);
  }

  // Re-render 5-day forecast with new unit
  renderForecastGrid();

  showToast(`Temperature unit switched to °${unit}`, "info");
}

/**
 * Updates UI toggle buttons style.
 * @param {string} unit - 'C' or 'F'
 */
function updateUnitToggleUI(unit) {
  const isC = unit === "C";

  // Desktop Toggles
  if (DOM.unitCBtn && DOM.unitFBtn) {
    DOM.unitCBtn.setAttribute("aria-checked", isC ? "true" : "false");
    DOM.unitFBtn.setAttribute("aria-checked", isC ? "false" : "true");

    if (isC) {
      DOM.unitCBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white/20 text-white shadow-sm";
      DOM.unitFBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-300 hover:text-white";
    } else {
      DOM.unitCBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all text-slate-300 hover:text-white";
      DOM.unitFBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-white/20 text-white shadow-sm";
    }
  }

  // Mobile Toggles
  if (DOM.mobileUnitCBtn && DOM.mobileUnitFBtn) {
    if (isC) {
      DOM.mobileUnitCBtn.className = "px-2.5 py-1 rounded-lg font-bold bg-white/20 text-white";
      DOM.mobileUnitFBtn.className = "px-2.5 py-1 rounded-lg font-bold text-slate-300 hover:text-white";
    } else {
      DOM.mobileUnitCBtn.className = "px-2.5 py-1 rounded-lg font-bold text-slate-300 hover:text-white";
      DOM.mobileUnitFBtn.className = "px-2.5 py-1 rounded-lg font-bold bg-white/20 text-white";
    }
  }
}

// ============================================================================
// RECENT SEARCHES MANAGEMENT (LOCALSTORAGE)
// ============================================================================

/**
 * Saves a city to the recent searches list in LocalStorage (max 5 items, latest first, no duplicates).
 * @param {string} city - City name
 */
function saveRecentSearch(city) {
  if (!city || !city.trim()) return;

  const cityName = city.trim();
  // Filter out existing duplicates (case-insensitive)
  let searches = appState.recentSearches.filter(
    (item) => item.toLowerCase() !== cityName.toLowerCase()
  );

  // Prepend new search
  searches.unshift(cityName);

  // Keep only the last 5
  if (searches.length > 5) {
    searches = searches.slice(0, 5);
  }

  appState.recentSearches = searches;
  localStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(searches));

  displayRecentSearches();
}

/**
 * Loads recent searches from LocalStorage.
 */
function loadRecentSearches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        appState.recentSearches = parsed;
      }
    }
  } catch (e) {
    console.error("Failed to load recent searches:", e);
    appState.recentSearches = [];
  }
  displayRecentSearches();
}

/**
 * Displays recent search chips in the header sub-bar.
 */
function displayRecentSearches() {
  if (!DOM.recentChipsList) return;

  DOM.recentChipsList.innerHTML = "";

  if (appState.recentSearches.length === 0) {
    if (DOM.recentSearchesSection) DOM.recentSearchesSection.classList.add("hidden");
    if (DOM.clearRecentBtn) DOM.clearRecentBtn.classList.add("hidden");
    return;
  }

  if (DOM.recentSearchesSection) DOM.recentSearchesSection.classList.remove("hidden");
  if (DOM.clearRecentBtn) DOM.clearRecentBtn.classList.remove("hidden");

  appState.recentSearches.forEach((city) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "glass-chip px-3 py-1 rounded-xl text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-all";
    chip.innerHTML = `
      <svg class="w-3 h-3 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
      </svg>
      <span>${city}</span>
    `;

    chip.addEventListener("click", () => {
      searchCity(city);
    });

    DOM.recentChipsList.appendChild(chip);
  });
}

// ============================================================================
// LOADING & ERROR HANDLING
// ============================================================================

/**
 * Controls the loading indicator and disables/enables action buttons to prevent race conditions.
 * @param {boolean} isLoading - True when request is in progress
 */
function showLoading(isLoading) {
  if (DOM.loadingIndicator) {
    if (isLoading) {
      DOM.loadingIndicator.classList.remove("hidden");
    } else {
      DOM.loadingIndicator.classList.add("hidden");
    }
  }

  if (DOM.searchSubmitBtn) {
    DOM.searchSubmitBtn.disabled = isLoading;
    DOM.searchSubmitBtn.classList.toggle("opacity-60", isLoading);
  }
  if (DOM.locationBtn) {
    DOM.locationBtn.disabled = isLoading;
    DOM.locationBtn.classList.toggle("opacity-60", isLoading);
  }
}

/**
 * Shows an error toast notification and updates the top error banner.
 * @param {string} message - Error description
 * @param {string} type - 'error', 'warning', 'info', or 'success'
 */
function showError(message, type = "error") {
  showToast(message, type);

  // Update inline error banner
  if (DOM.errorBanner && DOM.errorBannerMessage && DOM.errorBannerTitle) {
    DOM.errorBannerTitle.textContent = type === "warning" ? "Notice" : "Weather Error";
    DOM.errorBannerMessage.textContent = message;
    DOM.errorBanner.classList.remove("hidden");
  }
}

/**
 * Hides the inline error banner.
 */
function hideErrorBanner() {
  if (DOM.errorBanner) {
    DOM.errorBanner.classList.add("hidden");
  }
}

/**
 * Handles API responses and status codes with clean, friendly messages.
 * @param {Error} error - Error object from fetch
 */
function handleApiError(error) {
  const status = error.status;

  if (status === 404) {
    showError("City not found. Please check the spelling.", "error");
  } else if (status === 401) {
    showError("Invalid or inactive API key. Please check your OpenWeatherMap API key.", "error");
    openApiKeyModal();
  } else if (status === 429) {
    showError("OpenWeatherMap API rate limit exceeded. Please try again in a few moments.", "warning");
  } else if (!navigator.onLine) {
    showError("No internet connection detected. Please check your network.", "error");
  } else {
    showError(error.message || "Unable to fetch live weather data. Please try again.", "error");
  }
}

/**
 * Displays a non-intrusive floating toast notification.
 * @param {string} message - Toast text
 * @param {string} type - 'success', 'error', 'warning', 'info'
 * @param {number} duration - Auto-dismiss timeout in ms
 */
function showToast(message, type = "info", duration = 4000) {
  if (!DOM.toastContainer) return;

  const toast = document.createElement("div");
  const typeClass = `toast-${type}`;
  toast.className = `toast ${typeClass}`;
  toast.setAttribute("role", "alert");

  let iconSvg = "";
  if (type === "success") {
    iconSvg = `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
  } else if (type === "error") {
    iconSvg = `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>`;
  } else if (type === "warning") {
    iconSvg = `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
  } else {
    iconSvg = `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-1 text-xs sm:text-sm font-medium leading-snug">
      ${message}
    </div>
    <button type="button" class="text-white/70 hover:text-white p-0.5 rounded transition-colors" aria-label="Close notification">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;

  const closeBtn = toast.querySelector("button");
  const dismiss = () => {
    toast.classList.add("toast-exit");
    setTimeout(() => toast.remove(), 300);
  };

  closeBtn.addEventListener("click", dismiss);
  setTimeout(dismiss, duration);

  DOM.toastContainer.appendChild(toast);
}

// ============================================================================
// API KEY MODAL LOGIC
// ============================================================================

function openApiKeyModal() {
  if (!DOM.apiKeyModal) return;
  DOM.apiKeyModal.classList.remove("hidden");
  if (DOM.apiKeyInput) {
    DOM.apiKeyInput.value = API_KEY;
    DOM.apiKeyInput.focus();
  }
  if (DOM.apiKeyStatus) {
    DOM.apiKeyStatus.textContent = "";
  }
}

function closeApiKeyModal() {
  if (!DOM.apiKeyModal) return;
  DOM.apiKeyModal.classList.add("hidden");
}

function saveApiKeyFromModal() {
  if (!DOM.apiKeyInput) return;
  const newKey = DOM.apiKeyInput.value.trim();

  if (!newKey) {
    if (DOM.apiKeyStatus) {
      DOM.apiKeyStatus.textContent = "Please enter a valid API key.";
      DOM.apiKeyStatus.className = "text-xs text-rose-400 mt-1";
    }
    return;
  }

  API_KEY = newKey;
  localStorage.setItem(STORAGE_KEYS.API_KEY, newKey);

  showToast("API Key saved successfully!", "success");
  closeApiKeyModal();

  // Retry previous search with new key
  if (appState.currentWeather && appState.currentWeather.name) {
    searchCity(appState.currentWeather.name);
  }
}

// ============================================================================
// DATE, TIME & MATHEMATICAL HELPERS
// ============================================================================

/**
 * Starts a live ticking clock synchronized with the city's local timezone offset.
 * @param {number} timezoneOffsetSec - Timezone shift in seconds from UTC
 */
function startLocalClock(timezoneOffsetSec) {
  if (appState.clockTimer) {
    clearInterval(appState.clockTimer);
  }

  const updateClock = () => {
    // Current UTC timestamp in milliseconds
    const nowUtcMs = Date.now() + new Date().getTimezoneOffset() * 60000;
    // City local timestamp
    const cityDate = new Date(nowUtcMs + timezoneOffsetSec * 1000);

    const formatted = formatDateTime(cityDate);
    if (DOM.weatherDatetime) {
      DOM.weatherDatetime.textContent = formatted;
    }
  };

  updateClock();
  appState.clockTimer = setInterval(updateClock, 1000);
}

/**
 * Formats a Date object into "Wednesday, Nov 18, 2026 • 8:45 PM".
 * @param {Date} date
 * @returns {string}
 */
function formatDateTime(date) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const dayName = days[date.getUTCDay()];
  const monthName = months[date.getUTCMonth()];
  const dayNum = date.getUTCDate();
  const year = date.getUTCFullYear();

  let hours = date.getUTCHours();
  const minutes = date.getUTCMinutes().toString().padStart(2, "0");
  const seconds = date.getUTCSeconds().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12

  return `${dayName}, ${monthName} ${dayNum}, ${year} • ${hours}:${minutes}:${seconds} ${ampm}`;
}

/**
 * Formats solar sunrise/sunset times into "06:45 AM" using city timezone offset.
 * @param {number} unixTimestampSec - UTC unix timestamp
 * @param {number} timezoneOffsetSec - Shift in seconds from UTC
 * @returns {string} Formatted solar time
 */
function formatLocalSolarTime(unixTimestampSec, timezoneOffsetSec) {
  const localDate = new Date((unixTimestampSec + timezoneOffsetSec) * 1000);
  let hours = localDate.getUTCHours();
  const minutes = localDate.getUTCMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
}

/**
 * Formats day of week (e.g., "Wednesday").
 * @param {Date} date
 * @returns {string}
 */
function formatDayOfWeek(date) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[date.getUTCDay()];
}

/**
 * Formats date into short format (e.g. "Nov 19").
 * @param {Date} date
 * @returns {string}
 */
function formatDateShort(date) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/**
 * Converts wind direction degrees to 16-point cardinal compass text.
 * @param {number} deg - Degrees 0-360
 * @returns {string} Direction (N, NE, E, SE, etc.)
 */
function getCardinalDirection(deg) {
  const cardinals = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const val = Math.floor(deg / 22.5 + 0.5);
  return cardinals[val % 16];
}

// ============================================================================
// ATMOSPHERIC CANVAS PARTICLE SIMULATION
// ============================================================================

/**
 * Initializes and manages dynamic ambient particle effects on HTML5 Canvas:
 * Raindrops with angled trajectory, snowflakes with floating drift,
 * twinkling night stars, glowing day sunbeams, and drifting clouds.
 */
function initWeatherCanvas() {
  const canvas = DOM.weatherCanvas;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  let mode = "theme-clear-day";
  let particles = [];
  const PARTICLE_COUNT = 70;

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 1;
      this.speedY = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.7 + 0.2;
      this.twinkleSpeed = Math.random() * 0.03 + 0.01;
    }

    update() {
      if (mode.includes("rain") || mode.includes("thunderstorm") || mode.includes("drizzle")) {
        // Rain particle
        this.y += this.speedY * 5;
        this.x += this.speedX * 2 - 1.2;
        if (this.y > height) {
          this.y = -10;
          this.x = Math.random() * width;
        }
      } else if (mode.includes("snow")) {
        // Snow particle
        this.y += this.speedY * 0.8;
        this.x += Math.sin(this.y * 0.02) * 1.2;
        if (this.y > height) {
          this.y = -10;
          this.x = Math.random() * width;
        }
      } else if (mode.includes("night")) {
        // Twinkling star particle
        this.opacity += this.twinkleSpeed;
        if (this.opacity > 0.9 || this.opacity < 0.2) {
          this.twinkleSpeed = -this.twinkleSpeed;
        }
      } else {
        // Clear Day / Clouds: Ambient floating mote
        this.y -= this.speedY * 0.3;
        this.x += this.speedX * 0.4;
        if (this.y < -10) {
          this.y = height + 10;
          this.x = Math.random() * width;
        }
      }
    }

    draw() {
      ctx.save();
      if (mode.includes("rain") || mode.includes("drizzle")) {
        ctx.strokeStyle = `rgba(186, 230, 253, ${this.opacity * 0.6})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - 2, this.y + 12);
        ctx.stroke();
      } else if (mode.includes("thunderstorm")) {
        ctx.strokeStyle = `rgba(224, 231, 255, ${this.opacity * 0.8})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - 4, this.y + 16);
        ctx.stroke();
      } else if (mode.includes("snow")) {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity * 0.8})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (mode.includes("night")) {
        ctx.fillStyle = `rgba(224, 231, 255, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Warm day dust mote / sunbeam
        ctx.fillStyle = `rgba(254, 240, 138, ${this.opacity * 0.35})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  let animationFrameId;

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  animate();

  // Handle visibility changes to save battery & CPU
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(animationFrameId);
    } else {
      animate();
    }
  });

  window.weatherSimulation = {
    setMode: (newMode) => {
      mode = newMode;
      particles.forEach((p) => p.reset());
    }
  };
}

// ============================================================================
// BOOTSTRAP APPLICATION
// ============================================================================
document.addEventListener("DOMContentLoaded", initializeApp);
