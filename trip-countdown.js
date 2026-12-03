import { tripStart } from './itinerary.js?v=3';

const departure = Date.parse(tripStart);
const countdown = document.querySelector('#trip-countdown');
const label = countdown.querySelector('#countdown-label');
const timer = countdown.querySelector('#countdown-timer');
const departureNote = countdown.querySelector('#countdown-departure');
const values = timer.querySelectorAll('[data-countdown-value]');
const readable = countdown.querySelector('#countdown-readable');

const pad = (value) => String(value).padStart(2, '0');

function updateCountdown() {
  const remaining = departure - Date.now();
  if (remaining <= 0) {
    label.textContent = 'Die Reise hat begonnen';
    timer.hidden = true;
    return;
  }

  const totalSeconds = Math.ceil(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  const dayText = `${days} ${days === 1 ? 'Tag' : 'Tage'}`;

  const formatted = [days, hours, minutes, seconds].map(pad);
  values.forEach((value, index) => { value.textContent = formatted[index]; });
  readable.textContent = `${dayText}, ${hours} ${hours === 1 ? 'Stunde' : 'Stunden'}, `
    + `${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'} und ${seconds} ${seconds === 1 ? 'Sekunde' : 'Sekunden'}`;
  window.setTimeout(updateCountdown, remaining % 1000 || 1000);
}

label.textContent = 'Abreise in';
timer.hidden = false;
updateCountdown();
if (departureNote) departureNote.hidden = true;
countdown.hidden = false;
