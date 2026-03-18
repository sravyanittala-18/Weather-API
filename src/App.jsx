import React, { useState } from 'react';
import './App.css';

function App() {
  const [input, setInput] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const indianCities = [
    "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad",
    "Chennai", "Kolkata", "Surat", "Pune", "Jaipur", "Lucknow", "Kanpur"
  ];

  function handleInput(e) {
    setInput(e.target.value);
  }

  const getWeatherDescription = (code) => {
    const weatherCodes = {
      0: { desc: "Clear sky", emoji: "☀️" },
      1: { desc: "Mainly clear", emoji: "🌤️" },
      2: { desc: "Partly cloudy", emoji: "⛅" },
      3: { desc: "Overcast", emoji: "☁️" },
      45: { desc: "Fog", emoji: "🌫️" },
      48: { desc: "Depositing rime fog", emoji: "🌫️" },
      51: { desc: "Light drizzle", emoji: "🌧️" },
      53: { desc: "Moderate drizzle", emoji: "🌧️" },
      55: { desc: "Dense drizzle", emoji: "🌧️" },
      61: { desc: "Slight rain", emoji: "🌦️" },
      63: { desc: "Moderate rain", emoji: "🌧️" },
      65: { desc: "Heavy rain", emoji: "🌧️" },
      71: { desc: "Slight snow", emoji: "🌨️" },
      73: { desc: "Moderate snow", emoji: "🌨️" },
      75: { desc: "Heavy snow", emoji: "🌨️" },
      95: { desc: "Thunderstorm", emoji: "⛈️" },
    };
    return weatherCodes[code] || { desc: "Unknown", emoji: "🌡️" };
  };

  async function weatherData(cityName) {
    const query = cityName || input;
    if (!query) return;

    setLoading(true);
    try {
      // Step 1: Geocoding (City -> Lat/Lon)
      const geoResult = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`
      );
      const geoData = await geoResult.json();

      if (!geoData.results || geoData.results.length === 0) {
        alert("City not found!");
        setData(null);
        return;
      }

      const { latitude, longitude, name, country, country_code, admin1, admin2 } = geoData.results[0];

      // Step 2: Weather Fetch
      const weatherResult = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code,precipitation,uv_index,surface_pressure`
      );
      const weatherResponse = await weatherResult.json();

      const current = weatherResponse.current;
      const weatherDetail = getWeatherDescription(current.weather_code);

      setData({
        name: name,
        region: admin1 ? (admin2 ? `${admin2}, ${admin1}` : admin1) : "",
        country: country_code || country,
        main: {
          temp: current.temperature_2m,
          feels_like: current.apparent_temperature,
          humidity: current.relative_humidity_2m,
          pressure: current.surface_pressure
        },
        wind: {
          speed: current.wind_speed_10m
        },
        extra: {
          uv: current.uv_index,
          precipitation: current.precipitation
        },
        description: weatherDetail.desc,
        emoji: weatherDetail.emoji
      });
    } catch (error) {
      console.error("Error fetching weather data:", error);
      alert("Failed to fetch weather data. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="weather-container">
      <h1 className="title">{data?.emoji || "🌍"} Global Weather</h1>

      <div className="search-box">
        <input
          type="text"
          className="search-input"
          placeholder="Search city, town, or village..."
          value={input}
          onChange={handleInput}
          onKeyPress={(e) => e.key === 'Enter' && weatherData()}
        />
        <button className="search-btn" onClick={() => weatherData()}>Search</button>
      </div>

      <div className="city-chips">
        {indianCities.map(city => (
          <span
            key={city}
            className="chip"
            onClick={() => {
              setInput(city);
              weatherData(city);
            }}
          >
            {city}
          </span>
        ))}
      </div>

      {loading && <div className="loading-spinner"></div>}

      {data && !loading ? (
        <div className="weather-info">
          <h2 className="city-name">{data.name}, {data.country}</h2>
          {data.region && <div className="location-region">{data.region}</div>}

          <div className="temp-main">{Math.round(data.main.temp)}°C</div>

          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-label">Condition</div>
              <div className="detail-value">{data.description}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Feels Like</div>
              <div className="detail-value">{Math.round(data.main.feels_like)}°C</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Humidity</div>
              <div className="detail-value">{data.main.humidity}%</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">UV Index</div>
              <div className="detail-value">{data.extra.uv}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Precipitation</div>
              <div className="detail-value">{data.extra.precipitation} mm</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Wind Speed</div>
              <div className="detail-value">{data.wind.speed} km/h</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Pressure</div>
              <div className="detail-value">{Math.round(data.main.pressure)} hPa</div>
            </div>
          </div>
        </div>
      ) : !loading && (
        <p className="no-data">Search for a city, town, or rural place.</p>
      )}
    </div>
  );
}

export default App;
