import { mapViews } from './map-data.js';

const find = (selector) => document.querySelector(selector);
const canvas = find('#trip-map');
const viewBar = find('#map-views');
const sidebar = find('#map-sidebar');
const title = find('#map-title');
const caption = find('#map-caption');
const tileNotice = find('#tile-notice');
const stopsList = find('#map-stops');
const placeholder = find('#map-placeholder');
const key = find('#map-key');
const source = find('#map-source');
const routeColor = getComputedStyle(canvas).getPropertyValue('--map-route').trim() || '#743752';
const views = new Map(mapViews.map((view) => [view.id, view]));
let activeView = mapViews[0];
let map;
let markers;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function link(text, url) {
  const anchor = node('a', '', text);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

function popup(stop) {
  const [name, lat, lng, detail, detailUrl] = stop;
  const content = node('div', 'map-popup');
  content.append(
    node('strong', '', name),
    node('p', '', detail),
    link('In OpenStreetMap öffnen', `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`)
  );
  if (detailUrl) content.append(link('Weitere Informationen', detailUrl));
  return content;
}

function renderView() {
  const { label, title: name, caption: description, lines, stops } = activeView;
  for (const button of viewBar.children) {
    button.setAttribute('aria-pressed', String(button.dataset.mapView === activeView.id));
  }
  title.textContent = name;
  caption.textContent = description;
  canvas.setAttribute('aria-label', `Interaktive Reisekarte: ${label}`);
  source.textContent = activeView.source.label;
  source.href = activeView.source.url;
  stopsList.replaceChildren();
  map.closePopup();
  markers.clearLayers();
  const points = stops.map(([, lat, lng]) => [lat, lng]);
  const routePoints = new Set(lines.flat());
  map.invalidateSize();
  map.fitBounds(points, { padding: [32, 32], maxZoom: 17, animate: false });

  for (const line of lines) {
    window.L.polyline(line.map((number) => points[number - 1]), {
      color: routeColor, dashArray: '5 7', weight: 3, opacity: .8, interactive: false
    }).addTo(markers);
  }

  for (const [index, stop] of stops.entries()) {
    const number = index + 1;
    const mainStop = routePoints.has(number);
    const icon = window.L.divIcon({
      className: mainStop ? 'map-pin map-pin-primary' : 'map-pin',
      html: node('span', '', String(number)),
      iconSize: mainStop ? [30, 30] : [24, 24],
      popupAnchor: [0, -13]
    });
    const marker = window.L.marker(points[index], { icon, title: stop[0], zIndexOffset: mainStop ? 100 : 0 })
      .bindPopup(() => popup(stop), { maxWidth: 260 })
      .addTo(markers);
    marker.getElement().setAttribute('aria-label', `${number}. ${stop[0]}`);
    const button = node('button', 'map-stop');
    button.type = 'button';
    const badge = node('span', mainStop ? 'map-stop-number primary' : 'map-stop-number', String(number));
    badge.setAttribute('aria-hidden', 'true');
    button.append(badge, node('span', '', stop[0]));
    button.addEventListener('click', () => {
      map.setView(points[index], Math.max(map.getZoom(), activeView.id === 'transfer' ? 15 : 17), { animate: false });
      marker.openPopup();
    });
    marker.on('popupopen', () => {
      stopsList.querySelector('[aria-current]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'location');
    });
    const row = node('li');
    row.append(button);
    stopsList.append(row);
  }

  stopsList.scrollTop = 0;
}

function selectView(id) {
  const view = views.get(id);
  if (!view) return;
  if (map && activeView === view) return;
  activeView = view;
  if (map) renderView();
}

function showMap() {
  if (map) return;
  const leaflet = window.L;
  if (!leaflet) {
    placeholder.textContent = 'Die interaktive Karte konnte nicht geladen werden. Der offizielle Parkplan ist unten verlinkt.';
    return;
  }

  placeholder.hidden = true;
  sidebar.hidden = false;
  viewBar.hidden = false;
  key.hidden = false;
  map = leaflet.map(canvas, {
    zoomControl: false, scrollWheelZoom: false, fadeAnimation: false, zoomAnimation: false
  });
  leaflet.control.zoom({ zoomInTitle: 'Vergrößern', zoomOutTitle: 'Verkleinern' }).addTo(map);
  leaflet.control.scale({ imperial: false }).addTo(map);
  map.attributionControl.setPrefix(false);
  const tiles = leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });
  let baseMapLoaded = false;
  tiles.on('tileload', () => {
    baseMapLoaded = true;
    tileNotice.hidden = true;
  });
  tiles.on('tileerror', () => {
    if (!baseMapLoaded) tileNotice.hidden = false;
  });
  tiles.addTo(map);
  markers = leaflet.layerGroup().addTo(map);
  renderView();
}

for (const view of mapViews) {
  const button = node('button', 'map-view', view.label);
  button.type = 'button';
  button.dataset.mapView = view.id;
  viewBar.append(button);
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-map-view]');
  if (trigger) selectView(trigger.dataset.mapView);
});

const observer = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) {
    observer.disconnect();
    showMap();
  }
});
observer.observe(canvas);
