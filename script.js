
// Current Weather Data
let weatherData = null;

// Temperature Unit (Restore from Local Storage)
let unit = localStorage.getItem("weatherNowUnit") || "C";

// Current City Coordinates
let currentLocation = null;

// Saved Cities (Restore from Local Storage)
let savedCities = [];

try {
    savedCities = JSON.parse(
        localStorage.getItem("weatherNowSavedCities")
    ) || [];
} catch (error) {
    savedCities = [];
}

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

// Get Weather Emoji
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
        throw new Error("Unable to find city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}

// Get Weather Using Latitude and Longitude
async function getWeather(lat, lon) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather data.");
    }

    return await response.json();
}

// Convert API Data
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
    document.getElementById("cityName").textContent = data.city;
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

        const heading = document.createElement("h3");
        heading.textContent = dayName;

        const icon = document.createElement("p");
        icon.textContent = getWeatherEmoji(day.condition);

        const temperatures = document.createElement("p");
        temperatures.textContent =
            formatTemperature(day.max) + " / " +
            formatTemperature(day.min);

        card.append(heading, icon, temperatures);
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

// Save Last Searched City
function saveLastCity(city) {
    localStorage.setItem("weatherNowLastCity", JSON.stringify(city));
}

// Load Weather Using Coordinates
async function loadWeatherByCoordinates(name, latitude, longitude) {
    const searchMessage =
        document.getElementById("searchMessage");

    const searchButton =
        document.querySelector("#searchForm button[type='submit']");

    searchMessage.textContent = "Loading...";
    if (searchButton) searchButton.disabled = true;

    try {
        const data = await getWeather(latitude, longitude);

        weatherData = convertWeatherData(name, data);

        currentLocation = {
            name: name,
            latitude: latitude,
            longitude: longitude
        };

        saveLastCity(currentLocation);
        renderDashboard();

        searchMessage.textContent = "";

    } catch (error) {
        console.error("Weather Error:", error);
        searchMessage.textContent =
            "Unable to load weather. Please check your internet connection.";

    } finally {
        if (searchButton) searchButton.disabled = false;
    }
}

// Search City by Name
async function searchWeather(city) {
    const searchMessage =
        document.getElementById("searchMessage");

    const searchButton =
        document.querySelector("#searchForm button[type='submit']");

    searchMessage.textContent = "Loading...";
    if (searchButton) searchButton.disabled = true;

    try {
        const location = await getCoordinates(city);

        if (!location) {
            searchMessage.textContent =
                "City not found. Please try another city.";
            return;
        }

        const data = await getWeather(
            location.latitude,
            location.longitude
        );

        weatherData = convertWeatherData(location.name, data);

        currentLocation = {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude
        };

        saveLastCity(currentLocation);
        renderDashboard();

        searchMessage.textContent = "";

    } catch (error) {
        console.error("Weather Error:", error);
        searchMessage.textContent =
            "Unable to load weather. Please check your internet connection.";

    } finally {
        if (searchButton) searchButton.disabled = false;
    }
}

// Save Current City to Favourites
function saveCity() {
    if (!currentLocation) {
        document.getElementById("searchMessage").textContent =
            "Search a city before saving it.";
        return;
    }

    const alreadySaved = savedCities.some(function(city) {
        return city.latitude === currentLocation.latitude &&
            city.longitude === currentLocation.longitude;
    });

    if (alreadySaved) {
        document.getElementById("searchMessage").textContent =
            "This city is already saved!";
        return;
    }

    savedCities.push(currentLocation);

    localStorage.setItem(
        "weatherNowSavedCities",
        JSON.stringify(savedCities)
    );

    renderSavedCities();

    document.getElementById("searchMessage").textContent =
        "City saved successfully!";
}

// Render Saved City Chips
function renderSavedCities() {
    const container =
        document.getElementById("savedCitiesContainer");

    const emptyMessage =
        document.getElementById("noSavedCities");

    container.innerHTML = "";

    emptyMessage.style.display =
        savedCities.length === 0 ? "block" : "none";

    savedCities.forEach(function(city, index) {
        const chip = document.createElement("div");
        chip.className = "saved-city-chip";

        const loadButton = document.createElement("button");
        loadButton.type = "button";
        loadButton.className = "saved-city-load";
        loadButton.textContent = city.name;
        loadButton.setAttribute(
            "aria-label",
            "Load weather for " + city.name
        );

        loadButton.addEventListener("click", function() {
            loadWeatherByCoordinates(
                city.name,
                city.latitude,
                city.longitude
            );
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-city-btn";
        removeButton.textContent = "×";
        removeButton.setAttribute(
            "aria-label",
            "Remove " + city.name
        );

        removeButton.addEventListener("click", function() {
            removeCity(index);
        });

        chip.append(loadButton, removeButton);
        container.appendChild(chip);
    });
}

// Remove Saved City
function removeCity(index) {
    savedCities.splice(index, 1);

    localStorage.setItem(
        "weatherNowSavedCities",
        JSON.stringify(savedCities)
    );

    renderSavedCities();
}

// Celsius / Fahrenheit Toggle
document.getElementById("unitToggle")
    .addEventListener("click", function() {
        unit = unit === "C" ? "F" : "C";

        localStorage.setItem("weatherNowUnit", unit);

        renderDashboard();
    });

// Save City Button
document.getElementById("saveCityBtn")
    .addEventListener("click", saveCity);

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

// Initialize Dashboard
async function initializeDashboard() {
    renderSavedCities();

    const lastCity = localStorage.getItem("weatherNowLastCity");

    if (lastCity) {
        try {
            const city = JSON.parse(lastCity);

            if (city.name && Number.isFinite(city.latitude) &&
                Number.isFinite(city.longitude)) {
                await loadWeatherByCoordinates(
                    city.name,
                    city.latitude,
                    city.longitude
                );
                return;
            }
        } catch (error) {
            console.error("Unable to restore last city:", error);
        }
    }

    searchWeather("Hyderabad");
}

initializeDashboard();
