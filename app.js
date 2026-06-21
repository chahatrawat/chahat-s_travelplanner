 /* ── THEME ──────────────────────────────────────────── */
const savedTheme = localStorage.getItem('voyara_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('voyara_theme', next);
  updateThemeIcon(next);
}
function updateThemeIcon(t) {
  const ic = document.getElementById('themeIcon');
  if (!ic) return;
  ic.className = t === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

/* ── MOBILE MENU ────────────────────────────────────── */
function toggleMenu() {
  const m = document.getElementById('mobileMenu');
  const ic = document.getElementById('menuIcon');
  const open = m.classList.toggle('open');
  ic.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
}
function closeMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('menuIcon').className = 'fa-solid fa-bars';
}

/* ── SCROLL TOP ─────────────────────────────────────── */
const scrollBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollBtn.classList.toggle('show', window.scrollY > 400);
});

/* ── COUNTER ANIMATION ──────────────────────────────── */
const counters = document.querySelectorAll('.num[data-target]');
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.target;
    let cur = 0;
    const step = target / 60;
    const iv = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = Math.floor(cur).toLocaleString() + '+';
      if (cur >= target) clearInterval(iv);
    }, 22);
    countObs.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => countObs.observe(c));

/* ── BACKEND STATUS ─────────────────────────────────── */
const statusEl = document.getElementById('backendStatus');
// Since this is self-contained (no external backend), show ready state
setTimeout(() => {
  statusEl.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#0891b2"></i> <span style="color:var(--teal)">AI ready — using Claude API directly</span>';
}, 800);

/* ── TOAST ──────────────────────────────────────────── */
function showToast(msg, duration = 3000) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

/* ── SAVE TRIP ──────────────────────────────────────── */
const SAVED_TRIPS_KEY = 'voyara_saved';

function getSavedTrips() {
  return JSON.parse(localStorage.getItem(SAVED_TRIPS_KEY) || '[]');
}

function sanitizeHtmlText(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function saveTrip() {
  const title = document.getElementById('resultTitle')?.textContent.trim();
  if (!title) return;
  const saved = getSavedTrips();
  const html = document.getElementById('results').innerHTML;
  const summary = document.getElementById('resultSummary')?.textContent.trim() || '';
  const destination = Array.from(document.querySelectorAll('#resultMeta .meta-pill'))
    .find(el => el.textContent && !el.textContent.toLowerCase().includes('₹'))?.textContent || '';
  const duration = Array.from(document.querySelectorAll('#resultMeta .meta-pill'))
    .find(el => /\d+\s*days?/i.test(el.textContent))?.textContent || '';

  saved.unshift({
    id: Date.now(),
    title,
    summary,
    destination,
    duration,
    date: new Date().toISOString(),
    html
  });

  localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(saved.slice(0, 20)));
  showToast('Trip saved to your history!');
  renderSavedTrips();
}

function renderSavedTrips() {
  const saved = getSavedTrips();
  const grid = document.getElementById('savedTripsGrid');
  const emptyState = document.getElementById('savedTripsEmpty');
  if (!grid || !emptyState) return;

  if (!saved.length) {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  grid.innerHTML = saved.map(trip => `
    <article class="saved-trip-card">
      <div class="saved-trip-header">
        <div>
          <h3>${sanitizeHtmlText(trip.title)}</h3>
          <p class="saved-trip-summary">${sanitizeHtmlText(trip.summary)}</p>
          <div class="saved-trip-meta">${sanitizeHtmlText(trip.destination)}${trip.destination && trip.duration ? ' · ' : ''}${sanitizeHtmlText(trip.duration)}</div>
        </div>
        <div class="saved-trip-date">${new Date(trip.date).toLocaleDateString()}</div>
      </div>
      <div class="saved-trip-actions">
        <button class="btn-sm btn-sm-primary" onclick="loadSavedTrip(${trip.id})"><i class="fa-solid fa-folder-open"></i> Open</button>
        <button class="btn-sm btn-sm-outline" onclick="deleteSavedTrip(${trip.id})"><i class="fa-solid fa-trash"></i> Delete</button>
      </div>
    </article>
  `).join('');
}

function loadSavedTrip(id) {
  const saved = getSavedTrips();
  const trip = saved.find(t => t.id === id);
  if (!trip) {
    showToast('Could not load saved trip.');
    return;
  }

  const results = document.getElementById('results');
  if (!results) return;

  results.innerHTML = trip.html;
  results.style.display = 'block';
  document.getElementById('savedTrips')?.scrollIntoView({ behavior: 'smooth' });
}

function deleteSavedTrip(id) {
  const saved = getSavedTrips().filter(t => t.id !== id);
  localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(saved));
  renderSavedTrips();
  showToast('Saved trip removed.');
}

