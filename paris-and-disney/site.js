import { days, areas } from './itinerary.js';
import { mapForDay } from './map-data.js';

const find = (selector) => document.querySelector(selector);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const dateRail = find('#date-rail');
const dayCard = find('#day-card');
const dayDate = find('#day-date');
const dayTitle = find('#day-title');
const dayMapLink = find('#day-map-link');
const timeline = find('#timeline');
const previous = find('#previous-day');
const next = find('#next-day');
const progress = find('#progress-meter');
const progressLabel = find('#progress-label');
const narrowScreen = window.matchMedia('(max-width: 720px)');
const storageKey = 'paris-and-disney-2027-checklist';
const calendarFormat = new Intl.DateTimeFormat('de-DE', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'
});
const stopId = (day, title) => `${day.iso}:${title}`;
const availableStops = new Set(days.flatMap((day) => day.stops.map(([title]) => stopId(day, title))));
let selectedDay = 0;
let completed = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) completed = new Set(saved.filter((item) => availableStops.has(item)));
} catch {
  // The checklist can still be used while this page is open.
}

function updateProgress() {
  progress.value = completed.size;
  progressLabel.textContent = `${completed.size} von ${availableStops.size} erledigt`;
}

function createStop(day, [title, description, time, link], index) {
  const row = element('li', 'timeline-stop');
  const checkbox = element('input', 'stop-check');
  const key = stopId(day, title);
  checkbox.type = 'checkbox';
  checkbox.id = `stop-${index}`;
  checkbox.checked = completed.has(key);
  checkbox.addEventListener('change', () => {
    if (checkbox.checked) completed.add(key);
    else completed.delete(key);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...completed]));
    } catch {
      // The progress indicator still reflects this checkmark.
    }
    updateProgress();
  });

  const heading = element('label', 'stop-title', title);
  heading.htmlFor = checkbox.id;
  const body = element('div', 'stop-body');
  body.append(heading);
  if (description) {
    const text = element('p', 'stop-description', description);
    text.id = `stop-details-${index}`;
    checkbox.setAttribute('aria-describedby', text.id);
    body.append(text);
  }
  if (link) {
    const anchor = element('a', 'stop-link', link.label);
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    body.append(anchor);
  }
  row.append(checkbox, body);
  if (time) {
    const clock = element('time', 'stop-time', `${time} Uhr`);
    clock.dateTime = time.slice(-5);
    row.append(clock);
  }
  return row;
}

const tabs = days.map((day, index) => {
  const tab = element('button', 'date-tab');
  tab.type = 'button';
  tab.id = `date-${day.iso}`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', dayCard.id);
  tab.setAttribute('aria-label', `${day.weekday}, ${day.date} ${day.title}`);
  const date = element('time', 'date-number', day.iso.slice(-2));
  date.dateTime = day.iso;
  const labels = element('span', 'date-labels');
  labels.append(
    element('span', 'date-weekday', day.weekday),
    element('span', 'date-short', day.weekday.slice(0, 2)),
    element('span', 'date-caption', day.title)
  );
  tab.append(date, labels);
  tab.addEventListener('click', () => showDay(index));
  return tab;
});

function setStep(button, day) {
  button.hidden = !day;
  if (day) button.querySelector('span').textContent = day.weekday;
}

function showDay(index, focus) {
  selectedDay = index;
  const day = days[index];
  for (const [tabIndex, tab] of tabs.entries()) {
    const active = tabIndex === selectedDay;
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute('aria-selected', String(active));
  }

  dayCard.setAttribute('aria-labelledby', tabs[index].id);
  dayDate.dateTime = day.iso;
  dayDate.textContent = calendarFormat.format(new Date(`${day.iso}T12:00:00Z`));
  dayTitle.textContent = day.title;
  dayMapLink.dataset.mapView = mapForDay[day.iso];
  dayMapLink.querySelector('span').textContent = index === 0 ? 'Transferkarte ansehen' : 'Tageskarte ansehen';
  timeline.replaceChildren(...day.stops.map((stop, stopIndex) => createStop(day, stop, stopIndex)));
  setStep(previous, days[index - 1]);
  setStep(next, days[index + 1]);
  if (focus === 'tab') tabs[index].focus();
  if (focus === 'panel') dayCard.focus();
}

