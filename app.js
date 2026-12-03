import { areas, days } from './itinerary.js?v=5';
import { mapForDay } from './map-data.js';
import { flights } from './flight-data.mjs';
import { saturdayOverviewUrl, saturdayRoutes } from './saturday-route.js?v=7';

const icons = {
  plane: '<path fill="currentColor" stroke="none" transform="rotate(42 12 12)" d="M12 2c1 0 1.65 1 1.65 2.45v4.72L22 14v2.45l-8.35-2.7v4.12l2.9 2.05v1.85L12 20.25l-4.55 1.52v-1.85l2.9-2.05v-4.12L2 16.45V14l8.35-4.83V4.45C10.35 3 11 2 12 2Z"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  sparkles: '<path d="M10 2l2.2 6.8L19 11l-6.8 2.2L10 20l-2.2-6.8L1 11l6.8-2.2L10 2Zm9 14v6m-3-3h6m-3-16v4m-2-2h4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function make(tag, className = '', content = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function addressActions(name, address) {
  const actions = make('div', 'stop-address-actions');
  const copy = make('button', 'stop-address-action', 'Adresse kopieren');
  const maps = make('a', 'stop-address-action', 'In Google Maps öffnen');
  const status = make('span', 'stop-copy-status');
  const text = address.textContent;

  copy.type = 'button';
  maps.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${text}`)}`;
  maps.target = '_blank';
  maps.rel = 'noopener';
  status.setAttribute('role', 'status');

  copy.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Adresse kopiert.';
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      status.textContent = 'Bitte kopiere die Adresse manuell.';
    }
  });

  actions.append(copy, maps, status);
  return actions;
}

function saturdayRouteList() {
  const section = make('div', 'day-route');
  const overview = make('a', 'day-route-overview', 'Gesamte Route in Google My Maps öffnen');
  overview.href = saturdayOverviewUrl;
  overview.target = '_blank';
  overview.rel = 'noopener';
  const access = make('span', 'day-route-access', 'Anmeldung mit dem Google-Konto des Karteninhabers erforderlich.');
  const routes = make('details', 'day-route-details');
  const list = make('ol', 'day-route-legs');

  for (const [label, description, url] of saturdayRoutes) {
    const row = make('li');
    const anchor = make('a', '', label);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    row.append(anchor, make('span', '', description));
    list.append(row);
  }

  routes.append(make('summary', '', 'Einzelne Etappen in Google Maps'), list);
  section.append(overview, access, routes);
  return section;
}

const checklistKey = 'disneyland-paris-2027-checks';
const stopKey = (day, name) => `${day.iso}:${name}`;
const previousStopOrder = {
  '2027-01-06': ['Abfahrt Linz', 'Abflug Wien', 'Ankunft Paris Charles de Gaulle', 'Fahrt zur Unterkunft', 'Abend in Disney Village'],
  '2027-01-10': ['Frühstück und Fahrt nach Paris', 'Opéra Garnier und Galeries Lafayette']
};

function readChecks() {
  try {
    const stored = JSON.parse(localStorage.getItem(checklistKey));
    const saved = new Set(Array.isArray(stored) ? stored : []);
    const migrated = new Set();
    for (const day of days) {
      for (const [index, [name]] of day.stops.entries()) {
        const key = stopKey(day, name);
        const previousIndex = previousStopOrder[day.iso]?.indexOf(name) ?? index;
        if (saved.has(key) || (previousIndex >= 0 && saved.has(`${day.iso}/${previousIndex}`))) {
          migrated.add(key);
        }
      }
    }
    return migrated;
  } catch {
    return new Set();
  }
}

for (const node of document.querySelectorAll('[data-icon]')) {
  node.innerHTML = icon(node.dataset.icon);
}

for (const flight of flights) {
  const summary = document.querySelector(`[data-flight-summary="${flight.number}"]`);
  summary.textContent = `${flight.number.replace(/^AF/, 'AF ')} · ${flight.departure}–${flight.arrival}`;
}

const checkedStops = readChecks();
const dayTabs = document.querySelector('#day-tabs');
const dayPanels = document.querySelector('#day-panels');
const totalProgress = document.querySelector('#total-progress');
const totalStops = days.reduce((total, day) => total + day.stops.length, 0);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tabs = [];
const panels = [];

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-scroll-reveal]').forEach((element) => reveal.observe(element));
}

function refreshProgress() {
  const completed = dayPanels.querySelectorAll('input:checked').length;
  totalProgress.textContent = `${completed} / ${totalStops} erledigt`;
}

function activateDay(activeIndex, focus = false) {
  tabs.forEach((tab, index) => {
    const active = index === activeIndex;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[index].hidden = !active;
  });

  if (focus) tabs[activeIndex].focus();
}