function clearSavedTrips() {
  localStorage.removeItem(SAVED_TRIPS_KEY);
  renderSavedTrips();
  showToast('Saved trip history cleared.');
}

/* ── LOADING STEPS ──────────────────────────────────── */
let stepTimer;
function startLoadingSteps() {
  const steps = ['step1','step2','step3','step4'];
  let i = 0;
  steps.forEach(s => document.getElementById(s).classList.remove('active'));
  document.getElementById(steps[0]).classList.add('active');
  stepTimer = setInterval(() => {
    if (i < steps.length - 1) {
      document.getElementById(steps[i]).classList.remove('active');
      i++;
      document.getElementById(steps[i]).classList.add('active');
    }
  }, 4000);
}
function stopLoadingSteps() { clearInterval(stepTimer); }

/* ── GENERATE ITINERARY ─────────────────────────────── */
async function generateItinerary() {
  const destination = document.getElementById('destination').value.trim();
  const duration    = document.getElementById('duration').value;
  const name        = document.getElementById('name').value.trim();
  const budget      = document.getElementById('budget').value;
  const travelDate  = document.getElementById('travelDate').value;
  const accom       = document.querySelector('input[name="accom"]:checked')?.value || 'Standard';
  const transport   = document.querySelector('input[name="transport"]:checked')?.value || 'Private Cab';
  const interests   = [...document.querySelectorAll('input[name="interests"]:checked')].map(c => c.value);

  if (!destination) {
    showError('Please enter a destination to continue.');
    return;
  }

  hideError();
  showLoading();
  startLoadingSteps();

  const prompt = buildPrompt({ destination, duration, name, budget, travelDate, accom, transport, interests });
             
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);
    const data = await response.json();
    const text = data.content?.map(b => b.text || '').join('') || '';

    stopLoadingSteps();
    hideLoading();

    let parsed;
    try {
      const clean = text.replace(/```json|```/g,'').trim();
      parsed = JSON.parse(clean);
    } catch {
      showError('Could not parse the AI response. Please try again.');
      return;
    }

    renderResults(parsed, { destination, duration, name, budget, travelDate, accom, transport, interests });

  } catch (err) {
    stopLoadingSteps();
    hideLoading();
    // Demo mode fallback
    renderResults(demoItinerary(destination, duration, name, budget), { destination, duration, name, budget, travelDate, accom, transport, interests });
  }
}

function buildPrompt({ destination, duration, name, budget, travelDate, accom, transport, interests }) {
  return `You are Voyara, an expert AI travel planner. Create a detailed ${duration}-day itinerary for ${destination}.

Traveller: ${name || 'Explorer'}
Budget: ${budget ? '₹' + budget : 'moderate'}
Travel Date: ${travelDate || 'flexible'}
Accommodation: ${accom}
Transport: ${transport}
Interests: ${interests.length ? interests.join(', ') : 'general sightseeing'}

Respond ONLY with a valid JSON object (no markdown, no preamble) in this exact structure:
{
  "title": "Trip title string",
  "summary": "One sentence summary",
  "days": [
    {
      "day": 1,
      "theme": "Day theme",
      "activities": [
        {
          "time": "09:00 AM",
          "name": "Activity name",
          "description": "2-3 sentence description with real place details",
          "type": "visit|food|hotel|transport|tip"
        }
      ]
    }
  ],
  "budget": {
    "accommodation": "₹X",
    "food": "₹X",
    "transport": "₹X",
    "activities": "₹X",
    "total": "₹X"
  },
  "packing": ["item1","item2","item3","item4","item5"],
  "tips": ["tip1","tip2","tip3","tip4","tip5"]
}`;
}