function updateOrientation() {
  dateRail.setAttribute('aria-orientation', narrowScreen.matches ? 'horizontal' : 'vertical');
}

dateRail.append(...tabs);
dateRail.addEventListener('keydown', (event) => {
  const before = narrowScreen.matches ? 'ArrowLeft' : 'ArrowUp';
  const after = narrowScreen.matches ? 'ArrowRight' : 'ArrowDown';
  const destinations = {
    [before]: (selectedDay + days.length - 1) % days.length,
    [after]: (selectedDay + 1) % days.length,
    Home: 0,
    End: days.length - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  showDay(destinations[event.key], 'tab');
});
previous.addEventListener('click', () => showDay(selectedDay - 1, 'panel'));
next.addEventListener('click', () => showDay(selectedDay + 1, 'panel'));
narrowScreen.addEventListener('change', updateOrientation);
updateOrientation();
showDay(0);
progress.max = availableStops.size;
updateProgress();
dayCard.hidden = false;
find('#trip-progress').hidden = false;

const search = find('#catalog-search');
const catalog = find('#catalog');
const filters = find('#area-filters');
const resultsStatus = find('#results-status');
let currentArea = '';
let announcement;
const normalize = (text) => text.toLocaleLowerCase('de').normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/ß/g, 'ss');

function attractionRow([title, description, emphasized, children]) {
  const row = element('li');
  row.append(element(emphasized ? 'strong' : 'span', 'attraction-title', title));
  if (description) row.append(element('span', 'attraction-description', description));
  if (children) {
    const items = element('ul');
    items.append(...children.map((child) => element('li', '', child)));
    row.append(items);
  }
  return row;
}

function programGroup(area, name, subtitle, entries, open) {
  const group = element('details', 'program-group');
  group.open = open;
  const summary = element('summary');
  const labels = element('span', 'program-labels');
  labels.append(element('span', 'program-area', area), element('strong', 'program-name', name));
  if (subtitle) labels.append(element('span', 'program-subtitle', subtitle));
  summary.append(labels, element('span', 'program-toggle'));
  const list = element('ul', 'attraction-list');
  list.append(...entries.map(attractionRow));
  group.append(summary, list);
  return group;
}

function renderCatalog() {
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const results = document.createDocumentFragment();
  let count = 0;

  for (const area of areas) {
    if (currentArea && currentArea !== area.id) continue;
    for (const [name, subtitle, entries] of area.groups) {
      const matches = entries.filter((entry) => {
        const terms = normalize([area.label, name, subtitle, entry[0], entry[1], ...(entry[3] ?? [])].join(' '));
        return words.every((word) => terms.includes(word));
      });
      if (!matches.length) continue;
      count += matches.length;
      results.append(programGroup(area.label, name, subtitle, matches, words.length > 0));
    }
  }

  if (!count) results.append(element('p', 'empty', 'Keine Programmpunkte gefunden.'));
  catalog.replaceChildren(results);
  window.clearTimeout(announcement);
  announcement = window.setTimeout(() => {
    resultsStatus.textContent = count === 1 ? '1 Programmpunkt gefunden.' : `${count} Programmpunkte gefunden.`;
  }, 200);
}

for (const { id, label } of [{ id: '', label: 'Alle' }, ...areas]) {
  const button = element('button', 'area-filter', label);
  button.type = 'button';
  button.setAttribute('aria-pressed', String(currentArea === id));
  button.addEventListener('click', () => {
    currentArea = id;
    for (const filter of filters.children) filter.setAttribute('aria-pressed', String(filter === button));
    renderCatalog();
  });
  filters.append(button);
}

search.addEventListener('input', renderCatalog);
renderCatalog();
