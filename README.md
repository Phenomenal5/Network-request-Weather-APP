# Weather App

A simple weather application built with HTML, CSS, and JavaScript. The app lets users search for a city and displays live weather information using the free Open-Meteo API.

## Features

- Search weather by city name
- Fetch live weather data with `fetch()`
- Display temperature, weather condition, humidity, wind speed, and feels-like temperature
- Responsive design for desktop and mobile screens
- Error messages for invalid or missing cities
- No API key required

## Project Structure

```text
weather-app/
|-- index.html
|-- styles.css
|-- script.js
|-- README.md
```

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

## How to Run

1. Open the `weather-app` folder.
2. Open `index.html` in your web browser.
3. Type a city name in the search box.
4. Click the `Search` button to view the current weather.

## How It Works

The app first sends the city name to the Open-Meteo Geocoding API to get the city's latitude and longitude. Then it sends those coordinates to the Open-Meteo Forecast API to retrieve the current weather data.

The JavaScript updates the page dynamically with:

- Location name
- Temperature
- Weather description
- Feels-like temperature
- Wind speed
- Humidity

## Testing

Try searching for different cities, such as:

- Lagos
- London
- New York
- Paris
- Tokyo

If a city cannot be found, the app displays an error message.

## API Reference

- Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast API: `https://api.open-meteo.com/v1/forecast`
