# WeatherNow — Live Global Weather Application

A modern, responsive, real-time global weather dashboard built with **HTML5**, **Tailwind CSS**, **Custom CSS3**, and **Vanilla JavaScript (ES6+)**. The application connects directly to the **OpenWeatherMap API** to deliver live meteorological data, ambient atmospheric visualizations, 5-day forecasts, geolocation lookup, and dynamic day/night theme adaptation.

---

## 🌟 Key Features

- **Genuine Live Weather Data**: Real-time current conditions and forecasts for any city across the globe powered by OpenWeatherMap.
- **5-Day Meteorological Forecast**: 3-hour forecasts aggregated by local calendar dates to compute genuine daily maximum and minimum temperatures with condition descriptions and probability of precipitation.
- **Intelligent Geolocation ("Use My Location")**: Detects your coordinates via the browser Geolocation API and immediately queries local atmospheric readings.
- **Accurate City Local Time**: Dynamic live clock synchronized with each city's exact UTC timezone offset (`data.timezone`), displaying accurate local day, date, and solar sunrise/sunset times.
- **Celsius / Fahrenheit Seamless Toggle**: Instant temperature switching between `°C` and `°F` across current temperature, "feels like", and 5-day forecasts with zero refetching required ($F = (C \times 9/5) + 32$). Automatically converts wind speed (`km/h` vs `mph`) and visibility (`km` vs `mi`).
- **Dynamic Weather & Day/Night Themes**:
  - **Sunny / Clear Day**: Radiant warm amber and sky blue.
  - **Clear Night**: Cosmic midnight navy and deep violet with twinkling starfield.
  - **Cloudy (Day/Night)**: Cool slate grey and muted overcast blues.
  - **Rain / Drizzle**: Deep navy and precipitation storm blues.
  - **Thunderstorm**: Dark electric purple and storm navy.
  - **Snow**: Icy pale crystal blue and frosted slate.
  - **Atmosphere (Fog/Mist/Haze)**: Ambient misty slate.
- **Ambient Canvas Particle Simulation**: Lightweight HTML5 Canvas particle engine rendering realistic falling raindrops, drifting snowflakes, twinkling night stars, and radiant sun motes that adapt to live weather.
- **Recent Search History**: Persisted in `localStorage` (last 5 unique cities, latest first). Re-query any city in one click.
- **Robust Error Handling & Race Condition Prevention**: Graceful notifications for city not found, network timeouts, offline states, and request token tracking to prevent out-of-order responses.
- **Configurable API Key Manager**: Built-in modal dialog to review, enter, or update your OpenWeatherMap API key at runtime without touching code.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Semantic, accessible structure with ARIA roles and responsive viewport |
| **Tailwind CSS (CDN)** | Modern utility styling, flexbox/grid layouts, responsive typography |
| **Custom CSS3** | Glassmorphism (`backdrop-filter`), smooth gradients, keyframe animations |
| **Vanilla JavaScript (ES6+)** | Asynchronous operations (`async/await`), DOM manipulation, state management |
| **OpenWeatherMap API** | Live Current Weather & 5-Day / 3-Hour Forecast data endpoints |
| **HTML5 Canvas API** | Dynamic particle physics for rain, snow, stars, and atmospheric motes |
| **Browser Geolocation API**| GPS coordinate retrieval with permission handling |
| **LocalStorage API** | Persistent storage for search history, unit preference, and API key |

---

## 📂 Project Structure

```text
weather/
│
├── index.html       # Application HTML5 structure, semantic elements & modal dialogs
├── style.css        # Custom CSS3 styles, glassmorphism, weather themes & animations
├── script.js        # Vanilla JS modular engine, API integration & state management
└── README.md        # Comprehensive documentation, setup guide & testing checklist
```

---

## 🔑 OpenWeatherMap API Key Setup

The application communicates with the OpenWeatherMap API. Follow these quick steps to obtain and configure your free API key:

