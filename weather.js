const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const card = document.querySelector(".card");
const apiKey = "fea9fcade9bc214388e01fdd3fc02397";

weatherForm.addEventListener("submit", async event => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        try {
            const forecastData = await getForecastData(city);
            displayForecast(forecastData);
        } catch (error) {
            console.error(error);
            displayError("Could not fetch forecast data");
        }
    } else {
        displayError("Please enter a city");
    }
});

async function getForecastData(city) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(apiUrl);

    if (!response.ok) {
        throw new Error("City not found");
    }

    return await response.json();
}

function displayForecast(data) {
    card.textContent = "";
    card.style.display = "flex";
    card.style.flexDirection = "column";

    const cityTitle = document.createElement("h1");
    cityTitle.textContent = `5-Day Forecast for ${data.city.name}`;
    cityTitle.classList.add("cityDisplay");
    card.appendChild(cityTitle);

    // Filter forecast: pick around 12:00 (midday) for each day
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    const forecastContainer = document.createElement("div");
    forecastContainer.style.display = "flex";
    forecastContainer.style.gap = "15px";

    dailyData.forEach(day => {
        const { dt_txt, main: { temp, humidity }, weather: [{ description, id }] } = day;

        const forecastCard = document.createElement("div");
        forecastCard.style.background = "rgba(255,255,255,0.7)";
        forecastCard.style.borderRadius = "10px";
        forecastCard.style.padding = "15px";
        forecastCard.style.flex = "1";
        forecastCard.style.textAlign = "center";
        forecastCard.style.boxShadow = "2px 2px 5px rgba(0,0,0,0.3)";

        const dateDisplay = document.createElement("p");
        dateDisplay.textContent = new Date(dt_txt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
        dateDisplay.style.fontWeight = "bold";

        const tempDisplay = document.createElement("p");
        tempDisplay.textContent = `${temp.toFixed(1)}°C`;
        tempDisplay.classList.add("tempDisplay");

        const humidityDisplay = document.createElement("p");
        humidityDisplay.textContent = `💧 ${humidity}%`;

        const descDisplay = document.createElement("p");
        descDisplay.textContent = description;
        descDisplay.classList.add("descDisplay");

        const weatherEmoji = document.createElement("p");
        weatherEmoji.textContent = getWeatherEmoji(id);
        weatherEmoji.classList.add("weatherEmoji");

        forecastCard.append(dateDisplay, weatherEmoji, tempDisplay, humidityDisplay, descDisplay);
        forecastContainer.appendChild(forecastCard);
    });

    card.appendChild(forecastContainer);
}

function getWeatherEmoji(weatherId) {
    switch (true) {
        case (weatherId >= 200 && weatherId < 300): return "⛈️"; // Thunderstorm
        case (weatherId >= 300 && weatherId < 400): return "🌦️"; // Drizzle
        case (weatherId >= 500 && weatherId < 600): return "🌧️"; // Rain
        case (weatherId >= 600 && weatherId < 700): return "❄️"; // Snow
        case (weatherId >= 700 && weatherId < 800): return "🌫️"; // Atmosphere
        case (weatherId === 800): return "☀️"; // Clear
        case (weatherId >= 801 && weatherId < 810): return "☁️"; // Clouds
        default: return "❓";
    }
}

function displayError(message) {
    card.textContent = "";
    card.style.display = "flex";

    const errorDisplay = document.createElement("p");
    errorDisplay.textContent = message;
    errorDisplay.classList.add("errorDisplay");

    card.appendChild(errorDisplay);
}
