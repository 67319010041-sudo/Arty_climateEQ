const API_KEY = '29a4a8d928691cdaefc3029af9b03cb7'; // Publicly visible key as per static site requirement
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const loadingSection = document.getElementById('loading-section');
const errorSection = document.getElementById('error-section');
const errorMessage = document.getElementById('error-message');
const emptyState = document.getElementById('empty-state');
const weatherContainer = document.getElementById('weather-container');

// State
let isLoading = false;

// Event Listeners
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const city = searchInput.value.trim();
    if (city) {
        fetchWeather(city);
    }
});

searchInput.addEventListener('input', (e) => {
    const hasText = e.target.value.trim().length > 0;
    searchButton.disabled = !hasText || isLoading;
    if (hasText) {
        searchButton.classList.remove('opacity-0', 'scale-90');
    } else {
        searchButton.classList.add('opacity-0', 'scale-90');
    }
});

// Functions
async function fetchWeather(city) {
    setLoading(true);
    setError(null);
    setWeather(null);
    
    try {
        const query = /^[A-Za-z]+$/.test(city) ? `${city},TH` : city;
        
        // Parallel requests like in the original code
        const [weatherRes, forecastRes] = await Promise.all([
            axios.get(`${BASE_URL}/weather`, {
                params: {
                    q: query,
                    appid: API_KEY,
                    units: 'metric',
                    lang: 'th'
                }
            }),
            axios.get(`${BASE_URL}/forecast`, {
                params: {
                    q: query,
                    appid: API_KEY,
                    units: 'metric',
                    lang: 'th'
                }
            })
        ]);

        setWeather(weatherRes.data, forecastRes.data);
    } catch (err) {
        console.error(err);
        const msg = err.response?.data?.message || 'ไม่พบข้อมูลสภาพอากาศของจังหวัดนี้ หรือเกิดข้อผิดพลาดในการเชื่อมต่อ';
        setError(msg);
    } finally {
        setLoading(false);
    }
}

function setLoading(loading) {
    isLoading = loading;
    searchInput.disabled = loading;
    searchButton.disabled = loading || !searchInput.value.trim();
    
    if (loading) {
        loadingSection.classList.remove('hidden');
        emptyState.classList.add('hidden');
        errorSection.classList.add('hidden');
        weatherContainer.classList.add('hidden');
    } else {
        loadingSection.classList.add('hidden');
    }
}

function setError(message) {
    if (message) {
        errorMessage.textContent = message;
        errorSection.classList.remove('hidden');
        emptyState.classList.add('hidden');
        weatherContainer.classList.add('hidden');
    } else {
        errorSection.classList.add('hidden');
    }
}

function setWeather(currentData, forecastData) {
    if (currentData && forecastData) {
        renderCurrentWeather(currentData);
        renderForecast(forecastData);
        weatherContainer.classList.remove('hidden');
        emptyState.classList.add('hidden');
        // Re-initialize icons for new content
        lucide.createIcons();
    }
}

