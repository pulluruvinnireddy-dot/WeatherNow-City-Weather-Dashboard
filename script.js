
// Current Weather Data
let weatherData = null;

// Temperature Unit
let unit = "C";

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

// Format Temperature
function formatTemperature(temp) {
    const value = unit === "F"
        ? toFahrenheit(temp)
        : Math.round(temp);

    return value + "°" + unit;
}

// Get Weather Emoji using Open-Meteo Weather Codes
function getWeatherEmoji(code) {
    if (code === 0) return "☀️";
    if (code >= 1 && code <= 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 57) return "🌦️";
    if (code >= 61 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌧️";
    if (code >= 85 && code <= 86) return "🌨️";
    if (code >= 95 && code <= 99) return "⛈️";

    return "🌤️";
}

// Get Weather Condition
function getWeatherCondition(code) {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if (code === 45 || code === 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 85 && code <= 86) return "Snow Showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";

    return "Unknown";
}

// Get City Coordinates
async function getCoordinates(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city. Please try again.");
    }

    const data = await response.json();

    console.log("Geocoding Response:", data);

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}

// Get Weather using Latitude and Longitude
async function getWeather(lat, lon) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather data.");
    }

    const data = await response.json();

    console.log("Weather Response:", data);

    return data;
}

// Convert API Data into Dashboard Data
function convertWeatherData(city, data) {
    return {
        current: {
            city: city,
            temperature: data.current.temperature_2m,
            condition: data.current.weather_code,
            windSpeed: data.current.wind_speed_10m,
            humidity: data.current.relative_humidity_2m
        },

        daily: data.daily.time.map(function(date, index) {
            return {
                date: date,
                max: data.daily.temperature_2m_max[index],
                min: data.daily.temperature_2m_min[index],
                condition: data.daily.weather_code[index]
            };
        })
    };
}

// Render Current Weather
function renderCurrent(data) {
    document.getElementById("cityName").textContent =
        data.city;

    document.getElementById("weatherIcon").textContent =
        getWeatherEmoji(data.condition);

    document.getElementById("temperature").textContent =
        formatTemperature(data.temperature);

    document.getElementById("condition").textContent =
        getWeatherCondition(data.condition);

    document.getElementById("windSpeed").textContent =
        "💨 Wind Speed: " + data.windSpeed + " km/h";

    document.getElementById("humidity").textContent =
        "💧 Humidity: " + data.humidity + "%";
}

// Render 7-Day Forecast
function renderForecast(days) {
    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    days.forEach(function(day) {
        const dayName = new Date(day.date + "T12:00:00")
            .toLocaleDateString("en-IN", {
                weekday: "short"
            });

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <p>${getWeatherEmoji(day.condition)}</p>
            <p>
                ${formatTemperature(day.max)} /
                ${formatTemperature(day.min)}
            </p>
        `;

        forecastContainer.appendChild(card);
    });
}

// Render Complete Dashboard
function renderDashboard() {
    if (!weatherData) return;

    renderCurrent(weatherData.current);
    renderForecast(weatherData.daily);

    document.getElementById("unitToggle").textContent =
        unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Search City and Get Live Weather
async function searchWeather(city) {
    const searchMessage =
        document.getElementById("searchMessage");

    const searchButton =
        document.querySelector("#searchForm button[type='submit']");

    searchMessage.textContent = "Loading...";
    
    if (searchButton) {
        searchButton.disabled = true;
    }

    try {
        const location = await getCoordinates(city);

        if (!location) {
            searchMessage.textContent = "City not found. Please try another city.";
            return;
        }

        const data = await getWeather(
            location.latitude,
            location.longitude
        );

        weatherData = convertWeatherData(location.name, data);

        renderDashboard();

        searchMessage.textContent = "";

    } catch (error) {
        console.error("Weather Error:", error);

        searchMessage.textContent =
            "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        if (searchButton) {
            searchButton.disabled = false;
        }
    }
}

// Celsius / Fahrenheit Toggle
document.getElementById("unitToggle")
    .addEventListener("click", function() {
        unit = unit === "C" ? "F" : "C";

        renderDashboard();
    });

// City Search Form
document.getElementById("searchForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        const cityInput =
            document.getElementById("cityInput");

        const city = cityInput.value.trim();

        if (city === "") {
            document.getElementById("searchMessage").textContent =
                "Please enter a city name!";
            return;
        }

        searchWeather(city);

        cityInput.value = "";
    });

// Load Initial City Weather
searchWeather("Hyderabad");
