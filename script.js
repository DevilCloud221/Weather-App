let modeBtn = document.querySelector("#mode");
let body = document.querySelector("body");
modeBtn.addEventListener("click", () => {
  body.classList.toggle("dark");
  let isDark = body.classList.contains("dark");
  console.log(`Current mode is ${isDark ? "dark" : "light"}`);
});



const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const locationName = document.getElementById('locationName');
const temperature = document.getElementById('temperature');
const condition = document.getElementById('condition');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const weatherInfo = document.querySelector('.weather-info');

const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const timezone = document.getElementById('timezone');
const visibility = document.getElementById('visibility');
const pressure = document.getElementById('pressure');
const cloudiness = document.getElementById('clouds');
const description = document.getElementById('weatherDescription');
const lastUpdated = document.getElementById('lastUpdated');
const errorMsg = document.getElementById('error');
const airQuality = document.getElementById('airQuality');

const RAPID_API_KEY = 'c09b74bd9bmshc6f13ac1a9a4d90p16b292jsn837769cc0a7a';
const API_HOST = 'weatherapi-com.p.rapidapi.com';

searchBtn.addEventListener('click', () => {
    const location = locationInput.value.trim();
    if (location) {
        fetchWeatherData(location);
    }
});

async function fetchWeatherData(location) {
    errorMsg.textContent = '';
    const weatherUrl = `https://${API_HOST}/current.json?q=${encodeURIComponent(location)}&aqi=yes`;
    const astroUrl = `https://${API_HOST}/astronomy.json?q=${encodeURIComponent(location)}`;

    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-key': RAPID_API_KEY,
            'x-rapidapi-host': API_HOST
        }
    };

    try {
        const [weatherRes, astroRes] = await Promise.all([
            fetch(weatherUrl, options),
            fetch(astroUrl, options)
        ]);

        // Handle invalid city
        if (!weatherRes.ok || !astroRes.ok) {
            throw new Error('Invalid city name');
        }

        const weatherData = await weatherRes.json();
        const astroData = await astroRes.json();

        if (weatherData.error) {
            throw new Error('City not found');
        }

        displayWeatherData(weatherData, astroData);
    } catch (error) {
        errorMsg.textContent = 'Unable to fetch weather data.';
        alert('⚠️ Please connet to Internet.');
        console.error('Error fetching weather data:', error);
    }
}

function displayWeatherData(data, astro) {
    if (!data || !data.current || !data.location) {
        errorMsg.textContent = 'Weather data is incomplete.';
        return;
    }

    locationName.textContent = data.location.name + ', ' + data.location.country;
    const conditionText = data.current.condition.text.toLowerCase();
    let icon = '';

    if (conditionText.includes('cloud')) {
        icon = '☁️';
    } else if (conditionText.includes('clear') || conditionText.includes('sunny')) {
        icon = '☀️';
    } else if (conditionText.includes('rain')) {
        icon = '🌧️';
    } else if (conditionText.includes('snow')) {
        icon = '❄️';
    } else if (conditionText.includes('storm')) {
        icon = '⛈️';
    } else {
        icon = '🌈';
    }

    temperature.innerHTML = `
      <strong style="color:#4a90e2; font-size: 28px;">
        ${icon} ${data.current.temp_c}°C
      </strong>
    `;

    condition.innerHTML = `<span style="color:#d0021b; font-size: 22px;">Condition: ${data.current.condition.text}</span>`;
    humidity.innerHTML = `<span style="color:#7ed321; font-size: 20px;">Humidity: ${data.current.humidity}%</span>`;
    wind.innerHTML = `<span style="color:#f5a623; font-size: 18px;">Wind Speed: ${data.current.wind_kph} kph</span>`;
    sunrise.innerHTML = `<span style="color:#ffa500;">Sunrise: ${astro?.astronomy?.astro?.sunrise || 'Not available'}</span>`;
    sunset.innerHTML = `<span style="color:#ffa500;">Sunset: ${astro?.astronomy?.astro?.sunset || 'Not available'}</span>`;
    timezone.innerHTML = `<span style="color:#9370db;">Timezone: ${data.location.tz_id}</span>`;
    visibility.innerHTML = `<span style="color:#9370db;">Visibility: ${data.current.vis_km} km</span>`;
    pressure.innerHTML = `<span style="color:#8b0000;">Pressure: ${data.current.pressure_mb} hPa</span>`;
    cloudiness.innerHTML = `<span style="color:#ff8c00;">Cloudiness: ${data.current.cloud}%</span>`;
    description.innerHTML = `<span style="color:#4682b4;">Description: ${data.current.condition.text}</span>`;
    lastUpdated.innerHTML = `<small>Last Updated: ${data.current.last_updated}</small>`;

    const aqiValue = data.current.air_quality.pm2_5;
    let aqiDesc = '';

    if (aqiValue <= 30) {
        aqiDesc = 'Good';
    } else if (aqiValue <= 60) {
        aqiDesc = 'Satisfactory';
    } else if (aqiValue <= 90) {
        aqiDesc = 'Moderate';
    } else if (aqiValue <= 120) {
        aqiDesc = 'Poor';
    } else if (aqiValue <= 250) {
        aqiDesc = 'Very Poor';
    } else {
        aqiDesc = 'Severe';
    }

    airQuality.innerHTML = `
        <span style="color:#006400; font-size: 18px;">
            ${aqiValue.toFixed(1)} – <strong>${aqiDesc}</strong>
        </span>
    `;

    weatherInfo.classList.add('visible');
}
