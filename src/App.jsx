import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchWeather = async () => {
    if (city.trim() === "") {
      setError("Please enter a city name");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // Step 1: City name se latitude aur longitude lena
      const cityResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      const cityData = await cityResponse.json();

      if (!cityData.results || cityData.results.length === 0) {
        setError("City not found");
        return;
      }

      const location = cityData.results[0];

      // Step 2: Latitude aur longitude se weather lena
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
      );

      const weatherData = await weatherResponse.json();

      setWeather({
        cityName: location.name,
        state: location.admin1,
        country: location.country,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: weatherData.current.wind_speed_10m,
        weatherCode: weatherData.current.weather_code,
      });
    } catch {
      setError("Weather fetch nahi ho paya. Internet check karo.");
    } finally {
      setLoading(false);
    }
  };

  const getWeatherCondition = (code) => {
    if (code === 0) return "Clear Sky";
    if (code === 1 || code === 2 || code === 3) return "Cloudy";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95) return "Thunderstorm";

    return "Weather information";
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      searchWeather();
    }
  };

  return (
    <div className="weather-container">
      <div className="weather-card">
        <h1>Weather App</h1>

        <div className="search-box">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button onClick={searchWeather}>Search</button>
        </div>

        {loading && <p className="message">Loading weather...</p>}

        {error && <p className="error-message">{error}</p>}

        {weather && (
          <div className="weather-info">
            <h2>{weather.cityName}</h2>

            <p>
              {weather.state ? `${weather.state}, ` : ""}
              {weather.country}
            </p>

            <h3>{weather.temperature}°C</h3>

            <p>{getWeatherCondition(weather.weatherCode)}</p>

            <p>Humidity: {weather.humidity}%</p>

            <p>Wind Speed: {weather.windSpeed} km/h</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