days.forEach((day, index) => {
  const tab = make('button', 'day-tab');
  tab.type = 'button';
  tab.id = `tab-${day.iso}`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', `day-${day.iso}`);
  tab.setAttribute('aria-label', `${day.weekday}, ${day.date}`);
  const date = make('time', 'tab-date', day.date);
  date.dateTime = day.iso;
  tab.append(make('span', 'tab-weekday', day.weekday), make('span', 'tab-weekday-short', day.weekday.slice(0, 2)), date);
  tab.addEventListener('click', () => activateDay(index));
  tabs.push(tab);
  dayTabs.append(tab);

  const panel = make('article', 'day-panel');
  panel.id = `day-${day.iso}`;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  const header = make('div', 'day-header');
  const emblem = make('span', 'day-emblem');
  emblem.innerHTML = icon(day.icon);
  const title = make('div');
  title.append(make('p', 'day-caption', `${day.weekday}, ${day.date}2027`), make('h3', '', day.title));
  const mapLink = make('a', 'day-map-link', 'Karte zum Tag');
  mapLink.href = '#karten';
  mapLink.dataset.mapView = mapForDay[day.iso];
  header.append(emblem, title, mapLink);

  const list = make('ol', 'stops');
  day.stops.forEach(([name, description, time, details]) => {
    const key = stopKey(day, name);
    const row = make('li', 'stop');
    const label = make('label', 'stop-label');
    const checkbox = make('input', 'stop-checkbox');
    checkbox.type = 'checkbox';
    checkbox.checked = checkedStops.has(key);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        checkedStops.add(key);
        if (!reducedMotion.matches) {
          checkbox.animate?.(
            [{ scale: 0.88 }, { scale: 1.16, offset: 0.56 }, { scale: 1 }],
            { duration: 260, easing: 'ease-out' }
          );
        }
      } else {
        checkedStops.delete(key);
      }
      try {
        localStorage.setItem(checklistKey, JSON.stringify([...checkedStops]));
      } catch {
        // Checkmarks remain usable for the current page if storage is unavailable.
      }
      refreshProgress();
    });
    const body = make('span', 'stop-body');
    body.append(make('span', 'stop-name', name));
    const address = details?.address ? make('span', 'stop-address', details.address) : null;
    if (address) body.append(address);
    if (description) body.append(make('span', 'stop-description', description));
    label.append(checkbox, body);
    row.append(label);
    if (time) {
      const stamp = make('time', 'stop-time', `${time} Uhr`);
      stamp.dateTime = time.slice(-5);
      row.append(stamp);
    }
    if (address) row.append(addressActions(name, address));
    if (details?.url) {
      const anchor = make('a', 'stop-link', details.label);
      anchor.href = details.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener';
      row.append(anchor);
    }
    list.append(row);
  });

  panel.append(header);
  if (mapLink.dataset.mapView === 'paris-saturday') panel.append(saturdayRouteList());
  panel.append(list);
  panels.push(panel);
  dayPanels.append(panel);
});

dayTabs.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const destinations = {
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  activateDay(destinations[event.key], true);
});

const linkedDay = new URLSearchParams(location.search).get('day');
activateDay(Math.max(0, days.findIndex((day) => day.iso === linkedDay)));
refreshProgress();

const programFilters = document.querySelector('#program-filters');
const programSearch = document.querySelector('#program-search');
const programGroups = document.querySelector('#program-groups');
const filterStatus = document.querySelector('#filter-status');
let selectedArea = 'all';
let resultAnnouncement;

function normalize(text) {
  return text.toLocaleLowerCase('de')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ß/g, 'ss');
}

function renderProgram() {
  const terms = normalize(programSearch.value).trim().split(/\s+/).filter(Boolean);
  const matches = (text) => terms.every((term) => normalize(text).includes(term));
  const results = document.createDocumentFragment();
  let total = 0;

  for (const area of areas) {
    if (selectedArea !== 'all' && selectedArea !== area.id) continue;

    for (const [name, subtitle, entries] of area.groups) {
      const groupText = `${area.label} ${name} ${subtitle}`;
      const visibleEntries = entries.filter(([item, description, , children]) =>
        matches(`${groupText} ${item} ${description ?? ''} ${children?.join(' ') ?? ''}`)
      );
      if (!visibleEntries.length) continue;

      total += visibleEntries.length;
      const group = make('details', 'program-group');
      group.open = terms.length > 0;
      const summary = make('summary');
      const groupTitle = make('span', 'group-title');
      groupTitle.append(make('strong', '', name), make('span', 'group-area', subtitle || area.label));
      const count = visibleEntries.length;
      summary.append(groupTitle, make('span', 'group-count', count === 1 ? '1 Punkt' : `${count} Punkte`));
      const list = make('ul', 'attractions');

      for (const [item, description, emphasized, children] of visibleEntries) {
        const row = make('li');
        row.append(make(emphasized ? 'strong' : 'span', 'attraction-name', item));
        if (description) row.append(make('span', 'attraction-description', description));
        if (children) {
          const sublist = make('ul');
          sublist.append(...children.map((child) => make('li', '', child)));
          row.append(sublist);
        }
        list.append(row);
      }

      group.append(summary, list);
      results.append(group);
    }
  }

  if (!total) results.append(make('p', 'no-results', 'Keine Programmpunkte gefunden.'));
  programGroups.replaceChildren(results);
  window.clearTimeout(resultAnnouncement);
  resultAnnouncement = window.setTimeout(() => {
    filterStatus.textContent = total === 1 ? '1 Programmpunkt gefunden.' : `${total} Programmpunkte gefunden.`;
  }, 250);
}

for (const { id, label } of [{ id: 'all', label: 'Alle' }, ...areas]) {
  const filter = make('button', 'program-filter', label);
  filter.type = 'button';
  filter.setAttribute('aria-pressed', String(id === selectedArea));
  filter.addEventListener('click', () => {
    selectedArea = id;
    for (const button of programFilters.children) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    renderProgram();
  });
  programFilters.append(filter);
}

programSearch.addEventListener('input', renderProgram);
renderProgram();