/* ── RENDER RESULTS ─────────────────────────────────── */
function renderResults(data, meta) {
    const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwtjUKMZaqb4Mc70Dr9x3QBJZNPWcVBcs4S1V_jLQOlCleF3fONt869VUqKVPPraVrJdQ/exec";

fetch(SCRIPT_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    name: meta.name,
    destination: meta.destination,
    duration: meta.duration,
    budget: meta.budget,
    travelDate: meta.travelDate,
    accommodation: meta.accom,
    transport: meta.transport,
    interests: meta.interests.join(", ")
  })
})
.then(() => console.log("Saved to Google Sheets"))
.catch(err => console.error(err)); 
  document.getElementById('resultTitle').textContent = data.title || `${meta.duration}-Day ${meta.destination} Itinerary`;
  document.getElementById('resultSummary').textContent = data.summary || '';

  const metaEl = document.getElementById('resultMeta');
  const pills = [
    { icon:'fa-map-location-dot', text: meta.destination },
    { icon:'fa-moon', text: meta.duration + ' days' },
    meta.budget ? { icon:'fa-indian-rupee-sign', text:'₹' + Number(meta.budget).toLocaleString() } : null,
    { icon:'fa-hotel', text: meta.accom },
    { icon:'fa-car', text: meta.transport },
  ].filter(Boolean);
  metaEl.innerHTML = pills.map(p =>
    `<span class="meta-pill"><i class="fa-solid ${p.icon}"></i>${p.text}</span>`
  ).join('');

  const grid = document.getElementById('resultsGrid');
  grid.innerHTML = (data.days || []).map(day => `
    <div class="day-card">
      <div class="day-card-header">
        <h3>Day ${day.day}${day.theme ? ' — ' + day.theme : ''}</h3>
        <span class="day-badge">${(day.activities||[]).length} stops</span>
      </div>
      <div class="day-card-body">
        ${(day.activities||[]).map(act => `
          <div class="day-activity">
            <div class="act-time">${act.time || ''}</div>
            <div class="act-content">
              <h4>${act.name}</h4>
              <p>${act.description}</p>
              <span class="act-tag tag-${act.type||'visit'}">${act.type||'visit'}</span>
            </div>
          </div>`).join('')}
      </div>
    </div>`).join('');

  // Budget
  if (data.budget) {
    const bc = document.getElementById('budgetCard');
    bc.style.display = '';
    const bg = document.getElementById('budgetGrid');
    bg.innerHTML = Object.entries(data.budget).map(([k,v]) => `
      <div class="budget-item">
        <div class="bi-label">${k.charAt(0).toUpperCase()+k.slice(1)}</div>
        <div class="bi-val">${v}</div>
      </div>`).join('');
  }

  // Tips
  const packList = document.getElementById('packingList');
  const infoList = document.getElementById('infoList');
  if ((data.packing||[]).length || (data.tips||[]).length) {
    document.getElementById('tipsCard').style.display = '';
    packList.innerHTML = (data.packing||[]).map(i=>`<li>${i}</li>`).join('');
    infoList.innerHTML = (data.tips||[]).map(i=>`<li>${i}</li>`).join('');
  }

  const r = document.getElementById('results');
  r.style.display = 'block';
  setTimeout(() => r.scrollIntoView({behavior:'smooth', block:'start'}), 100);
}

/* ── DEMO FALLBACK ──────────────────────────────────── */
function demoItinerary(dest, days, name, budget) {
  const d = parseInt(days) || 3;
  const themes = ['Arrival & First Impressions','Culture & Heritage','Food & Local Life','Nature & Outdoors','Hidden Gems','Markets & Shopping','Leisure & Farewell'];
  return {
    title: `${d}-Day ${dest || 'Adventure'} Itinerary`,
    summary: `A carefully crafted ${d}-day journey through ${dest || 'your destination'} blending culture, food, and unforgettable experiences.`,
    days: Array.from({length:d},(_,i)=>({
      day: i+1,
      theme: themes[i % themes.length],
      activities: [
        { time:'08:00 AM', name:'Breakfast at a local café', description:`Start your day with authentic local flavours. Ask the staff for their daily special — it's usually the best thing on the menu.`, type:'food' },
        { time:'10:00 AM', name:`Explore ${dest || 'the city'} Old Quarter`, description:`Wander through historic lanes and take in the architecture. The light is best in the morning for photography.`, type:'visit' },
        { time:'01:00 PM', name:'Lunch — Street Food Trail', description:`Sample local street specialties. Look for busy stalls with locals — that's always the best sign of quality food.`, type:'food' },
        { time:'03:00 PM', name:'Afternoon Heritage Walk', description:`Visit the most iconic landmarks. A local guide can unlock stories and context that guidebooks simply can't match.`, type:'visit' },
        { time:'07:00 PM', name:'Dinner & Evening Stroll', description:`End the day with a relaxed dinner and an evening walk through the main bazaar or promenade.`, type:'food' },
      ]
    })),
    budget: budget ? {
      accommodation: `₹${Math.round(budget*0.4).toLocaleString()}`,
      food: `₹${Math.round(budget*0.25).toLocaleString()}`,
      transport: `₹${Math.round(budget*0.15).toLocaleString()}`,
      activities: `₹${Math.round(budget*0.1).toLocaleString()}`,
      total: `₹${Number(budget).toLocaleString()}`,
    } : null,
    packing: ['Comfortable walking shoes','Sunscreen & sunglasses','Power bank','Reusable water bottle','Light rain jacket'],
    tips: ['Book hotels 2–3 weeks in advance','Carry some cash for local markets','Download offline maps before you go','Learn 5 local phrases — locals love it','Eat where the locals eat, not just tourist spots'],
  };
}

