const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const message = document.querySelector("#message");
const weatherCard = document.querySelector("#weather-card");
const searchButton = weatherForm.querySelector("button");

const locationElement = document.querySelector("#location");
const descriptionElement = document.querySelector("#description");
const temperatureElement = document.querySelector("#temperature");
const feelsLikeElement = document.querySelector("#feels-like");
const windSpeedElement = document.querySelector("#wind-speed");
const humidityElement = document.querySelector("#humidity");
const weatherIconElement = document.querySelector("#weather-icon");

const weatherCodes = {
  0: { description: "clear sky", icon: "☀" },
  1: { description: "mainly clear", icon: "🌤" },
  2: { description: "partly cloudy", icon: "⛅" },
  3: { description: "overcast", icon: "☁" },
  45: { description: "fog", icon: "🌫" },
  48: { description: "depositing rime fog", icon: "🌫" },
  51: { description: "light drizzle", icon: "🌦" },
  53: { description: "moderate drizzle", icon: "🌦" },
  55: { description: "dense drizzle", icon: "🌧" },
  61: { description: "slight rain", icon: "🌧" },
  63: { description: "moderate rain", icon: "🌧" },
  65: { description: "heavy rain", icon: "🌧" },
  71: { description: "slight snow", icon: "🌨" },
  73: { description: "moderate snow", icon: "🌨" },
  75: { description: "heavy snow", icon: "❄" },
  80: { description: "slight rain showers", icon: "🌦" },
  81: { description: "moderate rain showers", icon: "🌧" },
  82: { description: "violent rain showers", icon: "⛈" },
  95: { description: "thunderstorm", icon: "⛈" },
  96: { description: "thunderstorm with hail", icon: "⛈" },
  99: { description: "thunderstorm with heavy hail", icon: "⛈" },
};

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    showMessage("Please enter a city name.", true);
    return;
  }

  setLoading(true);
  showMessage("Fetching weather data...");

  try {
    const location = await fetchLocation(city);
    const weather = await fetchWeather(location.latitude, location.longitude);

    displayWeather(location, weather);
    showMessage("Weather updated successfully.");
  } catch (error) {
    weatherCard.classList.add("hidden");
    showMessage(error.message, true);
  } finally {
    setLoading(false);
  }
});

async function fetchLocation(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city
  )}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not search for that city. Please try again.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Try another location.");
  }

  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    timezone: "auto",
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

  if (!response.ok) {
    throw new Error("Could not load weather data. Please try again later.");
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error("Weather data is unavailable for this location.");
  }

  return data.current;
}

function displayWeather(location, weather) {
  const codeDetails = weatherCodes[weather.weather_code] || {
    description: "weather data available",
    icon: "🌡",
  };
  const country = location.country ? `, ${location.country}` : "";

  locationElement.textContent = `${location.name}${country}`;
  descriptionElement.textContent = codeDetails.description;
  temperatureElement.textContent = Math.round(weather.temperature_2m);
  feelsLikeElement.textContent = `${Math.round(weather.apparent_temperature)}°C`;
  windSpeedElement.textContent = `${Math.round(weather.wind_speed_10m)} km/h`;
  humidityElement.textContent = `${weather.relative_humidity_2m}%`;
  weatherIconElement.textContent = codeDetails.icon;
  weatherCard.classList.remove("hidden");
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? "Loading..." : "Search";
}
