function setMode(mode, el) {
    document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('clockSection').classList.toggle('active', mode === 'clock');
    document.getElementById('stopwatchSection').classList.toggle('active', mode === 'stopwatch');
  }

  // ---- CLOCK ----
  const worldCities = [
    { city: 'Mumbai', tz: 'Asia/Kolkata' },
    { city: 'London', tz: 'Europe/London' },
    { city: 'New York', tz: 'America/New_York' },
    { city: 'Tokyo', tz: 'Asia/Tokyo' },
    { city: 'Dubai', tz: 'Asia/Dubai' },
    { city: 'Sydney', tz: 'Australia/Sydney' },
  ];

  // Build analog tick marks
  const analogClock = document.getElementById('analogClock');
  for (let i = 0; i < 60; i++) {
    const tick = document.createElement('div');
    tick.className = 'clock-tick';
    tick.style.transform = `rotate(${i * 6}deg)`;
    const dot = document.createElement('div');
    dot.className = 'tick-dot' + (i % 5 === 0 ? ' major' : '');
    tick.appendChild(dot);
    analogClock.appendChild(tick);
  }

  // Render world clocks
  document.getElementById('worldGrid').innerHTML = worldCities.map(c => `
    <div class="world-card">
      <div class="world-city">${c.city}</div>
      <div class="world-time" id="wt-${c.city.replace(' ','_')}">--:--</div>
      <div class="world-date" id="wd-${c.city.replace(' ','_')}">-</div>
    </div>
  `).join('');

  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const h12 = h % 12 || 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    document.getElementById('clockTime').textContent = `${String(h12).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    document.getElementById('clockAMPM').textContent = ampm;
    document.getElementById('clockDate').textContent = now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

    // Analog
    const secDeg = s * 6;
    const minDeg = m * 6 + s * 0.1;
    const hrDeg = (h % 12) * 30 + m * 0.5;
    document.getElementById('secHand').style.transform = `rotate(${secDeg}deg)`;
    document.getElementById('minHand').style.transform = `rotate(${minDeg}deg)`;
    document.getElementById('hourHand').style.transform = `rotate(${hrDeg}deg)`;

    // World clocks
    worldCities.forEach(c => {
      const locTime = new Date().toLocaleTimeString('en-US', { timeZone: c.tz, hour12: true, hour: '2-digit', minute: '2-digit' });
      const locDate = new Date().toLocaleDateString('en-US', { timeZone: c.tz, month: 'short', day: 'numeric' });
      const key = c.city.replace(' ','_');
      const wtEl = document.getElementById('wt-' + key);
      const wdEl = document.getElementById('wd-' + key);
      if (wtEl) wtEl.textContent = locTime;
      if (wdEl) wdEl.textContent = locDate;
    });
  }

  setInterval(updateClock, 1000);
  updateClock();

  // ---- STOPWATCH ----
  let swRunning = false;
  let swStart = 0;
  let swElapsed = 0;
  let swInterval = null;
  let laps = [];

  function formatSW(ms) {
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const centisec = Math.floor((ms % 1000) / 10);
    return {
      main: `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`,
      ms: String(centisec).padStart(2,'0')
    };
  }

  function updateSW() {
    const now = swElapsed + (Date.now() - swStart);
    const { main, ms } = formatSW(now);
    document.getElementById('swTime').textContent = main;
    document.getElementById('swMs').textContent = ms;
  }

  function startSW() {
    swRunning = true;
    swStart = Date.now();
    swInterval = setInterval(updateSW, 33);
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'inline-flex';
    document.getElementById('lapBtn').style.display = 'inline-flex';
    document.getElementById('swStatus').textContent = 'Running';
    document.getElementById('swStatus').className = 'sw-status running';
  }

  function stopSW() {
    swElapsed += Date.now() - swStart;
    clearInterval(swInterval);
    swRunning = false;
    document.getElementById('startBtn').textContent = '▶ Resume';
    document.getElementById('startBtn').style.display = 'inline-flex';
    document.getElementById('stopBtn').style.display = 'none';
    document.getElementById('lapBtn').style.display = 'none';
    document.getElementById('swStatus').textContent = 'Paused';
    document.getElementById('swStatus').className = 'sw-status';
  }

  function resetSW() {
    clearInterval(swInterval);
    swRunning = false;
    swElapsed = 0;
    laps = [];
    document.getElementById('swTime').textContent = '00:00';
    document.getElementById('swMs').textContent = '00';
    document.getElementById('startBtn').textContent = '▶ Start';
    document.getElementById('startBtn').style.display = 'inline-flex';
    document.getElementById('stopBtn').style.display = 'none';
    document.getElementById('lapBtn').style.display = 'none';
    document.getElementById('swStatus').textContent = 'Ready';
    document.getElementById('swStatus').className = 'sw-status';
    renderLaps();
  }

  function addLap() {
    const total = swElapsed + (Date.now() - swStart);
    const prev = laps.length > 0 ? laps[laps.length-1].total : 0;
    const lapTime = total - prev;
    laps.push({ num: laps.length + 1, total, lapTime });
    renderLaps();
  }

  function renderLaps() {
    const container = document.getElementById('lapsList');
    if (laps.length === 0) { container.innerHTML = '<div class="no-laps">No laps recorded yet</div>'; return; }
    const lapTimes = laps.map(l => l.lapTime);
    const best = Math.min(...lapTimes);
    const worst = Math.max(...lapTimes);
    container.innerHTML = [...laps].reverse().map(l => {
      const { main, ms } = formatSW(l.lapTime);
      const isBest = l.lapTime === best && laps.length > 1;
      const isWorst = l.lapTime === worst && laps.length > 1;
      const diff = l.lapTime - (laps.length > 1 ? lapTimes.reduce((a,b)=>a+b,0)/lapTimes.length : l.lapTime);
      return `<div class="lap-item ${isBest ? 'lap-best' : ''}">
        <span class="lap-num">Lap ${l.num}</span>
        <span class="lap-time">${main}<span style="opacity:0.5;font-size:0.8rem">.${ms}</span></span>
        <span class="lap-diff ${isBest ? 'fast' : isWorst ? 'slow' : ''}">${isBest ? '★ Best' : isWorst ? '▽ Slow' : ''}</span>
      </div>`;
    }).join('');
  }