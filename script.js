
const searchButton = document.querySelector(".search-section button");
const cityInput = document.getElementById("cityInput");
const cityName = document.querySelector(".current-weather h3");

searchButton.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    cityName.textContent = city;

    cityInput.value = "";

});