### Step 1: Obtain a Free API Key
1. Visit [https://openweathermap.org/](https://openweathermap.org/) and click **Sign Up** to create a free account.
2. Verify your email address.
3. Navigate to your account profile and select the **API Keys** tab: [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys).
4. Copy your default 32-character hexadecimal key (or generate a new one named `weathernow`).
5. *Note:* Brand-new OpenWeatherMap API keys generally take **10 to 30 minutes** to activate globally on OpenWeatherMap's servers.

### Step 2: Configure the API Key in the Application
You have two convenient methods:

#### Method A: Directly via the Web Interface (Recommended)
1. Open the application in your browser.
2. Click the **API Key** icon button in the header (or the key icon on mobile / footer link).
3. Paste your 32-character API key into the input field.
4. Click **Save & Apply Key**.
5. Your key is stored in your browser's `localStorage` and will persist across reloads.

#### Method B: In `script.js`
Open `script.js` and locate line 17:
```javascript
let API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
```
Replace the placeholder with your 32-character key:
```javascript
let API_KEY = "b1b15e88fa797225412429c1c50c122a1";
```

### 🔒 Security & Best Practices Notice
> **Important:** In client-side (frontend-only) applications, API keys embedded in JavaScript files or LocalStorage are visible in browser developer tools and network traffic.
> For production environments, it is strongly recommended to route requests through a secure **backend proxy** (e.g., Node.js / Express, Netlify Serverless Functions, Vercel Edge Functions, or Cloudflare Workers) where the API key is kept confidential in an environment variable (`OPENWEATHER_API_KEY`).

---

## 🚀 Running the Project Locally

No node build steps, bundlers, or package installations are required!

### Option 1: VS Code Live Server (Recommended)
1. Open Visual Studio Code.
2. Install the **Live Server** extension by *Ritwick Dey* from the Extensions Marketplace (`Ctrl+Shift+X` or `Cmd+Shift+X`).
3. Open the `weather/` folder in VS Code (`File > Open Folder...`).
4. Right-click on `index.html` and select **"Open with Live Server"** (or click the **"Go Live"** button on the bottom status bar).
5. The application will launch at `http://127.0.0.1:5500/index.html`.

### Option 2: Python HTTP Server
If Python is installed on your system:
```bash
# Navigate to the weather directory
cd weather

# Start a local server (Python 3)
python -m http.server 8000
```
Open `http://localhost:8000` in your browser.

### Option 3: Direct Browser Launch
Double-click `index.html` or drag-and-drop it into any modern web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari, Brave).

---

## 🌐 Deployment Instructions

### Deploy to GitHub Pages (Free)
1. Create a new GitHub repository named `weather-app`.
2. Initialize and push your code:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of WeatherNow live weather app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/weather-app.git
   git push -u origin main
   ```
3. In your GitHub repository, navigate to **Settings** > **Pages** (under Code and automation).
4. Under **Build and deployment > Source**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Your live site will be published at `https://<your-username>.github.io/weather-app/` within 1–2 minutes!

### Deploy to Netlify
1. Log in to [Netlify](https://www.netlify.com/).
2. Drag and drop the `weather/` folder into the Netlify "Sites" dashboard for instant deployment.
3. Or link your GitHub repository for continuous deployments on push.

---

## 🧪 Testing and Quality Assurance Checklist

Use this checklist to verify full functionality:

- [x] **City Search by Name**: Search for "London", "Tokyo", "New York", "Sydney", and "Cairo". Current weather and 5-day forecast display authentic live metrics.
- [x] **Keyboard Navigation**: Pressing `Enter` in the search input submits the search seamlessly.
- [x] **Invalid City Error**: Search for an invalid city (e.g., `xyzabc999`). Verify error message reads: *"City not found. Please check the spelling."*
- [x] **5-Day Forecast Grouping**: Genuine 3-hour forecasts are correctly grouped into 5 distinct calendar days with authentic calculated high and low temperatures.
- [x] **Unit Conversion ($F = (C \times 9/5) + 32$)**:
  - Toggling `°C` / `°F` updates current temperature, feels-like, and daily forecast ranges.
  - Wind speed updates between `km/h` and `mph`.
  - Visibility updates between `km` and `mi`.
- [x] **Browser Geolocation**: Clicking **"Use My Location"** requests browser permission, retrieves coordinates, and renders the user's local weather.
- [x] **Recent Searches Persistence**:
  - Last 5 searched cities appear as clickable chips.
  - Clicking a chip re-queries the weather for that city.
  - Searches persist after page reload (`localStorage`).
  - Duplicates are prevented.
- [x] **Dynamic Day/Night & Condition Themes**: Background gradients and particle engine dynamically adjust to weather condition and daytime/nighttime.
- [x] **Local Solar Time**: Sunrise and sunset accurately reflect the city's local solar time calculated using the timezone offset.
- [x] **Responsive Layouts**:
  - Mobile (360px): Stacked layout, touch-friendly tap targets, zero horizontal scrolling.
  - Tablet (768px): 2–3 column grids with balanced spacing.
  - Desktop (1200px+): Full 6-column metric highlights and 5-column forecast cards.
- [x] **No Mock Data**: Every value originates directly from OpenWeatherMap API responses.

---

## 📄 License & Attribution

- Meteorological data provided by [OpenWeatherMap](https://openweathermap.org/).
- Weather icons from [OpenWeatherMap Weather Conditions](https://openweathermap.org/weather-conditions).
- Distributed under the MIT License. Feel free to use and adapt this project for educational and portfolio purposes.
