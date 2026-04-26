const starsEl = document.getElementById('stars');
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*4}s;`;
    starsEl.appendChild(s);
  }

  let unit = 'C';
  let currentData = null;

  // Demo weather data
  const demoData = {
    mumbai: { temp: 31, humidity: 78, wind: 18, vis: 6, condition: 'Partly Cloudy', icon: '⛅' },
    delhi: { temp: 38, humidity: 45, wind: 12, vis: 5, condition: 'Hazy Sunshine', icon: '🌤️' },
    london: { temp: 14, humidity: 82, wind: 22, vis: 9, condition: 'Overcast', icon: '🌥️' },
    tokyo: { temp: 22, humidity: 65, wind: 15, vis: 10, condition: 'Clear Sky', icon: '☀️' },
    newyork: { temp: 18, humidity: 60, wind: 20, vis: 12, condition: 'Sunny', icon: '🌞' },
    sydney: { temp: 20, humidity: 68, wind: 16, vis: 11, condition: 'Mostly Clear', icon: '🌤️' },
    paris: { temp: 16, humidity: 75, wind: 14, vis: 8, condition: 'Light Rain', icon: '🌧️' },
    dubai: { temp: 42, humidity: 38, wind: 10, vis: 7, condition: 'Sunny & Hot', icon: '☀️' },
  };

  const forecastIcons = ['☀️','🌤️','⛅','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','🌫️'];
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  function setUnit(u) {
    unit = u;
    document.getElementById('btnC').classList.toggle('active', u === 'C');
    document.getElementById('btnF').classList.toggle('active', u === 'F');
    if (currentData) updateDisplay(currentData);
  }

  function toF(c) { return Math.round(c * 9/5 + 32); }

  function updateDisplay(d) {
    const temp = unit === 'C' ? d.temp : toF(d.temp);
    document.getElementById('tempMain').textContent = temp;
    document.getElementById('tempUnit').textContent = '°' + unit;
    document.getElementById('statHumidity').textContent = d.humidity + '%';
    document.getElementById('statWind').textContent = d.wind + ' km/h';
    document.getElementById('statVis').textContent = d.vis + ' km';
    document.getElementById('conditionText').textContent = d.condition;
    document.getElementById('weatherIconBig').textContent = d.icon;
  }

  function fetchWeather() {
    const city = document.getElementById('cityInput').value.trim();
    if (!city) return;

    document.getElementById('errorMsg').style.display = 'none';
    document.getElementById('weatherDisplay').style.display = 'none';
    document.getElementById('loading').style.display = 'block';

    setTimeout(() => {
      document.getElementById('loading').style.display = 'none';
      const key = city.toLowerCase().replace(/\s+/g, '');
      const data = demoData[key] || { 
        temp: Math.round(18 + Math.random() * 20), 
        humidity: Math.round(50 + Math.random() * 40),
        wind: Math.round(8 + Math.random() * 20),
        vis: Math.round(5 + Math.random() * 10),
        condition: ['Clear Sky', 'Partly Cloudy', 'Scattered Showers', 'Windy', 'Sunny'][Math.floor(Math.random()*5)],
        icon: ['☀️','🌤️','⛅','🌦️','🌧️'][Math.floor(Math.random()*5)]
      };

      currentData = data;
      const capitalCity = city.charAt(0).toUpperCase() + city.slice(1);
      document.getElementById('cityName').textContent = capitalCity;

      const now = new Date();
      document.getElementById('cityDate').textContent = now.toLocaleDateString('en-US', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

      updateDisplay(data);

      // Forecast
      const fr = document.getElementById('forecastRow');
      fr.innerHTML = '';
      const today = now.getDay();
      for (let i = 1; i <= 5; i++) {
        const fTemp = data.temp + Math.round((Math.random()-0.5)*10);
        const fIcon = forecastIcons[Math.floor(Math.random()*forecastIcons.length)];
        const displayTemp = unit === 'C' ? fTemp : toF(fTemp);
        fr.innerHTML += `<div class="forecast-card">
          <div class="forecast-day">${days[(today+i)%7]}</div>
          <div class="forecast-icon">${fIcon}</div>
          <div class="forecast-temp">${displayTemp}°${unit}</div>
        </div>`;
      }

      document.getElementById('weatherDisplay').style.display = 'block';
    }, 1000);
  }

  document.getElementById('cityInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') fetchWeather();
  });

  // Load Mumbai by default
  document.getElementById('cityInput').value = 'Mumbai';
  fetchWeather();