function renderCurrentWeather(data) {
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    
    const html = `
        <div class="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 text-white shadow-2xl animate-fade-in mb-8">
            <div class="flex flex-col md:flex-row justify-between items-center gap-8">
                <div class="flex flex-col items-center md:items-start">
                    <div class="flex items-center gap-2 text-white/80 mb-1">
                        <i data-lucide="map-pin" class="text-red-400" width="20" height="20"></i>
                        <h2 class="text-2xl font-semibold tracking-wide">${data.name}</h2>
                        <span class="text-sm px-2 py-0.5 bg-white/20 rounded-md ml-2">${data.sys?.country || 'TH'}</span>
                    </div>
                    <div class="text-center md:text-left">
                        <h3 class="text-8xl font-bold bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent transform -ml-4" style="-webkit-background-clip: text;">
                            ${Math.round(data.main.temp)}°
                        </h3>
                        <p class="text-xl capitalize font-light text-white/90 flex items-center gap-2 justify-center md:justify-start">
                            <span class="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span>
                            ${data.weather[0].description}
                        </p>
                        <div class="flex gap-4 mt-2 text-sm text-white/60 justify-center md:justify-start">
                            <span class="flex items-center gap-1"><i data-lucide="arrow-down" width="14" height="14"></i> Min: ${Math.round(data.main.temp_min)}°</span>
                            <span class="flex items-center gap-1"><i data-lucide="arrow-up" width="14" height="14"></i> Max: ${Math.round(data.main.temp_max)}°</span>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col items-center justify-center relative">
                    <div class="absolute inset-0 bg-white/5 rounded-full blur-3xl transform scale-75"></div>
                    <img
                        src="${iconUrl}"
                        alt="${data.weather[0].description}"
                        class="w-48 h-48 object-contain drop-shadow-lg transform hover:scale-110 transition-transform duration-500"
                    />
                </div>

                <div class="grid grid-cols-2 gap-4 w-full md:w-auto">
                    <div class="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10 hover:bg-white/10 transition-colors">
                        <i data-lucide="wind" class="mb-2 text-blue-300" width="24" height="24"></i>
                        <span class="text-sm opacity-70">Wind</span>
                        <span class="text-lg font-semibold">${data.wind.speed} m/s</span>
                    </div>
                    <div class="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10 hover:bg-white/10 transition-colors">
                        <div class="flex items-center gap-1"><i data-lucide="droplets" class="mb-2 text-blue-400" width="24" height="24"></i></div>
                        <span class="text-sm opacity-70">Humidity</span>
                        <span class="text-lg font-semibold">${data.main.humidity}%</span>
                    </div>
                    <div class="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10 hover:bg-white/10 transition-colors col-span-2">
                        <i data-lucide="thermometer" class="mb-2 text-orange-300" width="24" height="24"></i>
                        <span class="text-sm opacity-70">Feels Like</span>
                        <span class="text-lg font-semibold">${Math.round(data.main.feels_like)}°</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clear previous and append new
    const existing = document.getElementById('current-weather');
    if (existing) existing.remove();
    
    const div = document.createElement('div');
    div.id = 'current-weather';
    div.innerHTML = html;
    weatherContainer.prepend(div);
}

function renderForecast(data) {
    const dailyForecast = data.list.filter((item) => item.dt_txt.includes('12:00:00')).slice(0, 5);
    
    // Generate Items HTML
    const itemsHtml = dailyForecast.map(item => {
        const date = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString('th-TH', { weekday: 'short' });
        const dateStr = date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
        const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;
        
        return `
            <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-between text-white hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1">
                <div class="text-center mb-2">
                    <p class="font-bold text-lg">${dayName}</p>
                    <p class="text-xs opacity-60">${dateStr}</p>
                </div>

                <img src="${iconUrl}" alt="${item.weather[0].main}" class="w-16 h-16 object-contain" />

                <div class="text-center mt-2">
                    <p class="text-2xl font-bold">${Math.round(item.main.temp)}°</p>
                    <p class="text-xs opacity-70 capitalize mt-1 truncate w-full">${item.weather[0].description}</p>
                </div>
            </div>
        `;
    }).join('');
    
    const html = `
        <div class="flex items-center gap-2 mb-6 text-white/90">
            <i data-lucide="calendar" width="20" height="20"></i>
            <h3 class="text-xl font-semibold">พยากรณ์อากาศ 5 วันล่วงหน้า</h3>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
            ${itemsHtml}
        </div>
    `;
    
    const existing = document.getElementById('forecast-weather');
    if (existing) existing.remove();
    
    const div = document.createElement('div');
    div.id = 'forecast-weather';
    div.className = 'w-full mt-8';
    div.innerHTML = html;
    weatherContainer.appendChild(div);
}

// Initial Icon Load
lucide.createIcons();
