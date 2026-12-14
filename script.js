
// Sample Weather Data
const sampleWeather = {
    current: {
        city: "Hyderabad",
        temperature: 32,
        condition: "sunny",
        windSpeed: 12,
        humidity: 45
    },

    daily: [
        { date: "2026-12-14", max: 32, min: 24, condition: "sunny" },
        { date: "2026-12-15", max: 30, min: 23, condition: "cloudy" },
        { date: "2026-12-16", max: 28, min: 22, condition: "rain" },
        { date: "2026-12-17", max: 26, min: 21, condition: "rain" },
        { date: "2026-12-18", max: 29, min: 22, condition: "cloudy" },
        { date: "2026-12-19", max: 33, min: 25, condition: "sunny" },
        { date: "2026-12-20", max: 31, min: 24, condition: "sunny" }
    ]
};

// Temperature Unit
let unit = "C";

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

// Format Temperature
function formatTemperature(temp) {
    if (unit === "F") {
        return toFahrenheit(temp) + "°F";
    }

    return temp + "°C";
}

// Get Weather Emoji
function getWeatherEmoji(condition) {

    const emojis = {
        sunny: "☀️",
        cloudy: "☁️",
        rain: "🌧️"
    };

    return emojis[condition.toLowerCase()] || "🌤️";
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
        data.condition.charAt(0).toUpperCase() +
        data.condition.slice(1);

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

    renderCurrent(sampleWeather.current);

    renderForecast(sampleWeather.daily);

    document.getElementById("unitToggle").textContent =
        unit === "C" ? "Switch to °F" : "Switch to °C";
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

        const searchMessage =
            document.getElementById("searchMessage");

        const city = cityInput.value.trim();

        if (city === "") {
            searchMessage.textContent =
                "Please enter a city name!";
            return;
        }

        sampleWeather.current.city = city;

        searchMessage.textContent = "";

        renderCurrent(sampleWeather.current);

        cityInput.value = "";
    });

// Initial Dashboard Display
renderDashboard();
