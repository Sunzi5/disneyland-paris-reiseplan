import { flights, gateFeed, gateWindow } from './flight-data.mjs';

const refreshInterval = 2 * 60 * 1000;
const allowedAge = 30 * 60 * 1000;
const dateFormat = new Intl.DateTimeFormat('de-DE', { dateStyle: 'full', timeZone: 'Europe/Vienna' });
const timeFormat = new Intl.DateTimeFormat('de-DE', { timeStyle: 'short', timeZone: 'Europe/Vienna' });
const grid = document.querySelector('#flight-grid');
const template = document.querySelector('#flight-card');

const cards = flights.map((flight) => {
  const card = template.content.firstElementChild.cloneNode(true);
  const number = flight.number.replace(/^AF/, 'AF ');
  const date = card.querySelector('h3 time');
  date.dateTime = flight.date;
  date.textContent = dateFormat.format(new Date(`${flight.date}T12:00:00+01:00`));
  card.querySelector('.flight-number').textContent = number;
  for (const leg of card.querySelectorAll('[data-flight-leg]')) {
    const airport = flight[leg.dataset.flightLeg];
    const code = leg.querySelector('abbr');
    leg.querySelector('[data-flight-city]').textContent = airport.city;
    code.title = airport.name;
    code.textContent = airport.code;
    leg.querySelector('small').textContent = `Terminal ${airport.terminal}`;
  }
  for (const time of card.querySelectorAll('[data-flight-time]')) {
    const value = flight[time.dataset.flightTime];
    time.dateTime = `${flight.date}T${value}:00+01:00`;
    time.textContent = value;
  }
  card.querySelector('[data-flight-duration]').textContent = `${flight.duration} · Direktflug`;
  card.querySelector('[data-check-in-label]').textContent = `Check-in ${flight.from.city}`;
  card.querySelector('[data-check-in]').textContent = flight.checkIn;
  const schedule = card.querySelector('.detail-link');
  schedule.href = flight.scheduleUrl;
  schedule.textContent = `Flugplan ${number}`;
  card.querySelector('[data-gate-label]').textContent = `Abfluggate in ${flight.from.city}`;
  const refresh = card.querySelector('.gate-refresh');
  const value = card.querySelector('.gate-value');
  if (flight.gateStatusUrl) {
    const statusLink = card.querySelector('.gate-status-link');
    statusLink.href = flight.gateStatusUrl;
    statusLink.textContent = `Gate bei Air France prüfen (${number})`;
    statusLink.hidden = false;
    value.remove();
  } else {
    refresh.setAttribute('aria-label', `Gate für ${number} jetzt prüfen`);
    refresh.addEventListener('click', refreshGates);
  }
  grid.append(card);
  return { flight, refresh, value, checked: card.querySelector('.gate-checked') };
});

function showGate(card, message, checkedAt) {
  if (card.value.textContent !== message) card.value.textContent = message;
  card.value.dataset.published = String(/^Gate [A-Z]{1,2}[0-9]/.test(message));
  card.checked.hidden = !checkedAt;
  if (checkedAt) card.checked.textContent = `Geprüft um ${timeFormat.format(checkedAt)} Uhr (Wien)`;
}

let inFlight = false;

async function refreshGates() {
  if (inFlight) return;
  const now = Date.now();
  const active = [];
  for (const card of cards) {
    if (card.flight.gateStatusUrl) continue;
    const state = gateWindow(card.flight, now);
    card.refresh.hidden = state !== 'active';
    if (state === 'active') active.push(card);
    if (state === 'upcoming') showGate(card, 'Prüfung startet 26 Std. vor Abflug');
    if (state === 'past') showGate(card, 'Gate-Abfrage beendet');
  }
  if (!active.length) return;

  inFlight = true;
  active.forEach(({ refresh }) => { refresh.disabled = true; });
  try {
    const response = await fetch(gateFeed, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Gate feed unavailable');
    const snapshot = await response.json();
    const checkedAt = Date.parse(snapshot.checkedAt);
    const sourceUpdatedAt = Date.parse(snapshot.sourceUpdatedAt);
    if (!Number.isFinite(checkedAt) || !Number.isFinite(sourceUpdatedAt)
        || Math.min(checkedAt, sourceUpdatedAt) < now - allowedAge || checkedAt > now + 60000) {
      throw new Error('Gate feed is out of date');
    }

    for (const card of active) {
      const { number, date } = card.flight;
      const report = snapshot.flights.find((entry) => entry.number === number && entry.date === date);
      if (report?.state === 'published' && /^[A-Z]{1,2}\d{1,3}[A-Z]?$/.test(report.gate)) {
        showGate(card, `Gate ${report.gate}`, checkedAt);
      } else if (report?.state === 'waiting') {
        showGate(card, 'Gate noch nicht veröffentlicht', checkedAt);
      } else {
        showGate(card, 'Flug noch nicht auf der Abflugtafel', checkedAt);
      }
    }
  } catch {
    active.forEach((card) => showGate(card, 'Abflugtafel vorübergehend nicht verfügbar'));
  } finally {
    inFlight = false;
    active.forEach(({ refresh }) => { refresh.disabled = false; });
  }
}

refreshGates();
window.setInterval(() => {
  if (!document.hidden) refreshGates();
}, refreshInterval);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshGates();
});
