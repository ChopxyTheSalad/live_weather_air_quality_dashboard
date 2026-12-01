interface GeoResponse {
  results?: {
    name: string;
    country: string;
    latitude: number;
    longitude: number
  } [];
}

interface WeatherResponse {
  current: {
    temperature_2m: number;
    wind_speed_10m: number
  };
}

interface AirQualityResponse {
  current: {
    us_aqi: number;
    pm2_5: number
  };
}

const form = document.getElementById('search-form') as HTMLFormElement;
const cityInput = document.getElementById('city-input') as HTMLInputElement;
const statusMsg = document.getElementById('status-msg') as HTMLParagraphElement;
const dashboard = document.getElementById('dashboard') as HTMLElement;

form.addEventListener('submit', async (e: Event) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  statusMsg.textContent = 'Fetching live meteorological data...';
  dashboard.classList.add('d-none');

  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const geoData: GeoResponse = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusMsg.textContent = 'City not found. Try another search.';
      return;
    }

    const { name, country, latitude, longitude } = geoData.results[0];

    const [weatherRes, aqiRes] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5`)
    ]);

    const weatherData: WeatherResponse = await weatherRes.json();
    const aqiData: AirQualityResponse = await aqiRes.json();

    (document.getElementById('city-name') as HTMLElement).textContent = `${name}, ${country}`;
    (document.getElementById('temperature') as HTMLElement).textContent = `${weatherData.current.temperature_2m}℃`;
    (document.getElementById('wind-speed') as HTMLElement).textContent = `Wind: ${weatherData.current.wind_speed_10m} km/h`;
    (document.getElementById('aqi-value') as HTMLElement).textContent = `${aqiData.current.us_aqi} US AQI`;
    (document.getElementById('pm25') as HTMLElement).textContent = `PM2.5: ${aqiData.current.pm2_5} μg/m³`;

    statusMsg.textContent = '';
    dashboard.classList.remove('d-none');

  } catch (error) {
    statusMsg.textContent =
      error instanceof Error ? `Fetch failed: ${error.message}` : 'Network error while fetching data.';
    console.error('Detailed fetch error:', error);
  }
});