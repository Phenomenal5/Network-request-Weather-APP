// Select the form, input, message, card, and button from the HTML
const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const message = document.querySelector("#message");
const weatherCard = document.querySelector("#weather-card");
const searchButton = weatherForm.querySelector("button");

// Select the places where weather information will be displayed
const locationElement = document.querySelector("#location");
const descriptionElement = document.querySelector("#description");
const temperatureElement = document.querySelector("#temperature");
const feelsLikeElement = document.querySelector("#feels-like");
const windSpeedElement = document.querySelector("#wind-speed");
const humidityElement = document.querySelector("#humidity");
const weatherIconElement = document.querySelector("#weather-icon");

// Open-Meteo returns weather codes, so this object converts codes to readable text
const weatherCodes = {
  0: { description: "clear sky", icon: "Sun" },
  1: { description: "mainly clear", icon: "Sun" },
  2: { description: "partly cloudy", icon: "Cloud" },
  3: { description: "overcast", icon: "Cloud" },
  45: { description: "fog", icon: "Fog" },
  48: { description: "depositing rime fog", icon: "Fog" },
  51: { description: "light drizzle", icon: "Rain" },
  53: { description: "moderate drizzle", icon: "Rain" },
  55: { description: "dense drizzle", icon: "Rain" },
  61: { description: "slight rain", icon: "Rain" },
  63: { description: "moderate rain", icon: "Rain" },
  65: { description: "heavy rain", icon: "Rain" },
  71: { description: "slight snow", icon: "Snow" },
  73: { description: "moderate snow", icon: "Snow" },
  75: { description: "heavy snow", icon: "Snow" },
  80: { description: "slight rain showers", icon: "Rain" },
  81: { description: "moderate rain showers", icon: "Rain" },
  82: { description: "violent rain showers", icon: "Storm" },
  95: { description: "thunderstorm", icon: "Storm" },
  96: { description: "thunderstorm with hail", icon: "Storm" },
  99: { description: "thunderstorm with heavy hail", icon: "Storm" },
};

// Listen for the form submit event
weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  // Do not search if the input is empty
  if (!city) {
    showMessage("Please enter a city name.", true);
    return;
  }

  setLoading(true);
  showMessage("Fetching weather data...");

  try {
    // First, find the city latitude and longitude
    const location = await fetchLocation(city);

    // Then, use the latitude and longitude to get the weather
    const weather = await fetchWeather(location.latitude, location.longitude);

    // Finally, show the result on the page
    displayWeather(location, weather);
    showMessage("Weather updated successfully.");
  } catch (error) {
    weatherCard.classList.add("hidden");
    showMessage(error.message, true);
  } finally {
    setLoading(false);
  }
});

// This function gets location data for the city name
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

// This function gets weather data using latitude and longitude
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

// This function places the weather data inside the HTML elements
function displayWeather(location, weather) {
  const codeDetails = weatherCodes[weather.weather_code] || {
    description: "weather data available",
    icon: "Weather",
  };
  const country = location.country ? `, ${location.country}` : "";

  locationElement.textContent = `${location.name}${country}`;
  descriptionElement.textContent = codeDetails.description;
  temperatureElement.textContent = Math.round(weather.temperature_2m);
  feelsLikeElement.textContent = `${Math.round(weather.apparent_temperature)} C`;
  windSpeedElement.textContent = `${Math.round(weather.wind_speed_10m)} km/h`;
  humidityElement.textContent = `${weather.relative_humidity_2m}%`;
  weatherIconElement.textContent = codeDetails.icon;
  weatherCard.classList.remove("hidden");
}

// This function displays normal messages or error messages
function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

// This function changes the button while data is loading
function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? "Loading..." : "Search";
}
