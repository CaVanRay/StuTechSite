/*
 * WEATHER
 *
 * Retrieves the current temperature for College Station from Open-Meteo.
 * The schedule application calls updateWeather() on startup and periodically.
 */

(function () {
    "use strict";

    var WEATHER_URL =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=30.62&longitude=-96.34" +
        "&current=temperature_2m&temperature_unit=fahrenheit";

    function updateWeather() {
        var weatherElement = document.getElementById("weather");

        if (!weatherElement) {
            return;
        }

        fetch(WEATHER_URL)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Weather request failed.");
                }

                return response.json();
            })
            .then(function (data) {
                var temperature = data &&
                    data.current &&
                    data.current.temperature_2m;

                if (typeof temperature !== "number") {
                    throw new Error("Weather data was unavailable.");
                }

                weatherElement.textContent =
                    Math.round(temperature) + "°F · College Station";
            })
            .catch(function () {
                weatherElement.textContent = "Weather unavailable";
            });
    }

    // Expose only the function the main application needs.
    window.updateWeather = updateWeather;
})();