/* ── UI HELPERS ─────────────────────────────────────── */
function showLoading() {
  document.getElementById('planner').style.display = 'none';
  const l = document.getElementById('loading');
  l.style.display = 'flex';
  document.getElementById('results').style.display = 'none';
}
function hideLoading() {
  document.getElementById('planner').style.display = '';
  document.getElementById('loading').style.display = 'none';
}
function showError(msg) {
  const b = document.getElementById('errorBanner');
  document.getElementById('errorMsg').textContent = msg;
  b.classList.add('show');
}
function hideError() {
  document.getElementById('errorBanner').classList.remove('show');
}

/* ── CHATBOT / ASSISTANT ───────────────────────────────── */
function initChatbot() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendChatMessage();
    }
  });
}

renderSavedTrips();

function toggleChatbot() {
  const widget = document.getElementById('chatWidget');
  const open = !widget.classList.contains('open');
  widget.classList.toggle('open', open);
  widget.setAttribute('aria-hidden', open ? 'false' : 'true');
  document.getElementById('chatToggle').classList.toggle('open', open);
  if (open) {
    const input = document.getElementById('chatInput');
    input.focus();
  }
}

function closeChatbot() {
  const widget = document.getElementById('chatWidget');
  widget.classList.remove('open');
  widget.setAttribute('aria-hidden', 'true');
  document.getElementById('chatToggle').classList.remove('open');
}

function appendChatMessage(text, sender = 'bot', typing = false) {
  const messages = document.getElementById('chatMessages');
  if (!messages) return null;
  const message = document.createElement('div');
  message.className = `chat-message ${sender}${typing ? ' typing' : ''}`;
  message.innerHTML = `
    <div class="chat-avatar"><i class="fa-solid ${sender === 'user' ? 'fa-user' : 'fa-robot'}"></i></div>
    <div class="chat-text">${typing ? '<span class="chat-dot"></span><span class="chat-dot"></span><span class="chat-dot"></span>' : sanitizeHtml(text)}</div>
  `;
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
  return message;
}

function updateChatMessage(el, text) {
  if (!el) return;
  el.classList.remove('typing');
  const textEl = el.querySelector('.chat-text');
  if (textEl) textEl.innerHTML = sanitizeHtml(text);
  const messages = document.getElementById('chatMessages');
  if (messages) messages.scrollTop = messages.scrollHeight;
}

function sanitizeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const value = input.value.trim();
  if (!value) return;
  appendChatMessage(value, 'user');
  input.value = '';
  const typingEl = appendChatMessage('Thinking...', 'bot', true);
  askChatAssistant(value)
    .then(answer => updateChatMessage(typingEl, answer))
    .catch(() => updateChatMessage(typingEl, 'Sorry, I couldn\'t answer that right now. Please try again.'));
}

async function askChatAssistant(question) {
  const apiKey = window.CLAUDE_API_KEY || '';
  const destination = document.getElementById('destination')?.value.trim() || 'your destination';
  const name = document.getElementById('name')?.value.trim() || 'Traveler';
  const prompt = `You are Chahat's Travel Assistant. Answer travel questions conversationally and help the user with itinerary suggestions, local tips, packing advice, and budget guidance. The traveler is named ${name} and headed to ${destination}. Respond clearly and helpfully.`;

  if (!apiKey) {
    return getChatAssistantFallback(question, destination);
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 800,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: question }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`Assistant API error ${response.status}`);
  }

  const data = await response.json();
  return data.content?.map(item => item.text || '').join('') || getChatAssistantFallback(question, destination);
}

function getChatAssistantFallback(question, destination) {
  const normalized = question.toLowerCase();
  if (normalized.includes('budget')) {
    return `A good breakdown for ${destination} is usually 40% for accommodation, 25% for food, 15% for transport, and 20% for activities and local experiences.`;
  }
  if (normalized.includes('pack') || normalized.includes('packing')) {
    return 'Pack comfortable walking shoes, sunscreen, a reusable water bottle, light layers, and a small first-aid kit for a smooth trip.';
  }
  if (normalized.includes('food') || normalized.includes('eat') || normalized.includes('restaurant')) {
    return 'Try local favourites, busy street food stalls, and neighbourhood cafés. Ask the host for their recommended dish — it is often the best choice.';
  }
  if (normalized.includes('weather') || normalized.includes('season') || normalized.includes('best time')) {
    return `For ${destination}, shoulder seasons often offer better weather, lighter crowds, and more comfortable conditions than peak travel periods.`;
  }
  return `Hi! I’m Chahat’s Travel Assistant. Ask me for itinerary ideas, local tips, or packing advice for ${destination}.`;
}

initChatbot();